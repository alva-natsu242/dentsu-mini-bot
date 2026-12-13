/*
 * Récupération des messages « vue unique » (.vv / .vv2).
 *
 * Problème constaté en vrai : « Cannot derive from empty media key ».
 * Cette erreur vient de `getMediaKeys()` dans la librairie, levée quand
 * `mediaKey` est absente du contenu média.
 *
 * Or le contenu d'un « vue unique » **cité** n'est pas le message d'origine :
 * WhatsApp le ré-emballe, et selon les cas la clé média n'y est pas. Le
 * message reçu, lui, la contient — il est dans le store de la session.
 *
 * D'où la stratégie, dans cet ordre :
 *   1. le message d'origine relu dans le store (clé complète) ;
 *   2. le contenu cité tel quel ;
 *   3. le contenu cité encore emballé (viewOnceMessage, …).
 * Chaque candidat est essayé avec la librairie principale, puis avec
 * `@whiskeysockets/baileys` (installé en plus, jamais à la place des autres)
 * dont le décodage des médias diffère.
 *
 * Le module ne décide pas quoi faire du média : il renvoie le tampon et son
 * type. `.vv` l'envoie dans la conversation, `.vv2` chez le propriétaire.
 */
const { loadBaileysSync, loadWhiskeysockets } = require('./baileys');

// Déballe les enveloppes successives d'un message (vue unique, éphémère,
// légende de document…). Renvoie le contenu le plus profond trouvé.
function unwrap(node) {
  let current = node;
  for (let i = 0; i < 5 && current; i++) {
    const next = current.viewOnceMessage?.message
      || current.viewOnceMessageV2?.message
      || current.viewOnceMessageV2Extension?.message
      || current.ephemeralMessage?.message
      || current.documentWithCaptionMessage?.message;
    if (!next) break;
    current = next;
  }
  return current;
}

// Type de média reconnu dans un contenu, avec la clé attendue par l'envoi.
const MEDIA = [
  { type: 'imageMessage', envoi: 'image' },
  { type: 'videoMessage', envoi: 'video' },
  { type: 'audioMessage', envoi: 'audio' },
];

function mediaOf(content) {
  const inner = unwrap(content);
  if (!inner || typeof inner !== 'object') return null;
  for (const { type, envoi } of MEDIA) {
    if (inner[type]) return { type, envoi, media: inner[type], inner };
  }
  return null;
}

// Une clé média utilisable ? (`mediaKey` peut être absent, vide, ou en base64
// selon d'où vient le contenu.)
function hasKey(media) {
  const key = media?.mediaKey;
  if (key === undefined || key === null) return false;
  if (typeof key === 'string') return key.length > 0;
  if (Buffer.isBuffer(key)) return key.length > 0;
  if (key?.length !== undefined) return key.length > 0;
  return true;
}

// Journal minimal accepté par la librairie (elle appelle info/warn/error).
const SILENT_LOGGER = {
  child() { return SILENT_LOGGER; },
  info() {}, warn() {}, error() {}, debug() {}, trace() {}, fatal() {},
};

// Essaie un téléchargement avec une librairie donnée.
async function essayer(lib, message, options) {
  if (!lib || typeof lib.downloadMediaMessage !== 'function') {
    throw new Error('librairie sans downloadMediaMessage');
  }
  return lib.downloadMediaMessage(message, 'buffer', options);
}

/*
 * Renvoie { buffer, envoi, type, source }.
 * Lève une Error avec un message lisible si rien n'est récupérable.
 */
async function reveal({ rich, m, store, quoted }) {
  const chat = m?.chat || m?.key?.remoteJid;
  const id = m?.quoted?.id || m?.msg?.contextInfo?.stanzaId;

  // Message d'origine : c'est lui qui porte la clé média complète.
  let original = null;
  if (id) {
    try {
      if (store && typeof store.loadMessage === 'function') {
        original = await store.loadMessage(chat, id, rich);
      }
    } catch (error) {
      console.log(`vv: store.loadMessage a échoué (${error?.message || error})`);
    }
    if (!original) {
      try {
        original = await m.getQuotedObj?.();
      } catch (error) {
        console.log(`vv: getQuotedObj a échoué (${error?.message || error})`);
      }
    }
  }

  // La clé de la requête média est celle du message d'origine quand on l'a.
  const cle = original?.key || m?.quoted?.fakeObj?.key || {
    remoteJid: chat,
    fromMe: false,
    id,
    ...(m?.quoted?.sender ? { participant: m.quoted.sender } : {}),
  };

  const candidats = [
    { nom: 'message d\'origine', content: original?.message },
    { nom: 'contenu cité', content: quoted },
    { nom: 'contenu encore emballé', content: m?.quoted?.message },
    { nom: 'pièce jointe du contexte', content: m?.msg?.contextInfo?.quotedMessage },
  ].filter((c) => c.content);

  const libs = [
    { nom: 'mdsockets', lib: loadBaileysSync() },
    { nom: 'whiskeysockets', lib: loadWhiskeysockets() },
  ].filter((l) => l.lib);

  const options = {
    logger: SILENT_LOGGER,
    // Média expiré côté serveur : la librairie peut en demander une copie.
    reuploadRequest: typeof rich?.updateMediaMessage === 'function'
      ? (msg) => rich.updateMediaMessage(msg)
      : undefined,
  };

  let dernier = null;
  let sansCle = 0;
  for (const candidat of candidats) {
    const trouve = mediaOf(candidat.content);
    if (!trouve) continue;
    if (!hasKey(trouve.media)) {
      sansCle++;
      continue;
    }
    for (const { nom, lib } of libs) {
      try {
        const buffer = await essayer(lib, { key: cle, message: candidat.content }, options);
        if (buffer?.length) {
          if (nom !== 'mdsockets') console.log(`vv: récupéré via ${nom} (${candidat.nom})`);
          return { buffer, envoi: trouve.envoi, type: trouve.type, source: `${candidat.nom}/${nom}` };
        }
      } catch (error) {
        dernier = error;
        console.log(`vv: ${candidat.nom} via ${nom} -> ${error?.message || error}`);
      }
    }
  }

  // Diagnostic : on distingue « média absent » de « clé média absente »,
  // parce que la réponse à donner à l'utilisateur n'est pas la même.
  if (sansCle) {
    throw new Error(
      `vue unique sans clé média (${sansCle} source(s) essayée(s)). ` +
      `Le média a expiré ou a été ouvert avant l'arrivée du bot : demande qu'on te la renvoie.`
    );
  }
  throw new Error(dernier?.message || 'aucun média vue unique trouvé');
}

module.exports = { reveal, unwrap, mediaOf, hasKey };
