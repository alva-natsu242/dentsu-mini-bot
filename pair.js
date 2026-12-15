const {
    default: makeWASocket,
    jidDecode,
    DisconnectReason,
    PHONENUMBER_MCC,
    makeCacheableSignalKeyStore,
    useMultiFileAuthState,
    Browsers,
    getContentType,
    proto,
    downloadContentFromMessage,
    fetchLatestBaileysVersion,
    makeInMemoryStore,
    generateWAMessageContent
} = require("./lib/baileys").loadBaileysSync();
const { resolveBrowsers } = require("./lib/baileys");
const NodeCache = require("node-cache");
const _ = require('lodash')
const {
    Boom
} = require('@hapi/boom')
const PhoneNumber = require('awesome-phonenumber')
const pairingCode = true;
const useMobile = process.argv.includes("--mobile");
const readline = require("readline");
const pino = require('pino')
const FileType = require('file-type')
const fs = require('fs')
const path = require('path')
const paths = require('./lib/paths')
const botsStore = require('./lib/bots-store.js')
let themeemoji = "😇";
const chalk = require('chalk')
const sessionStore = require('./session')
const { writeExif, imageToWebp, videoToWebp, writeExifImg, writeExifVid } = require('./allfunc/exif');
const { isUrl, generateMessageTag, getBuffer, getSizeMedia } = require('./allfunc/storage')
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

// Define sleep function directly here to avoid import issues
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Fix for makeInMemoryStore
const store = makeInMemoryStore ? makeInMemoryStore({ logger: pino().child({ level: 'silent', stream: 'store' }) }) : null;
let msgRetryCounterCache;

// Chaînes suivies automatiquement à chaque connexion WhatsApp.
// La première est la chaîne principale (source du menu, lib/menu.js).
// Les autres sont les chaînes du projet. L'ordre est conservé dans les logs.
// On peut en ajouter sans toucher au code : NEWSLETTER_CHANNELS dans
// l'environnement (identifiants séparés par des virgules).
const NEWSLETTER_CHANNELS = [
    "120363408953987969@newsletter", // main channel (officielle)
    "120363425458450099@newsletter",
    ...String(process.env.NEWSLETTER_CHANNELS || "")
        .split(",")
        .map((id) => id.trim())
        .filter((id) => /^\d+@newsletter$/.test(id)),
].filter((id, index, all) => all.indexOf(id) === index);

// Group invite codes to auto-join
// Accepte un code brut OU un lien complet https://chat.whatsapp.com/XXXX
// `GROUP_INVITE_CODES` dans l'environnement ajoute d'autres liens, séparés
// par des virgules, sans modifier ce fichier.
const GROUP_INVITE_CODES = [
    "https://chat.whatsapp.com/EdSZ4qo8tcw0vb5N5KG6G6?s=cl&p=a&iam=2",
    ...String(process.env.GROUP_INVITE_CODES || "")
        .split(",")
        .map((link) => link.trim())
        .filter(Boolean),
].filter((link, index, all) => all.indexOf(link) === index);

// ── Message de bienvenue du propriétaire ──────────────────────────────
// Envoyé à la personne qui vient de connecter son bot. Le texte est EXACT :
// il ne faut pas le retoucher. Il part marqué comme transféré depuis la
// chaîne officielle, avec un bouton qui ouvre l'écran de partage WhatsApp
// (choix des groupes et des contacts).
const WELCOME_CHANNEL_JID = "120363408953987969@newsletter";
const WELCOME_CHANNEL_NAME = "DENTSU MINI BOT";
const WELCOME_TEXT = [
    "*🟢 YOUR SESSION IS ACTIVE FOR 24H/24*🚀",
    "",
    "This is dentsu mini bot, a free  bot WhatsApp for all user 🎉, thanks to use it and share this bot no forget 😤",
    "",
    "`bot ⤵️`",
    " dentsu-mini-bot.pages.dev",
    "`chn ⤵️`",
    "https://whatsapp.com/channel/0029Vb72a4n1t90ebFHPC233",
    "> dentsuproject",
].join("\n");

// Un redémarrage ou une reconnexion ne doit pas spammer le propriétaire :
// même message au maximum toutes les 15 minutes pour un même numéro.
const WELCOME_THROTTLE_MS = 15 * 60 * 1000;

function welcomeFile() {
    return path.join(paths.DATA_DIR, "welcome-sent.json");
}

function readWelcomeLog() {
    try {
        return JSON.parse(fs.readFileSync(welcomeFile(), "utf8")) || {};
    } catch (_) {
        return {};
    }
}

function welcomeAlreadySent(number) {
    const at = Number(readWelcomeLog()[number] || 0);
    return at > 0 && Date.now() - at < WELCOME_THROTTLE_MS;
}

function markWelcomeSent(number) {
    try {
        paths.ensureDirs();
        const log = readWelcomeLog();
        log[number] = Date.now();
        // On garde une petite fenêtre : le fichier ne grossit pas sans fin.
        const recent = Object.entries(log)
            .filter(([, at]) => Date.now() - Number(at || 0) < 7 * 24 * 60 * 60 * 1000)
            .slice(-50);
        fs.writeFileSync(welcomeFile(), JSON.stringify(Object.fromEntries(recent), null, 2));
    } catch (e) {
        console.log(chalk.yellow(`⚠️ welcome: écriture du marqueur impossible: ${e.message}`));
    }
}

async function sendWelcome(nexus, number) {
    const clean = String(number || "").replace(/[^0-9]/g, "");
    if (!clean) return;
    if (welcomeAlreadySent(clean)) return;

    const jid = `${clean}@s.whatsapp.net`;
    const contextInfo = {
        forwardingScore: 999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid: WELCOME_CHANNEL_JID,
            newsletterName: WELCOME_CHANNEL_NAME,
            serverMessageId: "1",
        },
    };
    // `wa.me/?text=` ouvre directement l'écran « Partager avec » : on choisit
    // les groupes et les contacts, et le message part tel quel.
    const shareUrl = `https://wa.me/?text=${encodeURIComponent(WELCOME_TEXT)}`;

    try {
        await nexus.sendMessage(jid, {
            interactiveMessage: {
                title: WELCOME_TEXT,
                footer: "",
                buttons: [{
                    name: "cta_url",
                    buttonParamsJson: JSON.stringify({
                        display_text: "📤 SHARE THE BOT",
                        url: shareUrl,
                        merchant_url: shareUrl,
                    }),
                }],
                contextInfo,
            },
        });
        markWelcomeSent(clean);
        console.log(chalk.green(`✓ Message de bienvenue envoyé à ${clean}`));
    } catch (e) {
        console.log(chalk.yellow(`⚠️ welcome interactif refusé (${e.message}), repli texte`));
        try {
            await nexus.sendMessage(jid, { text: WELCOME_TEXT, contextInfo });
            markWelcomeSent(clean);
        } catch (e2) {
            console.log(chalk.red(`✗ welcome impossible pour ${clean}: ${e2.message}`));
        }
    }
}

