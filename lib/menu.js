/*
 * Menus du bot.
 *
 * Le contenu des menus est FIXE : il est écrit ici, tel que validé par le
 * propriétaire. Rien n'est reconstruit à partir de la chaîne WhatsApp, donc
 * aucune commande ne peut disparaître ou changer de place.
 *
 * Cinq textes :
 *   - `buildIntro`      : l'accueil (photo + liste à 4 entrées) ;
 *   - `buildAllMenu`    : toutes les sections d'un coup + remerciements ;
 *   - `buildBugMenu`    : uniquement les commandes bug ;
 *   - `buildOwnerMenu`  : uniquement les commandes owner ;
 *   - `buildGroupMenu`  : uniquement les commandes groupe.
 *
 * Tous les menus partent avec la MÊME photo, y compris le premier.
 */
// Nom du bot : le nouveau nom remplace l'ancien PARTOUT (menus, messages,
// configuration, pages web).
const BOT_NAME = "̉⃝⃪D҇e҇n҇t҇s҇u҇ M҇i҇n҇i҇ B҇o҇t҇̉⃝⃪";
const MENU_BOT_NAME = BOT_NAME;
const BOT_VERSION = "V17.0";
// Cible du bouton « 🌐 WEBSITE » de ALL MENU.
const WEBSITE_URL = "https://dentsu-mini-bot.pages.dev";
const NEWSLETTER_JID = "120363408953987969@newsletter";
const NEWSLETTER_URL = "https://whatsapp.com/channel/0029Vb72a4n1t90ebFHPC233";
const OWNER_NUMBER = "242053323191";

// Photo des menus. Elle part avec TOUS les menus, accueil compris.
//
// L'image est EMBARQUÉE dans le dépôt (`media/menu-photo.jpg`) : c'est le
// chemin le plus fiable. Un hébergement d'images peut tomber ou être bloqué
// depuis certains serveurs, et dans ce cas le menu partait sans photo.
// Le téléchargement ne sert plus que de secours.
const fs = require("fs");
const path = require("path");

// Photo unique du bot (même fichier pour la bannière et les menus).
const MENU_PHOTO_URL = "https://files.catbox.moe/qtaaos.jpg";
const MENU_IMAGE_URL = MENU_PHOTO_URL;
const MENU_IMAGE_FILE = path.join(__dirname, "..", "media", "menu-photo.jpg");
let menuImageBuffer = null;
let menuImageLoading = null;

function readLocalImage() {
  try {
    if (!fs.existsSync(MENU_IMAGE_FILE)) return null;
    const buffer = fs.readFileSync(MENU_IMAGE_FILE);
    if (!buffer.length) return null;
    return buffer;
  } catch (error) {
    console.log(`[menu] image locale illisible : ${error?.message || error}`);
    return null;
  }
}

// Photo des menus : UNE SEULE affiche, la même partout (`.menu`, chaque menu
// de section, ALL MENU, fiches THANK TO).
// Elle est embarquée dans le dépôt (`media/menu-photo.jpg`) : le fichier local
// est toujours préféré, l'URL catbox ne sert que de secours s'il manquait.
const MENU_PHOTOS = [
  { file: path.join(__dirname, "..", "media", "menu-photo.jpg"), url: MENU_PHOTO_URL },
];

// Renvoie la photo unique du bot : un Buffer prêt à envoyer, ou `{ url }` en
// secours si le fichier du dépôt a disparu.
function loadMenuPhoto() {
  const photo = MENU_PHOTOS[Math.floor(Math.random() * MENU_PHOTOS.length)];
  try {
    if (fs.existsSync(photo.file)) {
      const buffer = fs.readFileSync(photo.file);
      if (buffer.length) return buffer;
    }
  } catch (error) {
    console.log(`[menu] photo illisible : ${error?.message || error}`);
  }
  return { url: photo.url };
}

