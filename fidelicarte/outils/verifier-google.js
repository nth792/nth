// Vérifie que le branchement Google fonctionne AVANT d'essayer sur un téléphone.
// Lance :  node outils/verifier-google.js
const { lireConfig } = require('../src/config');
const { creerTransportGoogle } = require('../src/google');
const { creerFidelite } = require('../src/fidelite');

(async () => {
  const cfg = lireConfig();
  console.log('\nVérification du branchement Google Wallet\n');
  if (!cfg.google.issuerId) { console.log('  ✗ GOOGLE_ISSUER_ID est vide dans .env'); }
  if (!cfg.google.cle) { console.log('  ✗ Clé du compte de service introuvable (fichier cle-google.json absent, ou GOOGLE_CLIENT_EMAIL / GOOGLE_PRIVATE_KEY vides)'); }
  if (!cfg.modeReel) { console.log('\n  → L’application est en MODE DÉMO. Complète .env puis relance.\n'); process.exit(1); }
  console.log(`  ✓ Émetteur : ${cfg.google.issuerId}`);
  console.log(`  ✓ Compte de service : ${cfg.google.cle.clientEmail}`);
  const t = creerTransportGoogle(cfg.google.cle);
  const f = creerFidelite(cfg, t);
  let rep;
  try { rep = await t.requete('GET', `/loyaltyClass/${encodeURIComponent(f.idClasse)}`); }
  catch (e) { console.log(`  ✗ Identification refusée : ${e.message}\n    Cause fréquente : le fichier de clé est abîmé, ou l’horloge du PC est fausse.\n`); process.exit(1); }
  if (rep.status === 200) console.log(`  ✓ Google répond. Le modèle de carte existe déjà (${f.idClasse}), statut : ${rep.data.reviewStatus || 'inconnu'}.`);
  else if (rep.status === 404) console.log('  ✓ Google répond. Le modèle de carte n’existe pas encore : il sera créé à la première inscription.');
  else if (rep.status === 403) { console.log(`  ✗ Google refuse l’accès (403) : ${(rep.data && rep.data.error && rep.data.error.message) || ''}\n    Causes fréquentes :\n     - le compte de service n’a pas été ajouté comme utilisateur dans la console Google Pay & Wallet ;\n     - l’API Google Wallet n’est pas activée dans le projet Google Cloud ;\n     - le numéro d’émetteur ne correspond pas à ce compte.\n`); process.exit(1); }
  else { console.log(`  ✗ Réponse inattendue (${rep.status}) : ${JSON.stringify(rep.data).slice(0, 300)}\n`); process.exit(1); }
  if (!cfg.pinCommercant) console.log('  ! MERCHANT_PIN est vide : le commerçant ne pourra pas se connecter.');
  if (!cfg.urlPublique && !cfg.commerce.logoUrl) console.log('  ! PUBLIC_URL est vide : Google ne pourra pas charger le logo depuis ton PC. Mets le site en ligne d’abord (guide, étape 3).');
  console.log('\n  Tout est prêt côté Google.\n');
})();