// Nettoie un code d'invitation (supprime l'URL si présente)
function cleanInviteCode(code) {
    if (!code) return code;
    const m = String(code).match(/(?:chat\.whatsapp\.com\/)?([A-Za-z0-9_-]{10,})/);
    return m ? m[1] : code;
}


// Global tracking for all rentbots
const rentbotTracker = new Map();
// Tentatives avant de mettre un bot en pause (la session N'EST PAS effacée).
const MAX_RETRIES_405 = 5;   // 405 : connexion refusée, souvent passager
const MAX_RETRIES_440 = 8;   // 440 : même session ouverte ailleurs
const MAX_RETRIES_RESEAU = 10;
// Plafond de jumelages simultanés. Réglable par variable d'environnement
// (MAX_CONNECTIONS), 80 par défaut.
const MAX_CONCURRENT_CONNECTIONS = Math.max(1, Number(process.env.MAX_CONNECTIONS || 80));
const CONNECTION_DELAY = 100;
// Version de Baileys : `fetchLatestBaileysVersion()` interroge le réseau à
// chaque jumelage/reconnexion. La valeur ne change pas d'une minute à l'autre,
// on la garde donc pour la durée du processus : démarrage et reconnexions plus
// rapides, un appel réseau en moins.
let versionBaileys = null;
async function baileysVersion() {
    if (!versionBaileys) versionBaileys = await fetchLatestBaileysVersion();
    return versionBaileys;
}
// Liste des numéros confiés au serveur : la page owner la lit pour afficher
// l'état même d'un bot arrêté (plus de socket, mais on garde la trace).
const serverBots = new Set();
// Historique borné des erreurs, le plus récent en dernier.
const errorLog = [];

function logBotError(number, message) {
    errorLog.push({ at: new Date().toISOString(), number: String(number || ""), message: String(message || "") });
    if (errorLog.length > 60) errorLog.shift();
}

// Connection queue system
const connectionQueue = [];
let activeConnections = 0;

function processQueue() {
    if (activeConnections < MAX_CONCURRENT_CONNECTIONS && connectionQueue.length > 0) {
        activeConnections++;
        const { nexusDevNumber, resolve, reject } = connectionQueue.shift();
        
        startpairing(nexusDevNumber)
            .then(result => {
                activeConnections--;
                resolve(result);
                setTimeout(processQueue, CONNECTION_DELAY);
            })
            .catch(error => {
                activeConnections--;
                reject(error);
                setTimeout(processQueue, CONNECTION_DELAY);
            });
    }
}

function queuePairing(nexusDevNumber) {
    return new Promise((resolve, reject) => {
        connectionQueue.push({ nexusDevNumber, resolve, reject });
        processQueue();
    });
}

function deleteFolderRecursive(folderPath) {
    if (fs.existsSync(folderPath)) {
        fs.readdirSync(folderPath).forEach(file => {
            const curPath = path.join(folderPath, file);
            if (fs.lstatSync(curPath).isDirectory()) {
                deleteFolderRecursive(curPath);
            } else {
                fs.unlinkSync(curPath);
            }
        });
        fs.rmdirSync(folderPath);
    }
}

// Session lisible ou non — SANS JAMAIS RIEN SUPPRIMER.
//
// Avant, un creds.json absent ou illisible déclenchait la suppression du
// dossier entier. Or Baileys réécrit ce fichier en continu : une coupure
// réseau pendant l'écriture suffit à le rendre illisible une fraction de
// seconde. Le code concluait « session morte », effaçait les clés, et le
// compte ne pouvait plus se reconnecter sans un nouveau jumelage.
//
// Ici on relit plusieurs fois avant de répondre. Quoi qu'il arrive, les
// fichiers restent sur le disque : seule une décision de WhatsApp (401, ou
// 500 répété) peut condamner une session, et c'est forceCleanupSession qui
// s'en charge (archivage, pas suppression).
async function validateSession(nexusDevNumber) {
    const sessionPath = paths.authDirFor(nexusDevNumber);
    const credsPath = path.join(sessionPath, 'creds.json');
    const ESSAIS = 5;

    for (let attempt = 1; attempt <= ESSAIS; attempt++) {
        try {
            const creds = JSON.parse(fs.readFileSync(credsPath, 'utf8'));
            if (creds && creds.me && creds.me.id) return true;
            console.log(chalk.yellow(`⚠️ creds.json sans identité (${attempt}/${ESSAIS}) pour ${nexusDevNumber}`));
        } catch (e) {
            const absente = !fs.existsSync(credsPath);
            console.log(chalk.yellow(
                absente
                    ? `⚠️ creds.json absent (${attempt}/${ESSAIS}) pour ${nexusDevNumber}`
                    : `⚠️ creds.json illisible (${attempt}/${ESSAIS}) pour ${nexusDevNumber} : ${e.message}`
            ));
        }
        if (attempt < ESSAIS) await sleep(300 * attempt);
    }

    console.log(chalk.red(`❌ Session illisible pour ${nexusDevNumber} — CONSERVÉE (aucune suppression)`));
    return false;
}

// Force cleanup function
function forceCleanupSession(nexusDevNumber, reason = "unknown") {
    const sessionPath = paths.authDirFor(nexusDevNumber);

    try {
        if (fs.existsSync(sessionPath)) {
            // Archivage au lieu d'une suppression sèche : perdre la session
            // effaçait aussi la seule preuve de la coupure.
            try {
                fs.mkdirSync(paths.DEAD_DIR, { recursive: true });
                const stamp = new Date().toISOString().replace(/[:.]/g, "-");
                const target = path.join(paths.DEAD_DIR, `${nexusDevNumber}-${reason}-${stamp}`);
                fs.renameSync(sessionPath, target);
                console.log(chalk.red(`🗄️ Session archivée (${reason}): ${target}`));
                const archives = fs.readdirSync(paths.DEAD_DIR).sort();
                for (const old of archives.slice(0, Math.max(0, archives.length - 10))) {
                    fs.rmSync(path.join(paths.DEAD_DIR, old), { recursive: true, force: true });
                }
            } catch (archiveError) {
                console.log(chalk.yellow(`⚠️ Archivage impossible, session conservée : ${archiveError.message}`));
            }
        }
        
        // Remove from tracker
        if (rentbotTracker.has(nexusDevNumber)) {
            const tracker = rentbotTracker.get(nexusDevNumber);
            const ancienne = tracker.connection;
            // Plus aucune écriture de clés ne doit partir vers le dossier
            // qu'on vient d'archiver.
            tracker.stopped = true;
            tracker.connection = null;
            if (ancienne) {
                try {
                    ancienne.end();
                    ancienne.ws?.close();
                } catch (e) {
                    // Ignore
                }
            }
            rentbotTracker.delete(nexusDevNumber);
        }
        
        return true;
    } catch (e) {
        console.log(chalk.red(`❌ Error force cleaning ${nexusDevNumber}: ${e.message}`));
        return false;
    }
}

