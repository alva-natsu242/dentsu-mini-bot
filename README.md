<div align="center">

# Dentsu Mini Bot

**V17.84** · Bot WhatsApp multi-appareils

`Node.js` · `Baileys` · `Pairing code`

Site public : **<https://dentsu-mini-bot.pages.dev>**

Développé par **NatsuTech's** & **Alva'sDev 🇨🇬**

</div>

---

## Présentation

**Dentsu Mini Bot** est un bot WhatsApp complet, écrit en **Node.js** et propulsé
par **[Baileys](https://github.com/WhiskeySockets/Baileys)**. Il se connecte en
**multi-appareils** avec un simple **code de jumelage**, sans scanner de QR code.

Toutes les commandes vivent dans un seul `switch (command)` dans [`case.js`](case.js) :
aucune couche cachée, ce que tu lis est ce qui s'exécute. Le bot gère les
groupes, les médias, les stickers, les téléchargements, la modération et bien
plus encore.

> ⚠️ Certaines commandes sont lourdes. Utilise un numéro dédié, jamais ton
> numéro personnel.

---

## Ce que le bot sait faire

| Domaine | Détails |
|---|---|
| **Groupes** | administration, anti-lien, anti-suppression, anti-démotion, mentions groupées |
| **Médias** | stickers (image, vidéo, texte), conversions, miniatures, logos |
| **Téléchargements** | audio et vidéo depuis les plateformes courantes |
| **Outils** | photos IA, traductions, informations, utilitaires quotidiens |
| **Connexion** | jumelage par code, multi-sessions, reconnexion automatique, message de bienvenue |
| **Menu** | photo unique, en-tête fixe, liste des menus, boutons WEBSITE et BACK |

La liste exacte des commandes s'affiche dans le menu du bot : elle se met à
jour sans redéploiement.

### Menus et boutons

- Une seule photo pour tous les menus : `media/menu-photo.jpg`.
- Liste des menus : en-tête « 💡 𝗔𝗟𝗟 𝗢𝗣𝗧𝗜𝗢𝗡 », une ligne par menu, en gras,
  sans sous-titre.
- Chaque menu se termine par « 🌐 WEBSITE » puis « ⤵️ BACK » (toujours dernier).
- OWNER MENU place le lien de la chaîne au milieu : THANK TO, 📢 CHANNEL,
  👤 OWNER, ⤵️ BACK.
- Footer discret sur chaque carte : `𝗯𝘆 𝗻𝗮𝘁𝘀𝘂 𝘁𝗲𝗰𝗵/𝗮𝗹𝘃𝗮'𝘀𝗱𝗲𝘃`.
- Le bouton WEBSITE pointe vers <https://dentsu-mini-bot.pages.dev>.

### Bienvenue après jumelage

Dès que la session est acceptée, le propriétaire reçoit une fois le message de
bienvenue (texte fixe), marqué comme transféré depuis la chaîne officielle et
avec un bouton `📤 SHARE THE BOT` qui ouvre l'écran de partage WhatsApp
(groupes et contacts). Un même numéro ne le reçoit pas plus d'une fois toutes
les 15 minutes.

### Commandes de groupe ajoutées

| Commande | Effet |
|---|---|
| `.kickall` | retire les membres **un par un** (1,2 s d'écart), admins épargnés |
| `.purge` / `.kickall2` | retire tous les membres **d'un seul coup** |
| `.approuveall` / `.approveall` | accepte toutes les demandes d'adhésion en attente |
| `.rejectall` | refuse toutes les demandes en attente |
| `.lang en\|fr\|es\|lin` | langue des réponses (défaut : `en`) |

### ALL MENU en un seul message

`.allmenu` part en **un seul message**, même long (1 850+ caractères, les 11
sections d'un coup). Sous 1 000 caractères la carte interactive (photo +
boutons) est tentée ; au-delà, WhatsApp refuse le corps d'une carte et le menu
est envoyé d'un bloc en texte (limite 65 536 caractères), pied de page, site et
retour au menu compris. Les autres menus gardent leur carte.

### Librairie : baileys-2026

Le bot tourne sur un seul paquet Baileys : `baileys-2026` (npm, `"^1.2.0"`).
`lib/baileys.js` le charge via `require("baileys-2026")` ; `@mdsockets/baileys`
et `@whiskeysockets/baileys` ont été retirés de `package.json` et du code.
`fetchLatestBaileysVersion` lit la version
embarquée dans le paquet au lieu d'appeler `raw.githubusercontent.com`.

### Bouton de copie

Les commandes qui renvoient une valeur courte et utile l'envoient avec un
bouton `cta_copy` : un appui copie la valeur, sans la sélectionner à la main.
Concerné : `.genpass`, `.calculate`, `.fancy`, `.myip`, `.iplookup`,
`.shorturl`, `.tourl`, `.currency`, `.dictionary`, `.translate`, `.idch`,
`.cekidch`, `.grouplink`, `.resetlink` et le code de `.pair`.

---

## Démarrage

```sh
npm install
npm start
```

Puis, sur l'URL du service :

1. Saisis le numéro WhatsApp **avec l'indicatif pays** (ex. `242…`).
2. Sur le téléphone : **Appareils connectés** → **Connecter un appareil** →
   **Lier avec un numéro de téléphone**.
3. Recopie le code à 8 chiffres affiché sur la page.

Le code est disponible en quelques secondes et s'écrit dans
`DATA_DIR/pairing/pairing.json`, que la page lit automatiquement.

---

## Le menu

Le menu est envoyé en **un seul message** : la photo du bot, l'en-tête, le texte
et deux boutons.

- **L'en-tête est toujours affiché** : nom du bot, version, mode, état et lien
  de la chaîne. Rien ne peut le faire disparaître.
- **Les commandes viennent de la chaîne officielle** : le dernier message texte
  publié devient le corps du menu. Un texte de secours s'affiche si la chaîne
  est vide ou injoignable.
- **📋 ALL MENU** affiche toutes les commandes, **🩸 BUG MENU** seulement la
  section dédiée.

---

## Le fichier des commandes

Toutes les commandes sont regroupées dans [`case.js`](case.js), chargé par
`index.js`. Ce fichier est publié **minifié et obfusqué** : c'est la version
que le bot exécute réellement, pas un extrait de démonstration.

La version lisible n'est pas publiée. Elle reste chez les développeurs, qui
régénèrent `case.js` à chaque mise à jour ; seul le fichier exécutable est
versionné ici.

Pour ajouter une commande, il faut donc passer par l'équipe. Le `switch`
unique et l'export `module.exports = async (rich, m, chatUpdate, store)`
restent la seule structure attendue.

---

## Sessions et sécurité

Aucune session n'est écrite dans le dépôt : une session contient les clés de
l'appareil, elle reste sur le disque du service de déploiement.

| Priorité | Emplacement | Cas |
|---|---|---|
| 1 | `$DATA_DIR` | dès que la variable est définie |
| 2 | `/var/data/dentsu` | disque persistant monté |
| 3 | `<projet>/.data` | repli local, ignoré par Git |

Au démarrage, les sessions sont purgées et le bot redemande un code : il repart
toujours propre, sur la version déployée. Pour conserver la session, définis
`PURGE_SESSION_ON_BOOT=0`.

---

## Variables d'environnement

| Variable | Rôle |
|---|---|
| `PORT` | port HTTP fourni par l'hébergeur |
| `DATA_DIR` | dossier des sessions (ex. `/var/data`) |
| `WHATSAPP_NUMBER` | numéro à jumeler automatiquement au démarrage |
| `PAIR_SECRET` | protège `/api/pair` et `/api/status` |
| `PURGE_SESSION_ON_BOOT` | `0` conserve la session (image Docker), `1` purge |
| `PAYLOAD_MAX_MB` | taille maximale d'un message envoyé (défaut `4`) |
| `PAYLOAD_HEADROOM` | part de la mémoire du conteneur utilisable (défaut `0.7`) |
| `CONTAINER_MEMORY_MB` | force la limite mémoire si cgroup n'est pas lisible |

---

## Déploiement

Le dépôt fournit un `Dockerfile` prêt à l'emploi (Node 20 + ffmpeg) :

```sh
npm ci --omit=dev
node server.js
```

### Hébergeur Node (Docker)

`Dockerfile` et la configuration d'hébergement sont prêts : aucune étape de
build à régler.

1. Déploie le dépôt depuis la branche `main`.
2. **Variables** : `OWNER_PASSWORD` (mot de passe de `/owner`, défaut `alvali`),
   `PAIR_SECRET` si tu veux protéger `/api/pair`, `MAX_CONNECTIONS` (défaut 80).
3. **Volume** : monte-le sur `/data`. L'image définit déjà `DATA_DIR=/data` et
   `PURGE_SESSION_ON_BOOT=0`, donc les sessions WhatsApp survivent aux
   redéploiements et le bot redémarre connecté.
4. **Networking** → génère un domaine pour obtenir l'adresse du service de
   jumelage. Cette adresse reste interne : seul
   <https://dentsu-mini-bot.pages.dev> est communiqué aux utilisateurs.

Healthcheck : `GET /healthz` (300 s de marge au premier démarrage).

### Pourquoi le bot semblait s'arrêter seul

Deux bugs corrigés dans `pair.js` :

1. Le nettoyage horaire supprimait toute session dont le dossier datait de plus
   de 24 h — y compris celle d'un bot **connecté** (`creds.json` est réécrit
   rarement). Au redémarrage suivant, plus de clés : le bot paraissait
   « arrêté tout seul ». Les sessions des numéros suivis ne sont plus jamais
   supprimées ; les orphelines partent après 7 jours.
2. La surveillance de la socket s'arrêtait **définitivement** dès la première
   coupure. Elle continue maintenant, relance la socket et n'abandonne qu'après
   5 essais, en laissant le numéro en reconnexion au prochain démarrage.

```sh
./scripts/check-railway.sh https://<adresse-du-service>
```

Le script vérifie `/healthz`, la page de jumelage et `/owner`, et sort en erreur
si l'un d'eux ne répond pas.

Pour re-jumeler à chaque déploiement, définis `PURGE_SESSION_ON_BOOT=1`.

## Garde-fou d'envoi

Un message trop lourd ne renvoie pas d'erreur : Node alloue, l'encodage proto
déplie tout, le relay ajoute le base64, et le noyau tue le processus (code 137,
aucun log). Les 80 jumelages tombent avec lui.

`lib/payload-guard.js` refuse avant d'en arriver là :

- mémoire déjà au-dessus du seuil de sécurité ;
- message estimé au-delà de `PAYLOAD_MAX_MB` ;
- un seul envoi lourd à la fois, pour que plusieurs appels ne s'additionnent pas.

Le refus est renvoyé sous la forme `{ ok: false, refused: true, error: "..." }` :
la commande répond la raison exacte, et le bot reste en ligne. L'état est visible
dans `GET /healthz` (champ `memory`).

Pour envoyer un message depuis une nouvelle commande, passer par le garde-fou :

```js
const payloadGuard = require("./lib/payload-guard");

const result = await payloadGuard.send(rich, target, () =>
  generateWAMessageFromContent(target, proto.Message.fromObject({ conversation: "..." }),
    { userJid: rich.user.id })
);
if (!result.ok) return reply(`Refusé : ${result.error}`);
```

---

## Structure du projet

```
case.js             toutes les commandes, un seul switch
lib/menu.js         en-tête fixe + commandes lues sur la chaîne
lib/menuButtons.js  photo + deux boutons
lib/paths.js        DATA_DIR, sessions, purge au démarrage
lib/baileys.js      chargement unique de Baileys
pair.js             socket, jumelage, autojoin, reconnexion
server.js           page de jumelage, /healthz, /api/*
public/pairing.html page de jumelage
```

---

## Communauté

| Lien | Description |
|---|---|
| [Chaîne WhatsApp](https://whatsapp.com/channel/0029Vb72a4n1t90ebFHPC233) | annonces, mises à jour, commandes du menu |
| [Groupe de support](https://chat.whatsapp.com/EdSZ4qo8tcw0vb5N5KG6G6) | entraide, questions, signalements |
| [WhatsApp direct](https://wa.me/242053323191) | contact développeur |

Chaîne technique suivie par le bot : `120363408953987969@newsletter`.

---

## Développeurs

<div align="center">

**NatsuTech's** · **Alva'sDev 🇨🇬**

*Dentsu Project*

</div>

---

## Licence

MIT — voir [LICENSE](LICENSE).

<div align="center">

`𖣘 Made with ❤️ By NatsuTech's`

</div>
