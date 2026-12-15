/*
 * Reconnaissance des admins de groupe, quel que soit le format du JID.
 *
 * Problème constaté en vrai : un admin du groupe reçoit « You must be a group
 * admin » (par exemple sur `.approveall`).
 *
 * Cause : depuis le passage de WhatsApp à l'adressage LID, le même compte
 * circule sous DEUX formes :
 *   - le numéro de téléphone : 242057687272@s.whatsapp.net
 *   - le LID (identifiant interne) : 123456789012345@lid
 *
 * `@mdsockets/baileys` convertit le participant des messages en numéro de
 * téléphone (`messages-recv.js` remplace `@lid` par `participant_pn`) avant
 * de livrer le message au bot. Or `extractGroupMetadata()` renvoie pour
 * chaque participant `{ id: <LID>, jid: <numéro>, admin }` en groupe LID, et
 * `getGroupAdmins()` ne prenait que `id`. Comparer `m.sender` (numéro) à une
 * liste de LID échouait donc toujours : aucun admin n'était reconnu.
 *
 * Ici on ne compare plus une seule chaîne : chaque JID est réduit à une
 * identité stable (« pn:242… » ou « lid:123… »), et les participants exposent
 * toutes leurs formes (id, jid, phoneNumber, lid). Un compte est admin si
 * l'une de ses identités figure dans celles des admins d'après la fiche.
 */

// Retire l'appareil (`242…:12@s.whatsapp.net` -> `242…@s.whatsapp.net`) et
// met en minuscules. Accepte aussi un numéro nu.
function normalizeJid(value) {
  if (value === undefined || value === null) return '';
  let jid = String(value).trim().toLowerCase();
  if (!jid) return '';
  if (jid.startsWith('+')) jid = jid.slice(1);
  jid = jid.replace(/:\d+@/, '@');
  return jid;
}

// Identité(s) stable(s) d'un JID. En général une seule :
//   PN  -> `pn:<chiffres>`    (@s.whatsapp.net, @c.us, @hosted, nombre nu)
//   LID -> `lid:<chiffres>`   (@lid, @hosted.lid)
//   autre (groupe…) -> `<serveur>:<user>`
function identityKeys(value) {
  const jid = normalizeJid(value);
  if (!jid) return [];
  const at = jid.indexOf('@');
  const user = (at === -1 ? jid : jid.slice(0, at)).replace(/[^0-9]/g, '');
  const server = at === -1 ? '' : jid.slice(at + 1);
  if (!user) return [];
  if (!server || server === 's.whatsapp.net' || server === 'c.us' || server === 'hosted') {
    return [`pn:${user}`];
  }
  if (server === 'lid' || server === 'hosted.lid') {
    return [`lid:${user}`];
  }
  return [`${server}:${user}`];
}

// Toutes les identités portées par un participant de groupe : selon la
// librairie, le numéro est dans `jid`, `phoneNumber`, `phone_number`… et le
// LID dans `id`, `lid`…
function participantKeys(participant) {
  if (!participant) return [];
  const champs = [
    participant.id,
    participant.jid,
    participant.phoneNumber,
    participant.phone_number,
    participant.lid,
    participant.participant,
    participant.userJid,
  ];
  const keys = [];
  for (const champ of champs) keys.push(...identityKeys(champ));
  return [...new Set(keys)];
}

function estAdmin(participant) {
  const admin = participant?.admin;
  if (admin === true) return true;
  if (typeof admin === 'string') return admin.toLowerCase() === 'admin' || admin.toLowerCase() === 'superadmin';
  return false;
}

// Ensemble des identités (PN et LID) de tous les admins de la fiche.
function adminIdentities(participants) {
  const set = new Set();
  if (!Array.isArray(participants)) return set;
  for (const participant of participants) {
    if (!estAdmin(participant)) continue;
    for (const key of participantKeys(participant)) set.add(key);
  }
  return set;
}

// Vrai si l'une des formes de JID fournies correspond à une identité de
// l'ensemble (typiquement `adminIdentities(participants)`).
function hasAnyIdentity(jids, identities) {
  if (!identities || typeof identities.has !== 'function') return false;
  const liste = Array.isArray(jids) ? jids : [jids];
  for (const jid of liste) {
    for (const key of identityKeys(jid)) {
      if (identities.has(key)) return true;
    }
  }
  return false;
}

// Numéro de téléphone (chiffres) parmi une liste de JID candidats. Sert à
// reconnaître le propriétaire / premium quand l'expéditeur arrive tantôt en
// LID, tantôt en numéro. Renvoie '' si aucun candidat n'est un numéro.
function pnDigits(jids) {
  const liste = Array.isArray(jids) ? jids : [jids];
  for (const jid of liste) {
    for (const key of identityKeys(jid)) {
      if (key.startsWith('pn:')) return key.slice(3);
    }
  }
  return '';
}

module.exports = {
  normalizeJid,
  identityKeys,
  participantKeys,
  adminIdentities,
  hasAnyIdentity,
  pnDigits,
};