function loadMenuImage() {
  if (menuImageBuffer) return Promise.resolve(menuImageBuffer);
  if (menuImageLoading) return menuImageLoading;
  menuImageLoading = (async () => {
    // 1) le fichier du dépôt, toujours disponible ;
    const local = readLocalImage();
    if (local) {
      menuImageBuffer = local;
      console.log(`[menu] photo locale (${Math.round(local.length / 1024)} Ko)`);
      return local;
    }
    // 2) sinon seulement, le téléchargement.
    try {
      const res = await fetch(MENU_IMAGE_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buffer = Buffer.from(await res.arrayBuffer());
      if (!buffer.length) throw new Error("image vide");
      menuImageBuffer = buffer;
      console.log(`[menu] photo téléchargée (${Math.round(buffer.length / 1024)} Ko)`);
      return buffer;
    } catch (error) {
      console.log(`[menu] photo indisponible : ${error?.message || error}`);
      menuImageLoading = null;
      return null;
    }
  })();
  return menuImageLoading;
}

// Limite d'un corps de message interactif WhatsApp.
const BODY_LIMIT = 1024;

// Les neuf noms du menu bug. Ce sont des TEXTES de menu : ils n'ont pas
// besoin d'exister dans le switch pour s'afficher.
// Les commandes bug, groupées par plateforme. `.bugmenu` propose d'abord le
// choix Android / iPhone ; chaque choix ouvre SA liste.
// ── Les sections du menu WhatsApp (131 commandes, 11 sections) ──
// Ordre et noms identiques au menu d'origine. Ces listes alimentent les
// boutons de sélection, le texte de chaque menu et le menu complet.
const MENU_SECTIONS = [
  {
    name: "OWNER",
    icon: "👤",
    title: "Owner Menu",
    label: "OWNERS MENU",
    command: "ownermenu",
    items: ["alive", "approve", "ban", "block", "owner", "pair", "ping", "public", "reject", "runtime", "self", "setpp", "unban", "unblock"],
  },
  {
    name: "DOWNLOAD",
    icon: "📥",
    title: "Download Menu",
    label: "DOWNLOAD MENU",
    command: "downloadmenu",
    items: ["apk", "bible", "fb", "gitclone", "instagram", "mediafire", "play", "qrcode", "say", "shorturl", "song", "spotify", "tiktok", "toimg", "tomp3", "tourl", "vv", "vv2", "ytmp3", "ytmp4", "yts", "ytsearch"],
  },
  {
    name: "GROUP",
    icon: "👥",
    title: "Group Menu",
    label: "GROUP MENU",
    command: "groupmenu",
    items: ["add", "antibot", "antidelete", "antidemote", "antilink", "antispam", "antitag", "approuveall", "close", "creategroup", "demote", "groupinfo", "grouplink", "groupstatus", "hidetag", "join", "kick", "kickall", "kickall2", "purge", "left", "listadmins", "members", "mute", "open", "promote", "rejecteall", "resetlink", "tag", "tagadmin", "tagall", "unmute", "welcome"],
  },
  {
    name: "EPHOTO",
    icon: "🖼️",
    title: "Ephoto Menu",
    label: "EPHOTO MENU",
    command: "ephotomenu",
    items: ["advancedglow", "blackpinklogo", "cartoonstyle", "flag3dtext", "flagtext", "glitchtext", "gradienttext", "logomaker", "neonglitch", "pixelglitch", "textmaker", "typographytext", "wallpapers", "watercolortext", "writetext"],
  },
  {
    name: "STICKER",
    icon: "🧩",
    title: "Sticker Menu",
    label: "STICKER MENU",
    command: "stickermenu",
    items: ["photo", "stiker"],
  },
  {
    name: "AI",
    icon: "🤖",
    title: "AI Menu",
    label: "AI MENU",
    command: "aimenu",
    items: ["ai", "ask", "bot", "gpt", "natsu"],
  },
  {
    name: "PLAYER",
    icon: "🎮",
    title: "Player Menu",
    label: "PLAYER MENU",
    command: "playermenu",
    items: ["coin", "dice", "guess", "hangman", "rps", "tictactoe"],
  },
  {
    name: "ADVER",
    icon: "🎲",
    title: "Adver Menu",
    label: "ADVER MENU",
    command: "advermenu",
    items: ["advice", "blague", "cat", "dare", "dog", "funfact", "joke", "meme", "trivia", "truth"],
  },
  {
    name: "TOOL / HELP",
    icon: "🛠️",
    title: "Tool Menu",
    label: "TOOL MENU",
    command: "toolmenu",
    items: ["auto-react", "book", "calculate", "currency", "dictionary", "fancy", "genpass", "idch", "iplookup", "lang", "lyrics", "movie", "myip", "recipe", "remind", "sciencefact", "time", "translate", "weather", "wiki"],
  },
  {
    name: "COMPLIMENT",
    icon: "💖",
    title: "Compliment Menu",
    label: "COMPLIMENT MENU",
    command: "complimentmenu",
    // Ancien nom gardé : `.lovemenu` ouvre toujours ce menu.
    aliases: ["lovemenu"],
    items: ["compliment", "praise", "flirt", "pickupline", "lovequote", "hug"],
  },
  {
    name: "TOOLS",
    icon: "🧰",
    title: "Tools Menu",
    label: "TOOLS MENU",
    command: "toolsmenu",
    items: ["help", "infobot", "lang", "menu", "uptime"],
  },
];

const MENU_COMMANDS = new Set(MENU_SECTIONS.flatMap((section) => section.items));

// Retrouve une section à partir de sa commande (« groupmenu » → GROUP).
// Renvoie null pour `.menu` et `.allmenu`, qui ont leurs propres menus.
function sectionByCommand(command) {
  const name = String(command || "").trim().replace(/^[.!#/]/, "").toLowerCase();
  if (!name.endsWith("menu") || name === "menu" || name === "allmenu") return null;
  return (
    MENU_SECTIONS.find(
      (section) => section.command === name || (section.aliases || []).includes(name),
    ) || null
  );
}

// Remerciements affichés par le bouton « ⤵️ THANK TO ».
//
// Chaque nom est une ENTRÉE de liste : en cliquant dessus, l'utilisateur
// reçoit la page de présentation de cette personne (texte ci-dessous + bouton
// qui mène à la chaîne). Le texte est figé ici, il ne mentionne aucune
// commande du bot : ces noms sont des développeurs remerciés, pas des bugs.
//
// `id` est la commande renvoyée par le clic (un par personne) ; `url` est la
// chaîne à ouvrir en bas de sa page (chaîne publique du bot par défaut).
const CHANNEL_URL = NEWSLETTER_URL;

const CREDIT_FOOTER = "> By NatsuTech's/Alva'sDev 🇨🇬";

const THANKS = [
  {
    id: ".credit_varnox",
    name: "VARNOX TECH",
    role: "friend Ko-Dev",
    icon: "🛠️",
    url: CHANNEL_URL,
    text: [
      "VARNOX TECH is my Ko-Dev friend, a pro dev (no dev dares to rival him, he is far ahead). Keep going, big thanks.",
      "",
      CREDIT_FOOTER,
    ].join("\n"),
  },
  {
    id: ".credit_cid",
    name: "CID ERROR 404",
    role: "support",
    icon: "🛰️",
    url: CHANNEL_URL,
    text: [
      "CID ERROR 404 is a pro dev, he knows a lot of jailbreak methods and how to get every Termux tool (a kind and skilled bro). Thanks to him.",
      "",
      CREDIT_FOOTER,
    ].join("\n"),
  },
  {
    id: ".credit_trashcore",
    name: "TRASHCORE",
    role: "baileys code",
    icon: "🧬",
    url: CHANNEL_URL,
    text: [
      "TRASHCORE is a pro dev he code all sc bot, je knows how to get all domain and have a own web API and automation bot  ( un pro dev ) thank to tennor mods",
      "",
      "> By NatsuTech's/Alva'sDev",
    ].join("\n"),
  },
  {
    id: ".credit_limule",
    name: "LIMULE HUNUGERA",
    role: "Ko-Dev",
    icon: "🔥",
    url: CHANNEL_URL,
    text: [
      "LIMULE HUNUGERA is half a god of tech, he knows every method to get tools and code, he stays silent (a pro dev, my master, I am far from rivalling him). Thanks to him.",
      "",
      CREDIT_FOOTER,
    ].join("\n"),
  },
];

// Retrouve la fiche remerciement correspondant à un id de liste.
// Accepte l'id tel qu'il est écrit dans la liste (`.credit_varnox`) comme le
// nom de commande reçu par le routeur, sans le préfixe (`credit_varnox`).
function findCredit(id) {
  const raw = String(id || "").trim().toLowerCase().replace(/^\./, "");
  if (!raw) return null;
  const key = raw.replace(/[\s_-]+/g, "");
  return (
    THANKS.find((person) => person.id.toLowerCase().replace(/^\./, "") === raw) ||
    // Certains clients renvoient le TITRE de la ligne au lieu de l'id :
    // « VARNOX TECH » doit ouvrir la même fiche que `.credit_varnox`.
    THANKS.find((person) => person.name.toLowerCase().replace(/[\s_-]+/g, "") === key) ||
    null
  );
}

const SEP = "╔═━━━━━━━━━◈━━━━━━━━═╗";
const FOOTER_LINE = "> By natsutech the ultimate bot";
const SEP_BOTTOM = "╚═━━━━━━━━━◈━━━━━━━━═╝";

const FOOTER = [SEP, FOOTER_LINE, SEP_BOTTOM].join("\n");

// Cadre commun à TOUS les messages du bot (mêmes lignes, même ordre).
function buildHeader({ pushName } = {}) {
  const user = String(pushName || "").trim() || "—";
  const modeLabel = (() => {
    try {
      const saved = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "allfunc", "mode.json"), "utf8"));
      return saved.mode === "self" ? "SELF" : "PUBLIC";
    } catch (_) {
      return "PUBLIC";
    }
  })();
  return [
    "┌ ❏",
    `┃ *BotName:* ${MENU_BOT_NAME}`,
    `┃ *Mode :* ${modeLabel}`,
    `┃ *Prefix :* ${menuPrefix()}`,
    "┃ *State :* Connected ✅",
    "┃ *Developer :* Natsu Tech",
    `┃ *User :* ${user}`,
    "└ ❏",
  ].join("\n");
}

