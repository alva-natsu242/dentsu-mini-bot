/*
┏━━━━━━━━━━━━━━━┓
┃  ̉⃝⃪D҇e҇n҇t҇s҇u҇ M҇i҇n҇i҇ B҇o҇t҇̉⃝⃪
┣━━━━━━━━━━━━━━━┛
┃ Point d'entrée unique pour Baileys.

┃ Le bot est passé de @whiskeysockets/baileys 7.0.0-rc14 à
┃ @mdsockets/baileys 4.2.9. Les deux paquets n'exposent pas les mêmes formes :

┃   import("@mdsockets/baileys")        -> { default: { makeWASocket, proto… },
┃                                           makeWASocket, useMultiFileAuthState… }
┃   require("@mdsockets/baileys")       -> { default: [Function makeWASocket], … }

┃ `loadBaileys()` renvoie donc TOUJOURS un objet où :
┃   - `default` est la FONCTION makeWASocket (comme avant),
┃   - les utilitaires (useMultiFileAuthState, Browsers, generateWAMessage…)
┃     sont disponibles à la fois à la racine et sur `default`.

┃ Tous les fichiers du bot passent par ce module : un seul endroit à corriger
┃ si le paquet change encore de forme.
┗━━━━━━━━━━━━━━━┛
*/

// Le bot tourne maintenant sur `baileys-2026`, la librairie du dépôt
// https://github.com/alva-natsu242/baileys-2026 (paquet npm `baileys-2026`,
// installé depuis GitHub). Elle expose la même forme d'API (makeWASocket,
// useMultiFileAuthState, Browsers, proto…), plus les messages interactifs,
// les statuts de groupe et les newsletters.
//
// `@mdsockets/baileys` reste installé comme secours : si `baileys-2026` ne se
// charge pas (installation GitHub incomplète), le bot repart sur l'ancien
// paquet au lieu de refuser de démarrer.
// ⚠️ ORDRE IMPORTANT : `@mdsockets/baileys` en PREMIER.
//
// `baileys-2026` se charge correctement mais WhatsApp refuse sa poignée de
// main avec un `CB:failure 405 / location "odn"` : le socket se ferme avant
// le QR, donc AUCUN code de jumelage n'est généré (la page restait sur
// « Waiting for the code… »). Le même test, à l'identique, avec
// `@mdsockets/baileys` donne un code en quelques secondes.
//
// On garde `baileys-2026` installé et testable, mais il ne doit pas être le
// paquet par défaut tant que ce 405 n'est pas réglé côté librairie.
const PACKAGES = ["@mdsockets/baileys", "baileys-2026"];
const PACKAGE = PACKAGES[0];

// Charge le premier paquet disponible de la liste.
function requireFirst() {
  const errors = [];
  for (const name of PACKAGES) {
    try {
      return { name, mod: require(name) };
    } catch (error) {
      errors.push(`${name}: ${error?.message || error}`);
      console.log(`[baileys] ${name} indisponible - ${error?.message || error}`);
    }
  }
  throw new Error(`Aucun paquet Baileys disponible.\n${errors.join("\n")}`);
}

async function importFirst() {
  const errors = [];
  for (const name of PACKAGES) {
    try {
      return { name, mod: await import(name) };
    } catch (error) {
      errors.push(`${name}: ${error?.message || error}`);
      console.log(`[baileys] ${name} indisponible (import) - ${error?.message || error}`);
    }
  }
  throw new Error(`Aucun paquet Baileys disponible.\n${errors.join("\n")}`);
}

// ⚠️ Deux caches SÉPARÉS (bug corrigé).
// Avant, un seul `cached` servait aux deux chargements : dès que
// `loadBaileys()` (asynchrone, appelé au démarrage de la session) avait rempli
// le cache avec une Promise, `loadBaileysSync()` renvoyait cette Promise.
// `const { downloadMediaMessage } = loadBaileysSync()` donnait alors
// `undefined` → « ❌ Erreur vv: downloadMediaMessage is not a function ».
let syncCached = null;
let asyncCached = null;

// Normalise n'importe quelle forme d'export en l'objet attendu par le bot.
function normalize(moduleNamespace) {
  const ns = moduleNamespace || {};
  const fallback = ns.default && typeof ns.default === "object" ? ns.default : {};
  // La fonction makeWASocket : export direct, ou portée par `default`.
  const makeWASocket =
    (typeof ns.makeWASocket === "function" && ns.makeWASocket) ||
    (typeof ns.default === "function" && ns.default) ||
    (typeof fallback.makeWASocket === "function" && fallback.makeWASocket);

  if (typeof makeWASocket !== "function") {
    throw new Error(`${PACKAGE}: makeWASocket introuvable dans les exports.`);
  }

  const flat = { ...fallback, ...ns };
  // Tout ce qu'un fichier peut destructurer après avoir déréférencé `default`.
  // `default` reste la fonction makeWASocket.
  const merged = { ...flat, default: makeWASocket };
  if (merged.Browsers) merged.Browsers = withBrowserHelpers(merged.Browsers);
  // Filet de sécurité : ces utilitaires doivent toujours être des fonctions.
  // S'ils manquent à la racine (autre version du paquet), on les reprend de
  // `default` quand il est un objet.
  for (const [name, value] of Object.entries(fallback)) {
    if (merged[name] === undefined) merged[name] = value;
  }
  return merged;
}