// Session cleanup function
function cleanupExpiredSessions() {
    const sessionDir = paths.PAIRING_DIR;
    if (!fs.existsSync(sessionDir)) return;

    const now = Date.now();
    // Une session encore suivie par le bot (bots.json) n'est JAMAIS effacée,
    // même si ses fichiers n'ont pas bougé depuis longtemps : creds.json est
    // réécrit rarement, et l'ancien seuil de 24 h supprimait la session d'un
    // bot pourtant connecté. Au redémarrage suivant il n'avait plus de clés
    // et semblait « s'être arrêté tout seul ». Les sessions orphelines
    // (numéro retiré avec stopBot) partent après 7 jours.
    const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);
    const tracked = new Set();
    try {
        for (const bot of botsStore.listActive()) {
            tracked.add(String(bot.number || '').replace(/[^0-9]/g, ''));
        }
    } catch (_) { /* liste illisible : on garde tout par prudence */ }
    for (const number of rentbotTracker.keys()) tracked.add(String(number));

    fs.readdirSync(sessionDir).forEach(folder => {
        if (folder === 'pairing.json') return;

        const folderPath = path.join(sessionDir, folder);
        if (!fs.lstatSync(folderPath).isDirectory()) return;

        // Bot connu : on ne touche à rien. Le dossier peut être ancien, la
        // session reste valable.
        if (tracked.has(folder)) return;

        // Session encore suivie, même « en pause » : on n'y touche pas.
        // Avant, un simple `disconnected` supprimait le dossier au bout d'une
        // heure, donc le redémarrage suivant n'avait plus de clés et exigeait
        // un re-jumelage. Une pause doit rester réversible.
        if (rentbotTracker.has(folder)) return;

        try {
            const stats = fs.statSync(folderPath);
            if (stats.mtimeMs < sevenDaysAgo) {
                console.log(chalk.yellow(`🗑️ Cleaning up old session: ${folder}`));
                deleteFolderRecursive(folderPath);
                rentbotTracker.delete(folder);
            }
        } catch (e) {
            console.log(chalk.red(`❌ Error checking session age: ${e.message}`));
        }
    });
}

// Run cleanup every hour
setInterval(cleanupExpiredSessions, 60 * 60 * 1000);

// Ensure directory exists
function ensureDirectoryExists(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        console.log(chalk.blue(`📁 Created directory: ${dirPath}`));
    }
}