// ── Style du menu ─────────────────────────────────────────────────
// Titre en gras : « Owner Menu » devient « 𝗢𝘄𝗻𝗲𝗿 𝗠𝗲𝗻𝘂 ». Les lettres
// sont converties par code, donc aucun caractère exotique n'est recopié.
function bold(text) {
  return [...String(text || "")].map((ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d5d4 + code - 65);
    if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d5ee + code - 97);
    return ch;
  }).join("");
}

const PREFIX_FILE = path.join(__dirname, "..", "allfunc", "prefix.json");

// Préfixe réel des commandes (allfunc/prefix.json), « . » par défaut.
function menuPrefix() {
  try {
    const saved = JSON.parse(fs.readFileSync(PREFIX_FILE, "utf8"));
    return (saved && saved.prefix) || ".";
  } catch (_) {
    return ".";
  }
}

// Une ligne de commande du menu : « │.ban ».
function CMD(name) {
  return `│${menuPrefix()}${name}`;
}

// Bandeau d'une section, au format demandé :
//   𓅂⃝ 𝗢𝘄𝗻𝗲𝗿 𝗠𝗲𝗻𝘂 👤❏
//   │.ban
//   │
//   └ ❏
function sectionLines(section) {
  return [
    `𓅂⃝ ${bold(section.title)} ${section.icon}❏`,
    ...section.items.map((name) => CMD(name)),
    "│",
    "└ ❏",
  ].join("\n");
}

