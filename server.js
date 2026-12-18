/**
 * Point d'entrée Render : sert la page de pairing ET connecte le bot WhatsApp.
 *
 * Pourquoi ce fichier : Render (plan gratuit) exige qu'un service web réponde
 * sur $PORT, sinon il le redémarre. Ce serveur répond immédiatement en HTTP,
 * puis lance le bot (pair.js) en arrière-plan.
 *
 * Variables d'environnement :
 *   WHATSAPP_NUMBER  numéro à coupler au démarrage (optionnel)
 *   PORT             fourni par Render
 *   BOT_DIR          dossier du bot (défaut : ce dossier)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const sessionStore = require('./session');

const ROOT = process.env.BOT_DIR ? path.resolve(process.env.BOT_DIR) : __dirname;
process.chdir(ROOT);

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const paths = require('./lib/paths');
const payloadGuard = require('./lib/payload-guard');
const botsStore = require('./lib/bots-store');
// Session + code hors du dépôt (DATA_DIR sur Render).
const PAIRING_FILE = paths.PAIRING_FILE;
const PUBLIC_DIR = path.join(__dirname, 'public');

const PAGE = fs.readFileSync(path.join(PUBLIC_DIR, 'pairing.html'), 'utf8');

/** État exposé à la page web. */
const state = {
  code: null,
  number: null,
  botReady: false,
  error: null,
  startedAt: new Date().toISOString(),
};

/** Le numéro demandé depuis la page web, consommé par le bot. */
let requestedNumber = null;

/*
 * Plusieurs jumelages en parallèle. Chaque numéro a son entrée ; `pair.js`
 * gère lui-même le socket de chaque bot et son plafond de connexions.
 * `socks` garde le retour de startpairing pour pouvoir l'arrêter à la demande.
 */
const bots = new Map(); // number -> { number, startedAt, sock, error, ready }

function botEntry(number) {
  const key = String(number || '').replace(/[^0-9]/g, '');
  if (!bots.has(key)) {
    bots.set(key, { number: key, startedAt: null, sock: null, error: null, ready: false });
  }
  return bots.get(key);
}

const MAX_CONNECTIONS = Math.max(1, Number(process.env.MAX_CONNECTIONS || 80));
const pairLib = require(path.join(ROOT, 'pair.js'));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Filet de sécurité du processus.
//
// Node 20 arrête le processus dès qu'une promesse rejetée n'est pas
// rattrapée (ou qu'une exception sort d'un callback). Le serveur héberge
// PLUSIEURS bots : une écriture de clés qui échoue dans un coin (dossier de
// session archivé entre-temps, socket remplacée…) suffisait à tout faire
// tomber, avec le statut « Crashed » sur Railway et un redeploy manuel.
// On journalise l'erreur et on garde le service en vie.
process.on('unhandledRejection', (reason) => {
  const detail = reason && reason.stack ? reason.stack : reason;
  console.log('[web] rejet non géré (serveur maintenu) :', detail);
});
process.on('uncaughtException', (err) => {
  console.log('[web] exception non rattrapée (serveur maintenu) :', err && err.stack ? err.stack : err);
});

/**
 * Secret de pairing. S'il est defini, il faut le fournir pour lire un code ou
 * en demander un : sans lui, n'importe qui pouvait lire le code de la session.
 * Laisser vide garde l'ancien comportement (deconseille).
 */
const PAIR_SECRET = process.env.PAIR_SECRET || '';

/*
 * Page owner : /owner. Protégée par un mot de passe (OWNER_PASSWORD, défaut
 * « alvali »). Aucune donnée n'est servie sans jeton : le mot de passe n'est
 * jamais stocké dans le HTML, et le jeton change à chaque redémarrage.
 */
const OWNER_PASSWORD = String(process.env.OWNER_PASSWORD || 'alvali');
const crypto = require('crypto');
const OWNER_SALT = crypto.randomBytes(16).toString('hex');
const OWNER_TTL_MS = 8 * 60 * 60 * 1000; // 8 h

function ownerToken() {
  return crypto.createHmac('sha256', OWNER_PASSWORD).update(OWNER_SALT).digest('hex');
}

