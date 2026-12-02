// ---------------------------------------------------------------------------
// jwt.js : signatures. Aucune bibliothèque externe, seulement « crypto » de Node.
//
// POURQUOI un JWT : Google ne fait confiance à un lien « Ajouter à Google Wallet »
// que s'il est SIGNÉ avec la clé privée de ton compte de service. Un JWT, c'est
// trois morceaux séparés par des points : en-tête . contenu . signature.
// N'importe qui peut lire le contenu, mais personne ne peut le modifier sans
// casser la signature. C'est ce qui empêche un client de se fabriquer une carte
// avec 9 tampons d'avance.
// ---------------------------------------------------------------------------
const crypto = require('crypto');

const b64url = (buf) => Buffer.from(buf).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
const b64urlDecode = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');

// Signature RS256 (clé privée RSA du compte de service) : utilisée pour Google.
function signerRS256(contenu, clePriveePem) {
  const enTete = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const corps = b64url(JSON.stringify(contenu));
  const signature = crypto.createSign('RSA-SHA256').update(`${enTete}.${corps}`).sign(clePriveePem);
  return `${enTete}.${corps}.${b64url(signature)}`;
}

// Vérification RS256 (sert aux tests : on vérifie ce qu'on a signé).
function verifierRS256(jeton, clePubliquePem) {
  const [h, c, s] = jeton.split('.');
  const ok = crypto.createVerify('RSA-SHA256').update(`${h}.${c}`).verify(clePubliquePem, b64urlDecode(s));
  return ok ? JSON.parse(b64urlDecode(c).toString('utf8')) : null;
}

// Jeton de session du commerçant : signature HMAC (un secret partagé avec nous-mêmes).
// POURQUOI : après avoir tapé le PIN, le téléphone du commerçant reçoit ce jeton et
// le renvoie à chaque action. Le serveur n'a rien à mémoriser : il vérifie la signature.
function creerSession(secret, dureeSecondes = 12 * 3600) {
  const exp = Math.floor(Date.now() / 1000) + dureeSecondes;
  const charge = `commercant.${exp}`;
  const sig = b64url(crypto.createHmac('sha256', secret).update(charge).digest());
  return `${charge}.${sig}`;
}
function verifierSession(jeton, secret) {
  if (typeof jeton !== 'string') return false;
  const p = jeton.split('.');
  if (p.length !== 3 || p[0] !== 'commercant') return false;
  const attendu = b64url(crypto.createHmac('sha256', secret).update(`${p[0]}.${p[1]}`).digest());
  const a = Buffer.from(attendu), b = Buffer.from(p[2]);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  return parseInt(p[1], 10) > Math.floor(Date.now() / 1000);
}

// Comparaison à temps constant (pour le PIN) : évite de deviner le code au chronomètre.
function egalSur(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

module.exports = { signerRS256, verifierRS256, creerSession, verifierSession, egalSur, b64url, b64urlDecode };