// Chargement synchrone (require) : utilisé par les commandes et groupStatus.
// Ne dépend JAMAIS du chargement asynchrone.
function loadBaileysSync() {
  if (!syncCached) {
    const { name, mod } = requireFirst();
    syncCached = normalize(mod);
    syncCached.__package = name;
    syncCached.fetchLatestBaileysVersion = localVersionFetcher(name, syncCached.fetchLatestBaileysVersion);
  }
  return syncCached;
}

// Chargement asynchrone (import) : utilisé par lib/whatsapp.js.
function loadBaileys() {
  if (!asyncCached) {
    asyncCached = importFirst()
      .then(({ name, mod }) => {
        const loaded = normalize(mod);
        loaded.__package = name;
        loaded.fetchLatestBaileysVersion = localVersionFetcher(name, loaded.fetchLatestBaileysVersion);
        return loaded;
      })
      .catch((error) => {
        asyncCached = null;
        throw error;
      });
  }
  return asyncCached;
}

// Version à utiliser DANS UNE COMMANDE (async) : renvoie toujours un objet
// utilisable, même si lib/whatsapp.js a déjà chargé Baileys en asynchrone.
// `require` est instantané grâce au cache de Node, et c'est la forme qui
// contient réellement les utilitaires (downloadMediaMessage, etc.).
async function ensureBaileys() {
  try {
    return loadBaileysSync();
  } catch (error) {
    return loadBaileys();
  }
}


// ── Compatibilité `Browsers` ───────────────────────────────────────────────
// @mdsockets/baileys 4.2.9 expose `Browsers` comme une FONCTION :
//   Browsers("Chrome") -> ["Ubuntu", "Chrome", "6.12.114"]
// Le code du bot écrit `Browsers.ubuntu("Edge")`, forme des anciennes versions
// (@whiskeysockets). Sans ce correctif : « Browsers.ubuntu is not a function »
// et le socket ne démarre jamais. On ajoute donc les méthodes manquantes.
function withBrowserHelpers(Browsers) {
  if (typeof Browsers !== "function" || Browsers.__dentsuPatched) return Browsers;
  const make = (platform) => (name = "Chrome") => {
    try {
      return Browsers(name);
    } catch {
      return [platform, name, "22.04.4"];
    }
  };
  if (typeof Browsers.ubuntu !== "function") Browsers.ubuntu = make("Ubuntu");
  if (typeof Browsers.macOS !== "function") Browsers.macOS = make("macOS");
  if (typeof Browsers.windows !== "function") Browsers.windows = make("Windows");
  Object.defineProperty(Browsers, "__dentsuPatched", { value: true, enumerable: false });
  return Browsers;
}

// Renvoie un couple navigateur valide, quelle que soit la forme du paquet.
function resolveBrowsers(Browsers, name = "Chrome") {
  const patched = withBrowserHelpers(Browsers);
  try {
    if (typeof patched === "function") {
      const value = patched(name);
      if (Array.isArray(value) && value.length === 3) return value;
    }
    if (typeof patched?.ubuntu === "function") return patched.ubuntu(name);
  } catch (error) {
    console.log("[baileys] Browsers indisponible :", error.message);
  }
  return ["Ubuntu", "Chrome", "22.04.4"];
}

// ── Version de WhatsApp Web ────────────────────────────────────────────────
// `fetchLatestBaileysVersion` de Baileys va chercher le numéro de version sur
// `raw.githubusercontent.com/kiuur/baileys` à chaque connexion. Le paquet
// embarque déjà cette version dans `lib/Defaults/baileys-version.json` : on la
// lit sur le disque. Résultat : un appel réseau en moins, et aucune dépendance
// à un dépôt qui ne nous appartient pas.
function localVersionFetcher(packageName, original) {
  if (typeof original !== "function") return original;
  return async function fetchLocalVersion(options = {}) {
    try {
      const file = require.resolve(`${packageName}/lib/Defaults/baileys-version.json`);
      const { version } = JSON.parse(require("fs").readFileSync(file, "utf8"));
      if (Array.isArray(version) && version.length === 3) return { version, isLatest: true };
    } catch (error) {
      // Fichier absent (autre paquet) : on garde le comportement d'origine.
    }
    return original(options);
  };
}

// ── Chargeur dédié aux « vues uniques » ────────────────────────────────────
//
// `@whiskeysockets/baileys` (7.0.0-rc14) est installé EN PLUS des deux autres
// paquets : il ne remplace rien et ne sert pas au socket. Il expose une
// implémentation de `downloadMediaMessage` différente, utilisée en secours
// quand la librairie principale refuse un média (vue unique ré-emballé,
// clé média rangée dans une autre enveloppe…).
//
// Le chargement est paresseux et silencieux : si le paquet manque, le bot
// démarre quand même et les téléchargements passent par la librairie
// principale.
let whiskeyCached;
let whiskeyTried = false;
function loadWhiskeysockets() {
  if (whiskeyTried) return whiskeyCached;
  whiskeyTried = true;
  try {
    const mod = require("@whiskeysockets/baileys");
    const ns = mod?.default && typeof mod.default === "object" ? { ...mod.default, ...mod } : mod;
    whiskeyCached = ns;
  } catch (error) {
    whiskeyCached = null;
    console.log("[baileys] @whiskeysockets/baileys indisponible pour les vues uniques -", error?.message || error);
  }
  return whiskeyCached;
}

module.exports = {
  loadBaileys,
  loadBaileysSync,
  ensureBaileys,
  loadWhiskeysockets,
  PACKAGE,
  PACKAGES,
  resolveBrowsers,
  withBrowserHelpers,
};