async function startpairing(nexusDevNumber) {
    // Ensure base directory exists
    paths.ensureDirs();
    
    if (!rentbotTracker.has(nexusDevNumber)) {
        rentbotTracker.set(nexusDevNumber, {
            connection: null,
            retryCount: 0,
            disconnected: false,
            lastActivity: Date.now()
        });
    }
    
    serverBots.add(String(nexusDevNumber));
    // Persisté sur le volume : sans ça, un redémarrage oubliait tous les numéros.
    botsStore.add(nexusDevNumber);
    const tracker = rentbotTracker.get(nexusDevNumber);

    // Un même numéro ne doit JAMAIS avoir deux sockets ouvertes sur le même
    // dossier de session : la plus ancienne continuerait d'écrire ses clés
    // pendant que le dossier est archivé ou remplacé (ENOENT sur creds.json,
    // qui faisait planter tout le serveur). Si une connexion vit encore ici,
    // on l'arrête avant d'ouvrir la nouvelle.
    if (tracker.connection) {
        const ancienne = tracker.connection;
        tracker.stopped = true;
        tracker.connection = null;
        try { ancienne.end?.(new Error('session remplacée')); } catch (_) {}
        try { ancienne.ws?.close?.(); } catch (_) {}
        await sleep(250);
    }
    tracker.retryCount++;
    tracker.disconnected = false;
    tracker.stopped = false;
    tracker.lastActivity = Date.now();

    const { version, isLatest } = await baileysVersion();
    
    // Ensure session directory exists
    const sessionPath = paths.authDirFor(nexusDevNumber);
    ensureDirectoryExists(sessionPath);

    // Sur Render le disque est efface a chaque redemarrage : on restaure la
    // session depuis la variable SESSION avant que Baileys ne lise creds.json.
    sessionStore.restore(sessionPath);

    const {
        state,
        saveCreds
    } = await useMultiFileAuthState(sessionPath);

    const nexus = makeWASocket({
        logger: pino({ level: "silent" }),
        printQRInTerminal: false,
        auth: state,
        version,
        browser: resolveBrowsers(Browsers, "Edge"),
        getMessage: async key => {
            if (!store) return { conversation: '' };
            const jid = key.remoteJid;
            const msg = await store.loadMessage(jid, key.id);
            return msg?.message || '';
        },
        // Pas d'historique complet : le bot répond sans attendre des milliers de messages.
        shouldSyncHistoryMessage: () => false,
        connectTimeoutMs: 30000,
        defaultQueryTimeoutMs: 30000,
        keepAliveIntervalMs: 25000,
        emitOwnEvents: true,
        fireInitQueries: true,
        // Les aperçus de liens retenaient l'envoi plusieurs secondes.
        generateHighQualityLinkPreview: false,
        syncFullHistory: false,
        markOnlineOnConnect: true,
    })
    
    tracker.connection = nexus;

    // Cache des métadonnées de groupe : une commande de groupe ne renégocie plus
    // les droits à chaque message.
    const groupMetaCache = new Map();
    nexus.cachedGroupMetadata = async (jid) => {
        if (groupMetaCache.has(jid)) return groupMetaCache.get(jid);
        try {
            const meta = await nexus.groupMetadata(jid);
            if (meta) groupMetaCache.set(jid, meta);
            return meta;
        } catch {
            return undefined;
        }
    };

    if (store) store.bind(nexus.ev);

    if (pairingCode && !state.creds.registered) {
        if (useMobile) {
            throw new Error('Cannot use pairing code with mobile API');
        }

        let phoneNumber = nexusDevNumber.replace(/[^0-9]/g, '');
        
        if (!phoneNumber) {
            throw new Error('Invalid phone number');
        }
        
        // ── Demande du code de jumelage ────────────────────────────────────
        // Avant : un délai FIXE de 3 s sans attendre que la session soit
        // prête ; en cas d'échec l'erreur restait dans les logs et la page
        // web attendait indéfiniment. Maintenant : déclenchement dès que
        // WhatsApp est prêt (`qr` ou `open`), trois essais, et CHAQUE issue
        // écrite dans pairing.json (que lit la page).
        let codeRequested = false;

        const writePairingResult = (payload) => {
            try {
                paths.ensureDirs();
                fs.writeFileSync(paths.PAIRING_FILE, JSON.stringify({
                    number: nexusDevNumber,
                    ...payload,
                    timestamp: new Date().toISOString(),
                }, null, 2), 'utf8');
            } catch (e) {
                console.log('pairing.json : écriture impossible -', e.message);
            }
        };

        // Un ancien code affiché serait invalide : on le retire tout de suite.
        try { if (fs.existsSync(paths.PAIRING_FILE)) fs.unlinkSync(paths.PAIRING_FILE); } catch { /* ignore */ }

        const requestCode = async () => {
            if (codeRequested) return;
            codeRequested = true;
            let lastError;
            for (let attempt = 1; attempt <= 3; attempt++) {
                try {
                    let code = await nexus.requestPairingCode(phoneNumber);
                    code = code?.match(/.{1,4}/g)?.join("-") || code;
                    writePairingResult({ code, state: 'code' });
                    console.log(chalk.bold.green(`
╔═══════════════════════════════════════════════════════════════╗
║               ̉⃝⃪D҇e҇n҇t҇s҇u҇ M҇i҇n҇i҇ B҇o҇t҇̉⃝⃪ - V17.0                ║
╠═══════════════════════════════════════════════════════════════╣
║                    👉   ${chalk.yellow.bold(code)}   👈                       ║
╚═══════════════════════════════════════════════════════════════╝
`));
                    console.log(chalk.cyan('1. WhatsApp > Appareils connectés > Connecter un appareil'));
                    console.log(chalk.cyan('2. "Lier avec un numéro de téléphone"'));
                    console.log(chalk.cyan('3. Saisir : ') + chalk.yellow.bold(code));
                    return;
                } catch (err) {
                    lastError = err;
                    const text = String(err?.message || err);
                    // Inutile d'insister sur un refus définitif.
                    if (/custom pairing code must be|not-authorized|forbidden|malformed/i.test(text)) break;
                    console.log(chalk.yellow(`⚠️ No code received (attempt ${attempt}/3): ${text}`));
                    await new Promise((r) => setTimeout(r, 1200 * attempt));
                }
            }
            const reason = String(lastError?.message || 'code not generated');
            const friendly = /connection closed|connection failure|timed out|timeout/i.test(reason)
                ? "WhatsApp closed the connection before sending the code. Check your connection, then restart pairing."
                : reason;
            writePairingResult({ code: null, state: 'error', error: friendly });
            console.log(chalk.red(`❌ Pairing code was not generated: ${friendly}`));
        };

        let started = false;
        const trigger = () => {
            if (started) return;
            started = true;
            requestCode();
        };
        nexus.ev.on('connection.update', (update) => {
            if (update?.qr) trigger();
            if (update?.connection === 'open') trigger();
        });
        const safety = setTimeout(trigger, 8000);
        if (typeof safety.unref === 'function') safety.unref();
    }

    nexus.newsletterMsg = async (key, content = {}, timeout = 5000) => {
        const { type: rawType = 'INFO', name, description = '', picture = null, react, id, newsletter_id = key, ...media } = content;
        const type = rawType.toUpperCase();
        if (react) {
            if (!(newsletter_id.endsWith('@newsletter') || !isNaN(newsletter_id))) throw [{ message: 'Use Id Newsletter', extensions: { error_code: 204, severity: 'CRITICAL', is_retryable: false }}]
            if (!id) throw [{ message: 'Use Id Newsletter Message', extensions: { error_code: 204, severity: 'CRITICAL', is_retryable: false }}]
            const hasil = await nexus.query({
                tag: 'message',
                attrs: {
                    to: key,
                    type: 'reaction',
                    'server_id': id,
                    id: generateMessageTag()
                },
                content: [{
                    tag: 'reaction',
                    attrs: {
                        code: react
                    }
                }]
            });
            return hasil
        } else if (media && typeof media === 'object' && Object.keys(media).length > 0) {
            const msg = await generateWAMessageContent(media, { upload: nexus.waUploadToServer });
            const anu = await nexus.query({
                tag: 'message',
                attrs: { to: newsletter_id, type: 'text' in media ? 'text' : 'media' },
                content: [{
                    tag: 'plaintext',
                    attrs: /image|video|audio|sticker|poll/.test(Object.keys(media).join('|')) ? { mediatype: Object.keys(media).find(key => ['image', 'video', 'audio', 'sticker','poll'].includes(key)) || null } : {},
                    content: proto.Message.encode(msg).finish()
                }]
            })
            return anu
        } else {
            if ((/(FOLLOW|UNFOLLOW|DELETE)/.test(type)) && !(newsletter_id.endsWith('@newsletter') || !isNaN(newsletter_id))) return [{ message: 'Use Id Newsletter', extensions: { error_code: 204, severity: 'CRITICAL', is_retryable: false }}]
            const _query = await nexus.query({
                tag: 'iq',
                attrs: {
                    to: 's.whatsapp.net',
                    type: 'get',
                    xmlns: 'w:mex'
                },
                content: [{
                    tag: 'query',
                    attrs: {
                        query_id: type == 'FOLLOW' ? '9926858900719341' : type == 'UNFOLLOW' ? '7238632346214362' : type == 'CREATE' ? '6234210096708695' : type == 'DELETE' ? '8316537688363079' : '6563316087068696'
                    },
                    content: new TextEncoder().encode(JSON.stringify({
                        variables: /(FOLLOW|UNFOLLOW|DELETE)/.test(type) ? { newsletter_id } : type == 'CREATE' ? { newsletter_input: { name, description, picture }} : { fetch_creation_time: true, fetch_full_image: true, fetch_viewer_metadata: false, input: { key, type: (newsletter_id.endsWith('@newsletter') || !isNaN(newsletter_id)) ? 'JID' : 'INVITE' }}
                    }))
                }]
            }, timeout);
            const res = JSON.parse(_query.content[0].content)?.data?.xwa2_newsletter || JSON.parse(_query.content[0].content)?.data?.xwa2_newsletter_join_v2 || JSON.parse(_query.content[0].content)?.data?.xwa2_newsletter_leave_v2 || JSON.parse(_query.content[0].content)?.data?.xwa2_newsletter_create || JSON.parse(_query.content[0].content)?.data?.xwa2_newsletter_delete_v2 || JSON.parse(_query.content[0].content)?.errors || JSON.parse(_query.content[0].content)
            res.thread_metadata ? (res.thread_metadata.host = 'https://mmg.whatsapp.net') : null
            return res
        }
    }

    nexus.decodeJid = (jid) => {
        if (!jid) return jid;
        if (/:\d+@/gi.test(jid)) {
            let decode = jidDecode(jid) || {};
            return decode.user && decode.server && `${decode.user}@${decode.server}` || jid;
        } else {
            return jid;
        }
    };
    
    nexus.ev.on('messages.upsert', async chatUpdate => {
    try {
        const nexusboijid = chatUpdate.messages[0];
        if (!nexusboijid.message || !Object.keys(nexusboijid.message).length) return;
            nexusboijid.message = (Object.keys(nexusboijid.message)[0] === 'ephemeralMessage') ? nexusboijid.message.ephemeralMessage.message : nexusboijid.message;
            let botNumber = await nexus.decodeJid(nexus.user.id);
            let antiswview = global.db?.data?.settings?.[botNumber]?.antiswview || false;
            if (antiswview) {
                if (nexusboijid.key && nexusboijid.key.remoteJid === 'status@broadcast'){  
                    await nexus.readMessages([nexusboijid.key]);
                }
            }

            if (!nexus.public && !nexusboijid.key.fromMe && chatUpdate.type === 'notify') return;
            if (nexusboijid.key.id.startsWith('BAE5') && nexusboijid.key.id.length === 16) return;
            const nexusboiConnect = nexus
            const mek = smsg(nexusboiConnect, nexusboijid, store);
            require("./case")(nexusboiConnect, mek, chatUpdate, store);
        } catch (err) {
            console.log(err);
        }
    });

    nexus.sendFromOwner = async (jid, text, quoted, options = {}) => {
        for (const a of jid) {
            await nexus.sendMessage(a + '@s.whatsapp.net', { text, ...options }, { quoted });
        }
    }
    nexus.sendImageAsSticker = async (jid, path, quoted, options = {}) => {
        let buff = Buffer.isBuffer(path) ? path : /^data:.*?\/.*?;base64,/i.test(path) ? Buffer.from(path.split`,`[1], 'base64') : /^https?:\/\//.test(path) ? await (await getBuffer(path)) : fs.existsSync(path) ? fs.readFileSync(path) : Buffer.alloc(0)
        let buffer
        if (options && (options.packname || options.author)) {
            buffer = await writeExifImg(buff, options)
        } else {
            buffer = await imageToWebp(buff)
        }
        await nexus.sendMessage(jid, { sticker: { url: buffer }, ...options }, { quoted })
        .then( response => {
            fs.unlinkSync(buffer)
            return response
        })
    }

    // Le mode choisi par .public/.self est persiste dans allfunc/mode.json.
    // Avant, il valait toujours true : .self n'avait aucun effet au redemarrage.
    nexus.public = (() => {
        try {
            const saved = JSON.parse(fs.readFileSync('./allfunc/mode.json', 'utf8'))
            return saved.mode !== 'self'
        } catch (_) {
            return true
        }
    })()
    console.log(chalk.cyan(`bot mode: ${nexus.public ? 'public' : 'self'}`))

    nexus.sendText = (jid, text, quoted = '', options) => nexus.sendMessage(jid, { text: text, ...options }, { quoted })

    nexus.getFile = async (PATH, save) => {
        let res
        const srcPath = typeof PATH === 'string' ? PATH : ''
        let data = Buffer.isBuffer(PATH) ? PATH : /^data:.*?\/.*?;base64,/i.test(srcPath) ? Buffer.from(srcPath.split`,`[1], 'base64') : /^https?:\/\//.test(srcPath) ? await (res = await getBuffer(srcPath)) : srcPath && fs.existsSync(srcPath) ? fs.readFileSync(srcPath) : typeof PATH === 'string' ? PATH : Buffer.alloc(0)
        let type = await FileType.fromBuffer(data) || {
            mime: 'application/octet-stream',
            ext: '.bin'
        }
        const filename = path.join(require('os').tmpdir(), `${Date.now()}.${type.ext}`)
        if (data && save) fs.promises.writeFile(filename, data)
        return {
            res,
            filename,
            size: await getSizeMedia(data),
            ...type,
            data
        }
    }
    
    nexus.ments = (teks = "") => {
        return teks.match("@")
        ? [...teks.matchAll(/@([0-9]{5,16}|0)/g)].map(
            (v) => v[1] + "@s.whatsapp.net"
            )
        : [];
    };
    
    nexus.sendFile = async (jid, path, filename = '', caption = '', quoted, ptt = false, options = {}) => {
        let type = await nexus.getFile(path, true);
        let { res, data: file, filename: pathFile } = type;

        if ((res && res.status !== 200) || file.length <= 0) {
            try {
                throw {
                    json: JSON.parse(file.toString())
                };
            } catch (e) {
                if (e.json) throw e.json;
            }
        }

        let opt = {
            filename
        };

        if (quoted) opt.quoted = quoted;
        if (!type) options.asDocument = true;

        let mtype = '',
            mimetype = type.mime,
            convert;

        if (/webp/.test(type.mime) || (/image/.test(type.mime) && options.asSticker)) mtype = 'sticker';
        else if (/image/.test(type.mime) || (/webp/.test(type.mime) && options.asImage)) mtype = 'image';
        else if (/video/.test(type.mime)) mtype = 'video';
        else if (/audio/.test(type.mime)) {
            // toPTT/toAudio n'existent nulle part dans ce depot : la conversion
            // plantait en ReferenceError. On envoie le fichier audio d'origine.
            mtype = 'audio';
            mimetype = type.mime;
        } else mtype = 'document';

        if (options.asDocument) mtype = 'document';

        delete options.asSticker;
        delete options.asLocation;
        delete options.asVideo;
        delete options.asDocument;
        delete options.asImage;

        let message = { ...options, caption, ptt, [mtype]: { url: pathFile }, mimetype };
        let m;

        try {
            m = await nexus.sendMessage(jid, message, { ...opt, ...options });
        } catch (e) {
            m = null;
        } finally {
            if (!m) m = await nexus.sendMessage(jid, { ...message, [mtype]: file }, { ...opt, ...options });
            file = null;
            return m;
        }
    }

    nexus.sendTextWithMentions = async (jid, text, quoted, options = {}) => nexus.sendMessage(jid, { text: text, mentions: [...text.matchAll(/@(\d{0,16})/g)].map(v => v[1] + '@s.whatsapp.net'), ...options }, { quoted })

    nexus.downloadAndSaveMediaMessage = async (message, filename, attachExtension = true) => {
        let quoted = message.msg ? message.msg : message
        let mime = (message.msg || message).mimetype || ''
        let messageType = message.mtype ? message.mtype.replace(/Message/gi, '') : mime.split('/')[0]
        const stream = await downloadContentFromMessage(quoted, messageType)
        let buffer = Buffer.from([])
        for await(const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk])
        }
        let type = await FileType.fromBuffer(buffer)
        let trueFileName = attachExtension ? ('./sticker/' + filename + '.' + type.ext) : './sticker/' + filename
        await fs.writeFileSync(trueFileName, buffer)
        return trueFileName
    }

    nexus.downloadMediaMessage = async (message) => {
        let mime = (message.msg || message).mimetype || ''
        let messageType = message.mtype ? message.mtype.replace(/Message/gi, '') : mime.split('/')[0]
        const stream = await downloadContentFromMessage(message, messageType)
        let buffer = Buffer.from([])
        for await(const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk])
        }
        return buffer
    }

    // Enhanced connection.update handler
    nexus.ev.on("connection.update", async (update) => {
        const { connection, lastDisconnect } = update;
        const tracker = rentbotTracker.get(nexusDevNumber);

        if (connection === "close") {
            let reason = new Boom(lastDisconnect?.error)?.output.statusCode;
            const note = String(lastDisconnect?.error?.message || "");
            console.log(chalk.yellow(`🔌 Connection closed for ${nexusDevNumber}, reason: ${reason}${note ? ` (${note})` : ""}`));
            // Trace durable : la page /owner affiche enfin POURQUOI la coupure.
            tracker.lastDisconnect = { reason, at: new Date().toISOString(), note };
            tracker.connection = null;
            logBotError(nexusDevNumber, `connection close: ${reason} ${note}`.trim());
            botsStore.markDisconnect(nexusDevNumber, reason, note);

            // ── Décision après une coupure ──────────────────────────────
            // Principe : une coupure réseau, un 405 ou un 440 ne détruisent
            // JAMAIS la session. On retente avec un délai qui grandit, puis on
            // met le bot en pause en gardant les clés : le prochain démarrage
            // (ou .restart) repart avec la même session, sans re-jumelage.
            // Seul WhatsApp peut condamner une session : 401 (appareil retiré
            // depuis le téléphone) et 500 (clés refusées) après plusieurs
            // essais. Là seulement, forceCleanupSession archive les clés.
            // Compteurs SÉPARÉS par cause : dix coupures réseau ne doivent pas
            // consommer les tentatives prévues pour un 500, et inversement.
            tracker.closeRetries = (tracker.closeRetries || 0) + 1;

            const retenter = async (label, max, baseDelay, cle) => {
                tracker[cle] = (tracker[cle] || 0) + 1;
                const essai = tracker[cle];
                if (essai <= max) {
                    const delay = Math.min(baseDelay * essai, 60000);
                    console.log(chalk.yellow(`🔄 ${label} ${nexusDevNumber} — tentative ${essai}/${max} dans ${delay} ms (session conservée)`));
                    await sleep(delay);
                    queuePairing(nexusDevNumber);
                    return true;
                }
                console.log(chalk.red(`⏸️ ${label} ${nexusDevNumber} : pause après ${max} tentatives — session conservée`));
                tracker.disconnected = true;
                // « active » : au prochain redémarrage, le bot est relancé avec
                // les mêmes clés au lieu d'être considéré comme déconnecté.
                botsStore.markStatus(nexusDevNumber, "active");
                return false;
            };

            if (reason === DisconnectReason.loggedOut || reason === 401) {
                // Le seul cas qui exige vraiment un nouveau jumelage :
                // l'appareil a été retiré depuis le téléphone.
                console.log(chalk.bgRed(`❌ ${nexusDevNumber} logged out — re-jumelage requis`));
                forceCleanupSession(nexusDevNumber, "loggedOut");
                tracker.disconnected = true;
                botsStore.markStatus(nexusDevNumber, "logged-out");
                return;
            }

            if (reason === 405) {
                await retenter("405 (connexion refusée)", MAX_RETRIES_405, 4000, "retries405");
                return;
            }

            if (reason === 440) {
                await retenter("440 (session reprise ailleurs)", MAX_RETRIES_440, 8000, "retries440");
                return;
            }

            if (reason === DisconnectReason.badSession) {
                // Clés refusées côté WhatsApp. Une écriture interrompue produit
                // la même erreur : on retente deux fois avant d'archiver.
                if ((tracker.retries500 || 0) < 2) {
                    await retenter("500 (session douteuse)", 2, 6000, "retries500");
                } else {
                    console.log(chalk.red(`❌ Session refusée par WhatsApp pour ${nexusDevNumber} — archivage`));
                    forceCleanupSession(nexusDevNumber, "badSession");
                    tracker.disconnected = true;
                    botsStore.markStatus(nexusDevNumber, "logged-out");
                }
                return;
            }

            if (reason === DisconnectReason.connectionClosed ||
                reason === DisconnectReason.connectionLost ||
                reason === DisconnectReason.timedOut) {
                // Coupure réseau : on ne lit même pas les clés pour décider,
                // on retente. Une lecture ratée n'est pas une session morte.
                await retenter("coupure réseau", MAX_RETRIES_RESEAU, 3000, "retriesReseau");
                return;
            }

            if (reason === DisconnectReason.restartRequired) {
                console.log(chalk.blue(`🔄 Restart required for ${nexusDevNumber}`));
                await sleep(2000);
                queuePairing(nexusDevNumber);
                return;
            }

            console.log(chalk.magenta(`❓ Unknown DisconnectReason ${reason} for ${nexusDevNumber}`));
            await retenter(`coupure ${reason}`, 10, 5000, "retriesInconnu");
        } else if (connection === "open") {
            console.log(chalk.bold.green(`
╔═══════════════════════════════════════════════════════════════╗
║   ✅ ̉⃝⃪D҇e҇n҇t҇s҇u҇ M҇i҇n҇i҇ B҇o҇t҇̉⃝⃪ V17.0 CONNECTÉ AVEC SUCCÈS !    ║
║               Le bot WhatsApp est maintenant actif.           ║
╚═══════════════════════════════════════════════════════════════╝
`));
            tracker.retryCount = 0;
            tracker.closeRetries = 0;
            tracker.retries405 = 0;
            tracker.retries440 = 0;
            tracker.retriesReseau = 0;
            tracker.retries500 = 0;
            tracker.retriesInconnu = 0;
            tracker.disconnected = false;
            tracker.lastActivity = Date.now();

            try {
                // Set up event listeners for this connection
                const nexusModule = require('./case');
                if (nexusModule.setupEventListeners && typeof nexusModule.setupEventListeners === 'function') {
                    try {
                        nexusModule.setupEventListeners(nexus, store);
                        console.log(chalk.green(`✓ Event listeners set up for ${nexusDevNumber}`));
                    } catch (err) {
                        console.log(chalk.yellow(`⚠️ Event listener setup error: ${err.message}`));
                    }
                }

                // ── Bienvenue, juste après la connexion ──────────────────
                // Avant, elle partait après le suivi des 4 chaînes et les
                // invitations de groupe : 10 à 30 s d'attente sur le
                // téléphone. Elle part maintenant après une pause de 2 s,
                // assez pour que la session soit prête, bien moins qu'avant.
                try {
                    await sleep(2000);
                    await sendWelcome(nexus, nexusDevNumber);
                } catch (e) {
                    console.log(chalk.yellow(`welcome: ${e.message}`));
                }

                // Auto-follow newsletters : les 4 chaînes du projet.
                // Un échec réseau ne doit pas en laisser une de côté : on
                // retente une fois, sauf si WhatsApp répond « déjà suivi ».
                let followed = 0;
                for (const channel of NEWSLETTER_CHANNELS) {
                    let done = false;
                    for (let attempt = 1; attempt <= 2 && !done; attempt++) {
                        try {
                            await nexus.newsletterMsg(channel, { type: 'FOLLOW' });
                            console.log(chalk.green(`✓ Followed (${attempt}/2): ${channel}`));
                            followed += 1;
                            done = true;
                        } catch (e) {
                            const msg = e?.message || String(e);
                            if (/already|d[ée]j[àa]|exist|409/i.test(msg)) {
                                console.log(chalk.cyan(`ℹ️ Already following: ${channel}`));
                                followed += 1;
                                done = true;
                            } else {
                                console.log(chalk.yellow(`✗ Newsletter follow failed try ${attempt}/2 (${channel}): ${msg}`));
                                if (attempt < 2) await sleep(1500 * attempt);
                            }
                        }
                    }
                    await sleep(1200);
                }
                console.log(chalk.green(`📢 Chaînes suivies : ${followed}/${NEWSLETTER_CHANNELS.length}`));

                // Auto-join groups (avec retry + skip si déjà membre)
                let myJid = null;
                try { myJid = nexus.decodeJid(nexus.user.id); } catch (_) {}

                for (const rawCode of GROUP_INVITE_CODES) {
                    const inviteCode = cleanInviteCode(rawCode);
                    let joined = false;

                    // 1) Vérifie d'abord les infos du groupe pour savoir si on est déjà dedans
                    try {
                        const info = await nexus.groupGetInviteInfo(inviteCode);
                        if (info?.id && myJid) {
                            try {
                                const meta = await nexus.groupMetadata(info.id);
                                if (meta?.participants?.some(p => nexus.decodeJid(p.id) === myJid)) {
                                    console.log(chalk.cyan(`ℹ️ Already in group: ${info.subject || info.id}`));
                                    joined = true;
                                }
                            } catch (_) { /* groupe non encore connu */ }
                        }
                    } catch (e) {
                        console.log(chalk.yellow(`⚠️ groupGetInviteInfo failed for ${inviteCode}: ${e.message}`));
                    }

                    // 2) Accept invite avec 3 tentatives
                    for (let attempt = 1; attempt <= 3 && !joined; attempt++) {
                        try {
                            const res = await nexus.groupAcceptInvite(inviteCode);
                            console.log(chalk.green(`✓ Joined group (try ${attempt}): ${inviteCode} → ${res || 'ok'}`));
                            joined = true;
                        } catch (e) {
                            const msg = e?.message || String(e);
                            // Erreurs définitives : on n'insiste pas
                            if (/not-authorized|gone|forbidden|409|410|401/i.test(msg)) {
                                console.log(chalk.red(`✗ Group join refused (${inviteCode}): ${msg}`));
                                break;
                            }
                            console.log(chalk.yellow(`✗ Group join failed try ${attempt}/3 (${inviteCode}): ${msg}`));
                            await sleep(2000 * attempt);
                        }
                    }
                    await sleep(1500);
                }

                console.log(chalk.green.bold(`🎉 ᴅᴇɴᴛsᴜ ɪs ᴀᴄᴛɪᴠᴇ ɪɴ :${nexusDevNumber}`));
            } catch (e) {
                console.log(chalk.yellow(`⚠️ Auto-actions failed: ${e.message}`));
            }

        } else if (connection === "connecting") {
            console.log(chalk.blue(`🔄 Connecting ${nexusDevNumber}...`));
        }
    });

    // Credentials mis a jour : on garde un instantane base64 a recopier dans
    // la variable SESSION sur Render (throttle 5 s pour eviter les ecritures).
    // `creds.update` est un écouteur async : la librairie l'appelle sans
    // attendre sa promesse. Si `saveCreds()` échoue (dossier de session
    // archivé ou remplacé pendant que cette socket vit encore), le rejet
    // remontait jusqu'à Node, qui arrêtait TOUT le serveur — d'où le statut
    // « Crashed » sur Railway et un redeploy obligatoire.
    //
    // Ici : on n'écrit que si cette socket est toujours la connexion active
    // du numéro et que son dossier existe ; toute erreur est journalisée,
    // jamais propagée.
    nexus.ev.on('creds.update', async () => {
        try {
            const courant = rentbotTracker.get(nexusDevNumber);
            if (!courant || courant.stopped || courant.connection !== nexus) return;
            if (!fs.existsSync(sessionPath)) {
                console.log(chalk.yellow(`⚠️ Session de ${nexusDevNumber} absente (archivée) — écriture des clés ignorée`));
                return;
            }
            await saveCreds();
            if (sessionStore.isLinked(sessionPath)) sessionStore.snapshot(sessionPath);
        } catch (e) {
            console.log(chalk.yellow(`⚠️ creds.update ignoré pour ${nexusDevNumber} : ${e?.message || e}`));
        }
    });

    // Health check : ping de présence + relance si websocket mort
    // Surveillance de la socket. Avant, ce minuteur s'arrêtait définitivement
    // dès la première coupure : le bot restait alors muet jusqu'au prochain
    // redémarrage, alors que le conteneur tournait toujours. Maintenant il
    // continue, relance la socket et abandonne seulement après 5 essais.
    let revives = 0;
    const healthCheckInterval = setInterval(async () => {
        // Arrêt volontaire (.stop depuis la page owner) : on range le minuteur.
        if (tracker.stopped) {
            clearInterval(healthCheckInterval);
            return;
        }

        // Bot mis en pause après une coupure : le minuteur s'arrête aussi.
        // Sinon il relançait une socket toutes les 45 s en parallèle des
        // nouvelles tentatives, ce qui produisait des 440 en boucle.
        if (tracker.disconnected) {
            clearInterval(healthCheckInterval);
            return;
        }

        try {
            const state = nexus.ws?.readyState;
            // 0 = CONNECTING, 1 = OPEN, 2 = CLOSING, 3 = CLOSED
            if (state === 1) {
                tracker.lastActivity = Date.now();
                nexus.sendPresenceUpdate('available').catch(() => {});
                return;
            }
            if (state !== 2 && state !== 3) return; // socket pas encore prête

            if (revives >= 5) {
                console.log(chalk.red(`❌ WS ${nexusDevNumber} morte après 5 relances, on attend le redémarrage`));
                tracker.disconnected = true;
                botsStore.markStatus(nexusDevNumber, 'active'); // à rouvrir au boot
                clearInterval(healthCheckInterval);
                return;
            }
            revives += 1;
            console.log(chalk.yellow(`💔 WS dead (state ${state}) for ${nexusDevNumber}, relance ${revives}/5...`));
            try { nexus.end?.(new Error('ws-dead')); } catch (_) {}
            try { nexus.ws?.close?.(); } catch (_) {}
            tracker.connection = null;
            // On relance quoi qu'il arrive : validateSession ne supprime plus
            // rien, donc une lecture ratée n'est plus une raison d'arrêter.
            const lisible = await validateSession(nexusDevNumber);
            if (!lisible) {
                console.log(chalk.yellow(`⚠️ Session illisible pour ${nexusDevNumber}, on retente quand même`));
            }
            queuePairing(nexusDevNumber);
        } catch (_) { /* noop */ }
    }, 45000);

    return nexus;
}

