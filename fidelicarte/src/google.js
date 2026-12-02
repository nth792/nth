// ---------------------------------------------------------------------------
// google.js : le « transport » vers la vraie API Google Wallet.
//
// POURQUOI un transport séparé : tout le reste du code dit seulement
// « GET cet objet », « PATCH cet objet ». Ici on s'occupe de l'identification
// auprès de Google. En mode démo, mock.js remplace ce fichier par un faux Google
// en mémoire : le reste du code ne voit pas la différence.
//
// Identification (OAuth « compte de service ») en deux temps :
//   1. on signe un petit JWT avec la clé privée du robot ;
//   2. on l'échange chez Google contre un jeton d'accès valable 1 heure.
// ---------------------------------------------------------------------------
const { signerRS256 } = require('./jwt');

const BASE = 'https://walletobjects.googleapis.com/walletobjects/v1';
const URL_JETON = 'https://oauth2.googleapis.com/token';
const PORTEE = 'https://www.googleapis.com/auth/wallet_object.issuer';

function creerTransportGoogle({ clientEmail, privateKey }) {
  let cache = { jeton: null, expire: 0 };

  async function jetonAcces() {
    const maintenant = Math.floor(Date.now() / 1000);
    if (cache.jeton && cache.expire - 60 > maintenant) return cache.jeton;
    const assertion = signerRS256({ iss: clientEmail, scope: PORTEE, aud: URL_JETON, iat: maintenant, exp: maintenant + 3600 }, privateKey);
    const rep = await fetch(URL_JETON, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }).toString(),
    });
    const j = await rep.json().catch(() => ({}));
    if (!rep.ok || !j.access_token) {
      const e = new Error(`Google a refusé l'identification du compte de service (${rep.status}) : ${j.error_description || j.error || 'réponse inattendue'}`);
      e.status = 502; throw e;
    }
    cache = { jeton: j.access_token, expire: maintenant + (j.expires_in || 3600) };
    return cache.jeton;
  }

  // Renvoie { status, data }. Ne lève pas d'erreur sur 404/409 : l'appelant décide.
  async function requete(methode, chemin, corps) {
    const jeton = await jetonAcces();
    const rep = await fetch(BASE + chemin, {
      method: methode,
      headers: { Authorization: `Bearer ${jeton}`, 'Content-Type': 'application/json' },
      body: corps === undefined ? undefined : JSON.stringify(corps),
    });
    const texte = await rep.text();
    let data = null;
    try { data = texte ? JSON.parse(texte) : null; } catch { data = { brut: texte }; }
    return { status: rep.status, data };
  }

  return { requete, reel: true };
}

module.exports = { creerTransportGoogle, BASE, URL_JETON, PORTEE };
