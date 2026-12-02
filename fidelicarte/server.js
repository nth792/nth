// ---------------------------------------------------------------------------
// server.js : le serveur LOCAL (sur ton PC). Lance-le avec :  node server.js
// Puis ouvre http://localhost:3000
//
// Il fait deux choses : il distribue les pages du dossier public/ et il passe
// les demandes /api/... à src/app.js. En ligne, c'est Netlify qui fait ce travail
// (voir netlify.toml et netlify/functions/api.js) : ce fichier ne sert qu'en local.
// Aucune bibliothèque à installer : tout vient de Node.
// ---------------------------------------------------------------------------
const http = require('http');
const fs = require('fs');
const path = require('path');
const { creerApp } = require('./src/app');

const app = creerApp();
const PUBLIC = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8' };

function lireCorps(req) {
  return new Promise((resolve, reject) => {
    let taille = 0; const morceaux = [];
    req.on('data', (m) => { taille += m.length; if (taille > 20000) { reject(Object.assign(new Error('trop gros'), { status: 413 })); req.destroy(); } else morceaux.push(m); });
    req.on('end', () => { const t = Buffer.concat(morceaux).toString('utf8'); if (!t) return resolve({}); try { resolve(JSON.parse(t)); } catch { resolve({}); } });
    req.on('error', reject);
  });
}

const serveur = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://local');
    if (url.pathname.startsWith('/api/')) {
      const corps = req.method === 'POST' ? await lireCorps(req) : {};
      const proto = req.headers['x-forwarded-proto'] || 'http';
      const rep = await app.traiter({ methode: req.method, chemin: url.pathname, corps, enTetes: req.headers, base: `${proto}://${req.headers.host}` });
      res.writeHead(rep.status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify(rep.json));
    }
    let chemin = decodeURIComponent(url.pathname);
    if (chemin === '/') chemin = '/index.html';
    if (!path.extname(chemin)) chemin += '.html'; // /rejoindre -> /rejoindre.html (comme sur Netlify)
    const fichier = path.join(PUBLIC, path.normalize(chemin));
    if (!fichier.startsWith(PUBLIC) || !fs.existsSync(fichier) || fs.statSync(fichier).isDirectory()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Page introuvable'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(fichier)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(fichier).pipe(res);
  } catch (e) {
    res.writeHead(e.status || 500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ erreur: 'Erreur du serveur local.', code: 'INTERNE' }));
  }
});

const PORT = parseInt(process.env.PORT, 10) || 3000;
serveur.listen(PORT, () => {
  const c = app.cfg;
  console.log('');
  console.log(`  FidéliCarte V1 — ${c.commerce.nom}`);
  console.log(`  Mode : ${c.modeReel ? 'RÉEL (vraies cartes Google Wallet)' : 'DÉMO (faux Google en local, code commerçant 1234)'}`);
  console.log(`  Ouvre : http://localhost:${PORT}`);
  console.log('');
});