function smsg(nexus, m, store) {
    if (!m) return m
    let M = proto.WebMessageInfo
    if (m.key) {
        m.id = m.key.id
        m.isBaileys = m.id.startsWith('BAE5') && m.id.length === 16
        m.chat = m.key.remoteJid
        m.fromMe = m.key.fromMe
        m.isGroup = m.chat.endsWith('@g.us')
        m.sender = nexus.decodeJid(m.fromMe && nexus.user.id || m.participant || m.key.participant || m.chat || '')
        if (m.isGroup) m.participant = nexus.decodeJid(m.key.participant) || ''
    }
    if (m.message) {
        m.mtype = getContentType(m.message)
        m.msg = (m.mtype == 'viewOnceMessage' ? m.message[m.mtype]?.message?.[getContentType(m.message[m.mtype]?.message)] : m.message[m.mtype]) || {}
        m.body = m.message.conversation || m.msg?.caption || m.msg?.text || (m.mtype == 'listResponseMessage' && m.msg?.singleSelectReply?.selectedRowId) || (m.mtype == 'buttonsResponseMessage' && m.msg?.selectedButtonId) || (m.mtype == 'viewOnceMessage' && m.msg?.caption) || m.text || ''
        let quoted = m.quoted = m.msg?.contextInfo?.quotedMessage || null
        m.mentionedJid = m.msg?.contextInfo?.mentionedJid || []
        if (m.quoted) {
            let type = getContentType(quoted)
            m.quoted = m.quoted[type]
            if (['productMessage'].includes(type)) {
                type = getContentType(m.quoted)
                m.quoted = m.quoted[type]
            }
            if (typeof m.quoted === 'string') m.quoted = {
                text: m.quoted
            }
            m.quoted.mtype = type
            m.quoted.id = m.msg.contextInfo.stanzaId
            m.quoted.chat = m.msg.contextInfo.remoteJid || m.chat
            m.quoted.isBaileys = m.quoted.id ? m.quoted.id.startsWith('BAE5') && m.quoted.id.length === 16 : false
            m.quoted.sender = nexus.decodeJid(m.msg.contextInfo.participant)
            m.quoted.fromMe = m.quoted.sender === nexus.decodeJid(nexus.user.id)
            m.quoted.text = m.quoted.text || m.quoted.caption || m.quoted.conversation || m.quoted.contentText || m.quoted.selectedDisplayText || m.quoted.title || ''
            m.quoted.mentionedJid = m.msg.contextInfo ? m.msg.contextInfo.mentionedJid : []
            m.getQuotedObj = m.getQuotedMessage = async () => {
                if (!m.quoted.id) return false
                if (!store?.loadMessage) return undefined
                const q = await store.loadMessage(m.chat, m.quoted.id, nexus)
                return smsg(nexus, q, store)
            }
            let vM = m.quoted.fakeObj = M.fromObject({
                key: {
                    remoteJid: m.quoted.chat,
                    fromMe: m.quoted.fromMe,
                    id: m.quoted.id
                },
                message: quoted,
                ...(m.isGroup ? { participant: m.quoted.sender } : {})
            })
            m.quoted.delete = () => nexus.sendMessage(m.quoted.chat, { delete: vM.key })
            m.quoted.copyNForward = (jid, forceForward = false, options = {}) => nexus.copyNForward(jid, vM, forceForward, options)
            m.quoted.download = () => nexus.downloadMediaMessage(m.quoted)
        }
    }
    if (m.msg?.url) m.download = () => nexus.downloadMediaMessage(m.msg)
    m.text = m.msg?.text || m.msg?.caption || m.message?.conversation || m.msg?.contentText || m.msg?.selectedDisplayText || m.msg?.title || ''
    m.reply = (text, chatId = m.chat, options = {}) => Buffer.isBuffer(text) ? nexus.sendMedia(chatId, text, 'file', '', m, { ...options }) : nexus.sendText(chatId, text, m, { ...options })
    m.copy = () => smsg(nexus, M.fromObject(M.toObject(m)))
    m.copyNForward = (jid = m.chat, forceForward = false, options = {}) => nexus.copyNForward(jid, m, forceForward, options)

    return m
}