// Réaction du bot selon la catégorie du menu (👤 owner, 👥 groupe, 📥 download…).
function reactForCommand(command) {
  const name = String(command || "").trim().replace(/^[.!#/]/, "").toLowerCase();
  if (name === "thanks" || name.startsWith("credit_")) return "💐";
  const section = MENU_SECTIONS.find(
    (item) => item.command === name || (item.aliases || []).includes(name),
  );
  return section ? section.icon : "🩸";
}

/*
 * ACCUEIL — première chose envoyée par `.menu` : le cadre du bot, puis le
 * texte d'accueil. La photo et la liste des menus sont ajoutées par
 * lib/menuButtons.js.
 */
function buildIntro({ pushName } = {}) {
  return [
    "𝗧𝗛𝗔𝗡𝗞 𝗧𝗢 𝗨𝗦𝗘 𝗧𝗛𝗜𝗦 𝗠𝗜𝗡𝗜 𝗕𝗢𝗧 𝗪𝗛𝗔𝗧𝗦𝗔𝗣𝗣",
    "",
    "🚀We're offering a free WhatsApp bot to all Dentsu fans. This bot uses the Baileys library and is written in Node.js.🥚 Thank you for your support and sharing",
    ".🎉",
    " Because now it's time for us to engage with the developer world.  ✊🏾",
    "",
    "Bot :",
    "",
    "𝗖𝗹𝗶𝗰𝗸 𝗧𝗼 𝗖𝗵𝗼𝘀𝗲 𝗮 𝗠𝗲𝗻𝘂 ↓↓",
  ].join("\n");
}

function ownerLines() {
  return sectionLines(sectionByCommand("ownermenu"));
}

function groupLines() {
  return sectionLines(sectionByCommand("groupmenu"));
}

// ALL MENU : toutes les sections, dans l'ordre du menu.
function buildAllMenu({ pushName } = {}) {
  const blocks = MENU_SECTIONS.map((section) => sectionLines(section));
  return [buildHeader({ pushName }), "", blocks.join("\n\n")].join("\n");
}

function buildOwnerMenu({ pushName } = {}) {
  return [buildHeader({ pushName }), "", ownerLines()].join("\n");
}

function buildGroupMenu({ pushName } = {}) {
  return [buildHeader({ pushName }), "", groupLines()].join("\n");
}

// Menu d'une section (`.groupmenu`, `.toolmenu`…), avec SES seules commandes.
function buildSectionMenu(command, { pushName } = {}) {
  const section = sectionByCommand(command);
  if (!section) return "";
  return [buildHeader({ pushName }), "", sectionLines(section)].join("\n");
}

// Sommaire des remerciements, déployé par le bouton « 💐 THANK TO ».
// Chaque nom est cliquable dans la liste : il ouvre sa propre page.
function buildThanks({ pushName } = {}) {
  const line = (t) => `│${t.icon} *${t.name}*` + (t.role ? `\n│   ⤷ _${t.role}_` : "");
  return [
    buildHeader({ pushName }),
    "",
    "𓅂⃝ 𝗧𝗵𝗮𝗻𝗸 𝗧𝗼 💐❏",
    ...THANKS.map(line),
    "│",
    "└ ❏",
    "",
    "❖  Tap a name to see their intro.",
  ].join("\n");
}

// Page d'une seule personne : le cadre du bot, puis son texte exact.
function buildCredit(id, { pushName } = {}) {
  const person = findCredit(id) || THANKS[0];
  return [
    buildHeader({ pushName }),
    "",
    `𓅂⃝ ${bold(person.name)} ${person.icon}❏`,
    "│",
    ...String(person.text).split("\n").map((line) => `│${line}`),
    "│",
    "└ ❏",
  ].join("\n");
}

// Conserve ce qui précède pour le reste du code.
function buildIntroLegacy() {
  return buildIntro();
}

function buildFooter() {
  return FOOTER;
}

function tidy(text) {
  return String(text || "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function composeMenu({ commandsText } = {}) {
  const text = tidy(commandsText) || FALLBACK_COMMANDS;
  const { text: body, truncated } = clamp(text);
  return { text: body, truncated, usedFallback: !tidy(commandsText) };
}

function clamp(text, limit = BODY_LIMIT) {
  if (text.length <= limit) return { text, truncated: false };
  const cut = text.slice(0, limit - 1);
  const lastBreak = cut.lastIndexOf("\n");
  const safe = lastBreak > limit * 0.5 ? cut.slice(0, lastBreak) : cut;
  return { text: `${safe.trimEnd()}\n…`, truncated: true };
}

function extractText(message) {
  if (!message) return "";
  const inner =
    message.viewOnceMessage?.message ||
    message.viewOnceMessageV2?.message ||
    message.ephemeralMessage?.message ||
    message;
  const candidates = [
    inner.conversation,
    inner.extendedTextMessage?.text,
    inner.imageMessage?.caption,
    inner.videoMessage?.caption,
    inner.documentMessage?.caption,
  ];
  return candidates.find((value) => typeof value === "string" && value.trim()) || "";
}

// Ancien repli, gardé pour les imports existants.
const FALLBACK_COMMANDS = MENU_SECTIONS.map((section) => sectionLines(section)).join("\n\n");

async function fetchCommandsFromChannel() {
  return "";
}

function extractSection() {
  return "";
}

module.exports = {
  MENU_BOT_NAME,
  BOT_NAME,
  WEBSITE_URL,
  bold,
  menuPrefix,
  reactForCommand,
  sectionLines,
  BOT_VERSION,
  NEWSLETTER_JID,
  NEWSLETTER_URL,
  OWNER_NUMBER,
  BODY_LIMIT,
  MENU_IMAGE_URL,
  MENU_SECTIONS,
  MENU_COMMANDS,
  sectionByCommand,
  buildSectionMenu,
  THANKS,
  CHANNEL_URL,
  FOOTER,
  FALLBACK_COMMANDS,
  buildIntro,
  buildIntroLegacy,
  buildHeader,
  buildFooter,
  buildAllMenu,
  buildOwnerMenu,
  buildGroupMenu,
  buildThanks,
  buildCredit,
  findCredit,
  composeMenu,
  extractText,
  fetchCommandsFromChannel,
  loadMenuImage,
  MENU_PHOTOS,
  loadMenuPhoto,
  extractSection,
  clamp,
  tidy,
};