function ownerOk(req, url) {
  const header = String(req.headers.authorization || '');
  const given = header.startsWith('Bearer ') ? header.slice(7) : (url.searchParams.get('owner') || '');
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(ownerToken());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// 5 essais ratés par IP et par 10 minutes : le mot de passe ne se devine pas.
const ownerFails = new Map();
function ownerBlocked(ip) {
  const rec = ownerFails.get(ip);
  if (!rec) return false;
  if (Date.now() - rec.first > 10 * 60 * 1000) { ownerFails.delete(ip); return false; }
  return rec.count >= 5;
}
function ownerFail(ip) {
  const rec = ownerFails.get(ip) || { count: 0, first: Date.now() };
  rec.count += 1;
  ownerFails.set(ip, rec);
}

const OWNER_PAGE = fs.readFileSync(path.join(PUBLIC_DIR, 'owner.html'), 'utf8');

const MAX_CONNECTIONS_ENV = Math.max(1, Number(process.env.MAX_CONNECTIONS || 80));

function secretOk(req, url) {
  if (!PAIR_SECRET) return true;
  const given = req.headers['x-pair-secret'] || url.searchParams.get('secret') || '';
  return given === PAIR_SECRET;
}


function cleanNumber(input) {
  const digits = String(input || '').replace(/[^0-9]/g, '');
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

/**
 * Lit le code écrit par le bot. `since` (ms) évite d'afficher un ancien code
 * resté sur le disque après un redémarrage : seul un code plus récent compte.
 */
function readPairingFile(since = 0) {
  try {
    const raw = JSON.parse(fs.readFileSync(PAIRING_FILE, 'utf8'));
    const at = Date.parse(raw?.timestamp || '') || 0;
    if (!raw || at < since) return null;
    // `error` et `state` sont écrits par pair.js quand le code n'a pas pu
    // être généré : sans ça, la page restait sur « No code after 45s » avec
    // `error: null` et l'utilisateur ne voyait jamais la vraie cause.
    return {
      code: raw.code || null,
      error: raw.error || null,
      state: raw.state || null,
      number: raw.number,
      at,
    };
  } catch {
    return null;
  }
}

function watchPairingFile() {
  try {
    paths.ensureDirs();
  } catch { /* ignore */ }
}

/**
 * Lance le bot. `startpairing` est le vrai code du bot : il gère la connexion,
 * l'enregistrement des creds et les événements WhatsApp.
 */
async function startBot(number) {
  const entry = botEntry(number);
  if (entry.ready) return entry.sock;
  entry.error = null;
  state.number = number;
  state.error = null;
  state.code = null;
  state.botReady = false;
  state.requestedAt = Date.now();

  try {
    // Un creds.json d'un ancien déploiement empêche la génération d'un code :
    // le bot croit déjà être enregistré. On repart d'une session propre.
    const sessionDir = paths.authDirFor(number);

    // Un creds.json PRÉSENT mais illisible ne doit pas être archivé : Baileys
    // le réécrit en continu, et une écriture interrompue produit exactement
    // ça. On le laisse au démarrage du bot, qui le relit avec plusieurs
    // tentatives (validateSession). Seuls l'absence de fichier ou des creds
    // lisibles mais non enregistrés justifient l'archivage.
    const credsPath = path.join(sessionDir, 'creds.json');
    const credsCassee = (() => {
      try {
        if (!fs.existsSync(credsPath)) return false;
        const raw = JSON.parse(fs.readFileSync(credsPath, 'utf8'));
        return !(raw && typeof raw === 'object');
      } catch {
        return true; // présent mais illisible : on garde
      }
    })();

    if (credsCassee) {
      console.log('[web] creds.json illisible pour', number, '- session conservée, relecture au démarrage');
    }

    if (fs.existsSync(sessionDir) && !isLinked(number) && !credsCassee) {
      // Archivage plutôt que suppression : une session « non liée » peut être
      // une session valide dont creds.json n'a pas encore été réécrit.
      // Mais on n'archive JAMAIS sous les pieds d'une socket encore vivante :
      // elle continuerait d'écrire vers l'ancien chemin (ENOENT).
      if (pairLib.isBotRunning?.(number)) {
        pairLib.stopBot?.(number);
        entry.sock = null;
        entry.ready = false;
        await sleep(300);
      }
      try {
        fs.mkdirSync(paths.DEAD_DIR, { recursive: true });
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        fs.renameSync(sessionDir, path.join(paths.DEAD_DIR, `${number}-unlinked-${stamp}`));
        console.log('[web] ancienne session non liée archivée pour', number);
      } catch (e) {
        console.log('[web] archivage impossible, session conservée :', e?.message || e);
      }
    }

    // `startpairing` se résout dès que le socket est créé : ce n'est PAS une
    // connexion. La vraie connexion est vérifiée par `isLinked()`.
    entry.startedAt = new Date().toISOString();
    entry.sock = await pairLib(number);
    entry.ready = true;
    state.sock = entry.sock;
    state.botReady = true;
    console.log('[web] socket ouvert pour', number, '- en attente du code');
    return entry.sock;
  } catch (err) {
    entry.ready = false;
    entry.error = err?.message || String(err);
    state.error = entry.error;
    console.log('[web] échec du démarrage du bot :', state.error);
    pairLib.logBotError?.(number, state.error);
    return null;
  }
}

/**
 * Indique si l'appareil est réellement lié, en lisant `creds.json` à chaque fois.
 * Un simple retour de `startpairing` ne prouve rien : Baileys écrit ce fichier
 * dès le démarrage, avant toute validation WhatsApp.
 */
function isLinked(number) {
  if (!number) return false;
  return sessionStore.isLinked(paths.authDirFor(number));
}

// La page de jumelage peut vivre sur Cloudflare Pages : on autorise l'origine
// publique déclarée (PAGES_ORIGIN) et les appels OPTIONS (préflight).
function corsHeaders() {
  const origin = String(process.env.PAGES_ORIGIN || '*').trim();
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, x-pair-secret',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...corsHeaders(),
  });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > 5000) req.destroy();
    });
    req.on('end', () => resolve(data));
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'OPTIONS') {
      res.writeHead(204, corsHeaders());
      res.end();
      return;
    }

    // En-têtes CORS aussi sur la page HTML (utile si elle est encadrée ailleurs).
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(PAGE);
      return;
    }

    // Favicon : le navigateur le demande toujours. On sert le banner pour
    // éviter une 404 dans la console (aucun fichier dédié dans le dépôt).
    if (req.method === 'GET' && (url.pathname === '/favicon.ico' || url.pathname === '/banner.jpg')) {
      try {
        const img = fs.readFileSync(path.join(PUBLIC_DIR, 'banner.jpg'));
        res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' });
        res.end(img);
        return;
      } catch { /* pas de banner : on laisse tomber */ }
    }

    // ── Page owner ────────────────────────────────────────────────
    if (req.method === 'GET' && (url.pathname === '/owner' || url.pathname === '/owner/' || url.pathname === '/owner.html')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(OWNER_PAGE);
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/owner/login') {
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
      if (ownerBlocked(ip)) {
        json(res, 429, { error: 'Trop d\'essais. Réessaie dans 10 minutes.' });
        return;
      }
      const body = await readBody(req);
      let payload = {};
      try { payload = JSON.parse(body || '{}'); } catch { /* ignore */ }
      const pass = String(payload.password || '');
      const a = Buffer.from(pass);
      const b = Buffer.from(OWNER_PASSWORD);
      const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
      if (!ok) {
        ownerFail(ip);
        json(res, 401, { error: 'Mot de passe incorrect.' });
        return;
      }
      json(res, 200, { token: ownerToken(), expiresIn: OWNER_TTL_MS });
      return;
    }

    // Données du tableau de bord : uniquement avec le jeton.
    if (req.method === 'GET' && url.pathname === '/api/owner/state') {
      if (!ownerOk(req, url)) {
        json(res, 401, { error: 'Non autorisé.' });
        return;
      }
      const snap = pairLib.botSnapshot?.() || { bots: [], errors: [], total: 0, connected: 0, max: MAX_CONNECTIONS };
      const known = new Set(snap.bots.map((b) => b.number));
      for (const [number, entry] of bots) {
        if (!known.has(number)) {
          snap.bots.push({
            number,
            connected: false,
            hasSession: isLinked(number),
            retryCount: 0,
            lastActivity: entry.startedAt,
            disconnected: true,
            note: entry.error || null,
          });
        }
      }
      json(res, 200, {
        uptime: Math.round(process.uptime()),
        startedAt: state.startedAt,
        max: snap.max || MAX_CONNECTIONS_ENV,
        total: snap.bots.length,
        connected: snap.bots.filter((b) => b.connected).length,
        linked: snap.bots.filter((b) => isLinked(b.number)).length,
        waitingCode: state.code || null,
        currentNumber: state.number || null,
        botReady: state.botReady,
        lastError: state.error || null,
        bots: snap.bots.sort((x, y) => String(x.number).localeCompare(String(y.number))),
        errors: snap.errors || [],
        memory: {
          rss: Math.round(process.memoryUsage().rss / 1024 / 1024),
          heap: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        },
        node: process.version,
      });
      return;
    }

    // Actions owner : relancer un bot, l'arrêter, retenter un jumelage.
    if (req.method === 'POST' && url.pathname === '/api/owner/action') {
      if (!ownerOk(req, url)) {
        json(res, 401, { error: 'Non autorisé.' });
        return;
      }
      const body = await readBody(req);
      let payload = {};
      try { payload = JSON.parse(body || '{}'); } catch { /* ignore */ }
      const number = cleanNumber(payload.number);
      const action = String(payload.action || '');
      if (!number) {
        json(res, 400, { error: 'Numéro invalide.' });
        return;
      }
      if (action === 'stop') {
        pairLib.stopBot?.(number);
        const entry = bots.get(number);
        if (entry) { entry.sock = null; entry.ready = false; }
        json(res, 200, { ok: true, action, number });
        return;
      }
      if (action === 'restart') {
        pairLib.stopBot?.(number);
        const entry = bots.get(number);
        if (entry) { entry.sock = null; entry.ready = false; }
        await sleep(400);
        startBot(number);
        json(res, 200, { ok: true, action, number });
        return;
      }
      json(res, 400, { error: 'Action inconnue (stop, restart).' });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/healthz') {
      const snap = pairLib.botSnapshot?.() || { total: bots.size, connected: 0, max: MAX_CONNECTIONS };
      json(res, 200, {
        ok: true,
        bot: bots.size > 0,
        ready: state.botReady,
        connected: isLinked(state.number),
        bots: snap.total,
        connectedBots: snap.connected,
        maxConnections: snap.max,
        uptime: process.uptime(),
        // Mémoire du conteneur : permet de voir venir un refus du garde-fou
        // avant que le noyau ne tue le processus.
        memory: payloadGuard.stats(),
      });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/pair') {
      if (!secretOk(req, url)) {
        json(res, 401, { error: 'Secret de pairing invalide.' });
        return;
      }
      const body = await readBody(req);
      let payload = {};
      try { payload = JSON.parse(body || '{}'); } catch { /* ignore */ }
      const number = cleanNumber(payload.number);
      if (!number) {
        json(res, 400, { error: 'Numéro invalide : 8 à 15 chiffres, indicatif pays inclus.' });
        return;
      }

      // Plafond : on refuse un NOUVEAU numéro quand la limite est atteinte.
      // Un numéro déjà présent ne consomme pas de place (c'est une relance).
      const snap = pairLib.botSnapshot?.() || { total: bots.size, connected: 0, max: MAX_CONNECTIONS };
      const already = bots.has(number) || snap.bots?.some((b) => b.number === number);
      const maxBots = snap.max || MAX_CONNECTIONS;
      if (!already && snap.total >= maxBots) {
        json(res, 503, { error: `Server full: ${maxBots} pairings maximum.` });
        return;
      }

      // Relance du MÊME numéro : on ferme seulement SON socket. Les autres
      // bots continuent de tourner (avant, un seul bot était possible).
      const entry = bots.get(number);
      if (entry?.sock || pairLib.isBotRunning?.(number)) {
        // Relance : on passe par stopBot pour marquer la socket comme
        // arrêtée, l'end et la retirer du tracker. Sans ça, l'ancienne
        // socket continuait d'écrire ses clés pendant que startBot archive
        // le dossier de session (ENOENT → crash du serveur).
        pairLib.stopBot?.(number);
        if (entry) { entry.sock = null; entry.ready = false; }
        await sleep(400);
      }

      requestedNumber = number;
      state.code = null;
      state.error = null;
      state.number = number;
      state.requestedAt = Date.now();

      json(res, 202, { number });
      startBot(number);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/status') {
      if (!secretOk(req, url)) {
        json(res, 401, { error: 'Secret de pairing invalide.' });
        return;
      }
      const number = cleanNumber(url.searchParams.get('number'));
      if (!number) {
        json(res, 400, { error: 'Numéro invalide.' });
        return;
      }
      if (state.number && state.number !== number) {
        json(res, 404, { error: 'Aucun pairing en cours pour ce numéro.' });
        return;
      }
      // Une session sauvegardee existe : on le signale pour que la page
      // propose de la copier dans la variable SESSION.
      let sessionAvailable = false;
      try {
        sessionAvailable = fs.existsSync(paths.SESSION_SNAPSHOT);
      } catch { /* ignore */ }

      const paired = readPairingFile(state.requestedAt || 0);
      json(res, 200, {
        code: state.code || paired?.code || null,
        sessionAvailable,
        connected: isLinked(number),
        botReady: state.botReady,
        error: state.error || paired?.error || null,
        pairingState: paired?.state || null,
        number: state.number,
      });
      return;
    }

    // Session encodée à recopier dans la variable SESSION (Render), pour ne
    // plus jamais ressaisir de code après un redéploiement.
    if (req.method === 'GET' && url.pathname === '/api/session') {
      if (!secretOk(req, url)) {
        json(res, 401, { error: 'Secret de pairing invalide.' });
        return;
      }
      const number = cleanNumber(url.searchParams.get('number')) || state.number;
      if (!number) {
        json(res, 400, { error: 'Aucune session : indique le numéro.' });
        return;
      }
      const sessionPath = paths.authDirFor(number);
      if (!sessionStore.isLinked(sessionPath)) {
        json(res, 409, { error: 'Session pas encore liée à WhatsApp.' });
        return;
      }
      const value = sessionStore.snapshot(sessionPath, { save: false, throttle: false });
      if (!value) {
        json(res, 500, { error: 'Lecture de la session impossible.' });
        return;
      }
      json(res, 200, { number, session: value });
      return;
    }

    json(res, 404, { error: 'Introuvable' });
  } catch (err) {
    json(res, 500, { error: err?.message || 'Erreur serveur' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[web] http://${HOST}:${PORT}`);

  // Purge demandée : chaque redéploiement Render repart d'une session neuve.
  // Le bot redemande donc un code de jumelage et se reconnecte à neuf.
  if (state.purged === undefined) {
    state.purged = paths.purgeSessions('démarrage');
  }
  watchPairingFile();

  const envNumber = cleanNumber(process.env.WHATSAPP_NUMBER);
  if (envNumber) {
    console.log('[web] WHATSAPP_NUMBER détecté, couplage au démarrage');
    startBot(envNumber);
  }

  // Restauration des numéros déjà jumelés.
  //
  // Avant, la liste ne vivait qu'en mémoire : chaque redéploiement Railway
  // repartait sans savoir quels comptes reconnecter. Les sessions restaient sur
  // le volume, mais personne ne les ouvrait — le bot semblait s'être
  // « déconnecté tout seul » et il fallait re-jumeler à la main.
  //
  // On restaure dès qu'un creds.json existe, même s'il est illisible à cet
  // instant : le démarrage du bot le relit plusieurs fois (validateSession).
  // Avant, un fichier momentanément incomplet suffisait à ne pas relancer le
  // bot du tout, et il restait muet jusqu'à un re-jumelage.
  const hasSessionFiles = (number) => {
    try {
      return fs.existsSync(path.join(paths.authDirFor(number), 'creds.json'));
    } catch {
      return false;
    }
  };

  const saved = botsStore.listActive()
    .map((bot) => bot.number)
    .filter((number) => {
      const ok = isLinked(number) || hasSessionFiles(number);
      if (!ok) console.log('[web] session absente pour', number, '- re-jumelage requis');
      return ok;
    });
  if (saved.length) {
    console.log(`[web] ${saved.length} numéro(s) à restaurer : ${saved.join(', ')}`);
    // Un par un, avec un délai : 80 sockets ouvertes d'un coup saturent.
    saved.reduce((chain, number) => chain.then(async () => {
      if (envNumber && number === envNumber) return; // déjà lancé plus haut
      try {
        await startBot(number);
        console.log('[web] restauré', number);
      } catch (error) {
        console.log('[web] restauration impossible pour', number, '-', error?.message || error);
      }
      await sleep(1500);
    }), Promise.resolve());
  }
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000);
  });
}
