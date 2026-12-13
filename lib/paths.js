/*
 * Emplacements des données du bot.
 *
 * Règle : AUCUNE session WhatsApp dans le dépôt. Une session contient les clés
 * de l'appareil ; elle vit sur le disque du service de déploiement.
 *
 * Ordre : DATA_DIR > /var/data/dentsu (disque Render) > <projet>/.data
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

function resolveDataDir() {
  const fromEnv = String(process.env.DATA_DIR || "").trim();
  if (fromEnv) return path.resolve(fromEnv);
  if (fs.existsSync("/var/data")) return path.join("/var/data", "dentsu");
  return path.join(ROOT, ".data");
}

const DATA_DIR = resolveDataDir();
const PAIRING_DIR = path.join(DATA_DIR, "pairing");
const PAIRING_FILE = path.join(PAIRING_DIR, "pairing.json");
const SESSION_SNAPSHOT = path.join(PAIRING_DIR, "session.txt");
// Liste des numéros confiés au bot. Elle DOIT survivre aux redéploiements :
// sans elle, un conteneur neuf ne sait plus quels comptes reconnecter.
const BOTS_FILE = path.join(DATA_DIR, "bots.json");
// Sessions condamnées : archivées au lieu d'être effacées, pour garder la
// raison de la coupure au lieu de la perdre.
const DEAD_DIR = path.join(DATA_DIR, "dead-sessions");

function ensureDirs() {
  try {
    fs.mkdirSync(PAIRING_DIR, { recursive: true });
  } catch (error) {
    console.log("[paths] dossier de données non créé :", error.message);
  }
}

function authDirFor(number) {
  ensureDirs();
  const dir = path.join(PAIRING_DIR, String(number || "").replace(/[^0-9]/g, ""));
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (error) {
    console.log("[paths] dossier de session non créé :", error.message);
  }
  return dir;
}

/*
 * Purge des sessions au démarrage — DÉSACTIVÉE PAR DÉFAUT.
 *
 * Avant, le défaut était « purge » : chaque redémarrage du conteneur
 * (redéploiement, redémarrage Railway, panne) effaçait la session, donc
 * demandait un nouveau jumelage. Un simple incident devenait définitif.
 *
 * Désormais on conserve, et la purge ne se fait que si on la demande :
 *   PURGE_SESSION_ON_BOOT=1  purge au démarrage (session neuve, code à refaire)
 *   absent ou 0              conserve la session (comportement normal)
 */
function purgeSessions(reason = "démarrage") {
  const demande = String(process.env.PURGE_SESSION_ON_BOOT || "0").trim() === "1";
  if (!demande) {
    console.log("[session] sessions conservées au démarrage (PURGE_SESSION_ON_BOOT=1 pour purger)");
    return false;
  }
  try {
    if (!fs.existsSync(PAIRING_DIR)) {
      ensureDirs();
      return false;
    }
    const entries = fs.readdirSync(PAIRING_DIR, { withFileTypes: true });
    let removed = 0;
    for (const entry of entries) {
      const target = path.join(PAIRING_DIR, entry.name);
      // On garde le dossier : il est recréé au besoin.
      if (entry.isDirectory()) {
        fs.rmSync(target, { recursive: true, force: true });
        removed++;
      } else if (entry.name !== "session.txt") {
        fs.rmSync(target, { force: true });
      }
    }
    console.log(`[session] ${removed} session(s) purgée(s) au ${reason} — jumelage requis`);
    return true;
  } catch (error) {
    console.log("[session] purge impossible :", error.message);
    return false;
  }
}

module.exports = {
  ROOT,
  DATA_DIR,
  PAIRING_DIR,
  PAIRING_FILE,
  SESSION_SNAPSHOT,
  BOTS_FILE,
  DEAD_DIR,
  ensureDirs,
  authDirFor,
  purgeSessions,
};
