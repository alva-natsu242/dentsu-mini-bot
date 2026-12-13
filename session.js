/**
 * Sauvegarde de session WhatsApp.
 *
 * Pourquoi : sur Render (plan gratuit), le disque est effacé à chaque
 * redémarrage ou redéploiement. Sans ça, `creds.json` disparaît et il faut
 * ressaisir un code de couplage à chaque fois.
 *
 * Solution : la session est encodée dans une variable d'environnement
 * `SESSION` (base64). Au démarrage, elle est restaurée sur le disque avant
 * que Baileys ne lise `creds.json`. Après chaque mise à jour des identifiants,
 * un instantané est écrit dans le dossier de données (DATA_DIR, voir
 * lib/paths.js) — jamais dans le dépôt.
 *
 * Format : base64(JSON) de la forme { v: 1, files: { "creds.json": "<texte>" } }.
 * On ne conserve que ce qui identifie l'appareil (`creds.json`, clés
 * app-state) : les pre-keys et sessions sont régénérées par Baileys.
 */
const fs = require('fs');
const path = require('path');

const KEEP = /^(creds\.json|app-state-sync-key-.*\.json|app-state-sync-version-.*\.json)$/;
const { SESSION_SNAPSHOT } = require('./lib/paths');
// Hors du dépôt : la session ne doit jamais être versionnée.
const SNAPSHOT_FILE = SESSION_SNAPSHOT;
const MIN_INTERVAL_MS = 5000;

let lastSnapshot = 0;

function envPayload() {
  const raw = process.env.SESSION || process.env.WHATSAPP_SESSION || '';
  return String(raw).replace(/\s+/g, '');
}

function decode(raw) {
  const json = Buffer.from(raw, 'base64').toString('utf8');
  const parsed = JSON.parse(json);
  if (!parsed || typeof parsed !== 'object' || !parsed.files) {
    throw new Error('format de session invalide');
  }
  return parsed;
}

/**
 * Écrit la session de la variable d'environnement dans le dossier de session.
 * Ne remplace pas une session déjà liée : un redémarrage ne doit pas écraser
 * des identifiants plus récents que ceux de la variable.
 */
function restore(sessionPath) {
  // Si une purge a été explicitement demandée (PURGE_SESSION_ON_BOOT=1), on
  // ne restaure pas la variable SESSION. Par défaut on restaure : sans ça,
  // un conteneur neuf repartait sans clés et exigeait un re-jumelage.
  const purge = String(process.env.PURGE_SESSION_ON_BOOT || '0').trim() === '1';
  if (purge) return false;

  const raw = envPayload();
  if (!raw) return false;

  const credsPath = path.join(sessionPath, 'creds.json');
  try {
    const existing = JSON.parse(fs.readFileSync(credsPath, 'utf8'));
    if (existing && existing.registered && existing.me && existing.me.id) {
      return false; // déjà lié sur ce disque, rien à restaurer
    }
  } catch { /* pas encore de creds : on restaure */ }

  try {
    const { files } = decode(raw);
    fs.mkdirSync(sessionPath, { recursive: true });
    let written = 0;
    for (const [name, content] of Object.entries(files)) {
      if (!KEEP.test(name)) continue;
      fs.writeFileSync(path.join(sessionPath, name), String(content), 'utf8');
      written++;
    }
    if (written > 0) {
      console.log(`[session] ${written} fichier(s) restauré(s) depuis la variable SESSION`);
      return true;
    }
  } catch (err) {
    console.log('[session] restauration impossible :', err.message);
  }
  return false;
}

/**
 * Construit l'instantané base64 de la session courante.
 * `save: false` renvoie seulement la chaîne (utilisé par /api/session).
 */
function snapshot(sessionPath, { save = true, throttle = true } = {}) {
  if (throttle && Date.now() - lastSnapshot < MIN_INTERVAL_MS) return null;
  lastSnapshot = Date.now();

  try {
    const files = {};
    for (const name of fs.readdirSync(sessionPath)) {
      if (!KEEP.test(name)) continue;
      files[name] = fs.readFileSync(path.join(sessionPath, name), 'utf8');
    }
    if (!files['creds.json']) return null;

    const encoded = Buffer.from(JSON.stringify({ v: 1, files }), 'utf8').toString('base64');
    if (save) {
      fs.mkdirSync(path.dirname(SNAPSHOT_FILE), { recursive: true });
      fs.writeFileSync(SNAPSHOT_FILE, encoded, 'utf8');
    }
    return encoded;
  } catch (err) {
    console.log('[session] instantané impossible :', err.message);
    return null;
  }
}

/** Session liée sur le disque ? (même critère que server.js) */
function isLinked(sessionPath) {
  try {
    const creds = JSON.parse(fs.readFileSync(path.join(sessionPath, 'creds.json'), 'utf8'));
    return Boolean(creds && creds.registered && creds.me && creds.me.id);
  } catch {
    return false;
  }
}

module.exports = { restore, snapshot, isLinked, SNAPSHOT_FILE };
