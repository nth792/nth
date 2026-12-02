// ---------------------------------------------------------------------------
// config.js : rassemble tous les réglages au même endroit.
//
// POURQUOI : le code ne doit jamais contenir de secret (clé Google, code PIN).
// Les secrets vivent dans des « variables d'environnement » : en local dans le
// fichier .env (jamais mis en ligne), sur Netlify dans Site settings > Environment.
// Le reste (nom du commerce, nombre de tampons) vit dans commerce.json.
// ---------------------------------------------------------------------------
const fs = require('fs');
const path = require('path');

const RACINE = path.join(__dirname, '..');

// Lit le fichier .env s'il existe (en local uniquement). Format : CLE=valeur
function chargerEnv() {
  const f = path.join(RACINE, '.env');
  if (!fs.existsSync(f)) return;
  for (const ligne of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = ligne.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || ligne.trim().startsWith('#')) continue;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
}
chargerEnv();

// commerce.json est chargé par require() pour qu'il soit embarqué automatiquement
// dans la fonction Netlify (un simple readFileSync ne le serait pas).
const commerce = require('../commerce.json');

// La clé du « robot » Google (compte de service). Deux façons de la fournir :
//  - en local : GOOGLE_SERVICE_ACCOUNT_FILE=cle-google.json (le fichier téléchargé chez Google)
//  - en ligne : GOOGLE_CLIENT_EMAIL + GOOGLE_PRIVATE_KEY (copiés depuis ce fichier)
function chargerCleGoogle() {
  const fichier = process.env.GOOGLE_SERVICE_ACCOUNT_FILE;
  if (fichier) {
    const p = path.isAbsolute(fichier) ? fichier : path.join(RACINE, fichier);
    if (fs.existsSync(p)) {
      const j = JSON.parse(fs.readFileSync(p, 'utf8'));
      return { clientEmail: j.client_email, privateKey: j.private_key };
    }
  }
  if (process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
    // Sur Netlify les retours à la ligne de la clé sont écrits « \n » : on les rétablit.
    return { clientEmail: process.env.GOOGLE_CLIENT_EMAIL, privateKey: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n') };
  }
  return null;
}

function lireConfig() {
  const cle = chargerCleGoogle();
  const issuerId = (process.env.GOOGLE_ISSUER_ID || '').trim();
  // Mode réel seulement si TOUT est là. Sinon : mode démo local (faux Google en mémoire).
  const modeReel = Boolean(cle && issuerId) && process.env.FORCER_DEMO !== '1';
  return {
    racine: RACINE,
    commerce: {
      nom: commerce.nom,
      nomProgramme: commerce.nomProgramme || 'Carte de fidélité',
      tamponsRequis: Math.max(2, Math.min(20, parseInt(commerce.tamponsRequis, 10) || 10)),
      recompense: commerce.recompense || 'Une récompense',
      couleur: commerce.couleur || '#5b21b6',
      adresse: commerce.adresse || '',
      identifiantCarte: (commerce.identifiantCarte || 'fidelicarte_v1').replace(/[^A-Za-z0-9_.-]/g, '_'),
      logoUrl: commerce.logoUrl || '',
    },
    modeReel,
    google: { issuerId, cle },
    pinCommercant: (process.env.MERCHANT_PIN || '').trim(),
    secretSession: process.env.SESSION_SECRET || '',
    urlPublique: (process.env.PUBLIC_URL || '').replace(/\/+$/, ''),
    notifierTampon: process.env.NOTIFIER_TAMPON === '1',
  };
}

module.exports = { lireConfig };
