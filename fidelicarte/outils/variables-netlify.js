// Affiche les variables à copier dans Netlify (Site configuration > Environment variables).
// Lance :  node outils/variables-netlify.js
// ATTENTION : ce qui s'affiche contient ta clé secrète. Ne le colle nulle part ailleurs que dans Netlify.
const { lireConfig } = require('../src/config');
const cfg = lireConfig();
if (!cfg.google.cle || !cfg.google.issuerId) { console.log('\nComplète d’abord .env (émetteur + clé Google).\n'); process.exit(1); }
const lignes = {
  GOOGLE_ISSUER_ID: cfg.google.issuerId,
  GOOGLE_CLIENT_EMAIL: cfg.google.cle.clientEmail,
  GOOGLE_PRIVATE_KEY: cfg.google.cle.privateKey.replace(/\r?\n/g, '\\n'),
  MERCHANT_PIN: cfg.pinCommercant || '(à choisir : 6 chiffres)',
  PUBLIC_URL: cfg.urlPublique || '(l’adresse https de ton site Netlify, sans / à la fin)',
};
console.log('\nÀ créer dans Netlify, une variable par ligne (nom, puis valeur) :\n');
for (const [k, v] of Object.entries(lignes)) console.log(`${k}\n${v}\n`);
