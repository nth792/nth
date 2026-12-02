// ---------------------------------------------------------------------------
// La version EN LIGNE du serveur. Netlify appelle cette fonction pour chaque
// demande /api/... (la redirection est écrite dans netlify.toml).
// POURQUOI une « fonction » : Netlify sait héberger des pages gratuitement, et
// peut aussi exécuter un petit bout de code à la demande. Pas de serveur à louer
// ni à surveiller : le code ne tourne que quand quelqu'un scanne.
// ---------------------------------------------------------------------------
const { creerApp } = require('../../src/app');

let app; // créé une fois, réutilisé tant que Netlify garde la fonction « au chaud »

exports.handler = async (event) => {
  app = app || creerApp();
  // Selon la redirection, le chemin arrive en /api/... ou en /.netlify/functions/api/...
  let chemin = event.path || '';
  const i = chemin.indexOf('/api/');
  chemin = i >= 0 && !chemin.startsWith('/.netlify/') ? chemin.slice(i) : chemin.replace(/^\/\.netlify\/functions\/api/, '/api');
  let corps = {};
  if (event.body) { try { corps = JSON.parse(event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body); } catch { corps = {}; } }
  const enTetes = event.headers || {};
  const hote = enTetes['x-forwarded-host'] || enTetes.host || '';
  const rep = await app.traiter({ methode: event.httpMethod, chemin, corps, enTetes, base: hote ? `https://${hote}` : '' });
  return { statusCode: rep.status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, body: JSON.stringify(rep.json) };
};