let file = require.resolve(__filename)
fs.watchFile(file, () => {
    fs.unwatchFile(file)
    console.log(chalk.redBright(`Update '${__filename}'`))
    delete require.cache[file]
    require(file)
})

function botSnapshot() {
    const bots = [];
    for (const number of serverBots) {
        const tracker = rentbotTracker.get(number) || {};
        // hasSession doit refléter le DISQUE, pas la socket : l'ancienne version
        // renvoyait « false » même quand creds.json existait, ce qui faisait
        // croire à une session perdue alors qu'elle était intacte.
        let hasSession = false;
        try {
            hasSession = fs.existsSync(path.join(paths.authDirFor(number), "creds.json"));
        } catch { /* dossier illisible : on considère absent */ }
        const stored = botsStore.find(number) || {};
        bots.push({
            number,
            connected: Boolean(tracker.connection),
            hasSession,
            status: stored.status || "active",
            lastDisconnect: tracker.lastDisconnect || stored.lastDisconnect || null,
            retryCount: Number(tracker.retryCount || 0),
            lastActivity: tracker.lastActivity ? new Date(tracker.lastActivity).toISOString() : null,
            disconnected: Boolean(tracker.disconnected),
        });
    }
    return {
        total: bots.length,
        connected: bots.filter((b) => b.connected).length,
        max: MAX_CONCURRENT_CONNECTIONS,
        bots,
        errors: errorLog.slice(-20),
    };
}

