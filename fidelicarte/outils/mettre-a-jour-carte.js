// Applique commerce.json (nom, couleur, récompense, logo) au modèle de carte chez Google.
// À lancer après chaque changement de commerce.json :  node outils/mettre-a-jour-carte.js
const { creerApp } = require('../src/app');

(async () => {
  const app = creerApp();
  if (!app.cfg.modeReel) { console.log('\nMode démo : rien à envoyer à Google. Relance simplement  node server.js\n'); return; }
  const base = app.cfg.urlPublique;
  if (!base && !app.cfg.commerce.logoUrl) { console.log('\nPUBLIC_URL est vide dans .env : Google a besoin d’une adresse en ligne pour le logo.\n'); process.exit(1); }
  try { const r = await app.fidelite.mettreAJourClasse(base); console.log(`\nModèle de carte ${r.cree ? 'créé' : 'mis à jour'} : ${r.idClasse}\nLes cartes déjà distribuées se mettent à jour toutes seules.\n`); }
  catch (e) { console.log(`\nÉchec : ${e.message}\n`); process.exit(1); }
})();