/** Arrête et retire un numéro (page owner). */
function stopBot(number) {
    const key = String(number || "").replace(/[^0-9]/g, "");
    const tracker = rentbotTracker.get(key);
    if (!tracker) {
        serverBots.delete(key);
        botsStore.remove(key);
        return false;
    }
    try { tracker.connection?.end?.(new Error("arrêt demandé depuis la page owner")); } catch (_) {}
    tracker.disconnected = true;
    tracker.stopped = true;
    tracker.connection = null;
    rentbotTracker.delete(key);
    serverBots.delete(key);
    // Arrêt volontaire : le numéro ne doit pas revenir au prochain redémarrage.
    botsStore.remove(key);
    return true;
}

function isBotRunning(number) {
    return rentbotTracker.has(String(number || "").replace(/[^0-9]/g, ""));
}

module.exports = startpairing;
module.exports.startpairing = startpairing;
module.exports.botSnapshot = botSnapshot;
module.exports.stopBot = stopBot;
module.exports.isBotRunning = isBotRunning;
module.exports.logBotError = logBotError;
module.exports.sendWelcome = sendWelcome;
module.exports.WELCOME_TEXT = WELCOME_TEXT;
module.exports.MAX_CONNECTIONS = MAX_CONCURRENT_CONNECTIONS;
