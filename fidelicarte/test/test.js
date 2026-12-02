// ---------------------------------------------------------------------------
// Tests automatiques : lance-les avec  node test/test.js
// Ils déroulent tout le parcours (rejoindre, tamponner, récompense, message)
// d'abord sur le faux Google, puis sur le VRAI code d'appel à Google, branché
// sur un imitateur de Google qui vérifie les signatures et les adresses.
// Ils ne remplacent pas un essai sur un vrai téléphone : ils prouvent que la
// logique et la forme des demandes sont cohérentes.
// ---------------------------------------------------------------------------
const assert = require('assert');
const crypto = require('crypto');
const { creerApp } = require('../src/app');
const { creerTransportDemo } = require('../src/mock');
const { creerTransportGoogle, BASE, URL_JETON, PORTEE } = require('../src/google');
const { verifierRS256, creerSession, verifierSession } = require('../src/jwt');
const { normaliserCode, ALPHABET } = require('../src/fidelite');

let passes = 0;
async function test(nom, fn) { try { await fn(); passes++; console.log('  ok  ' + nom); } catch (e) { console.error('  ÉCHEC  ' + nom + '\n        ' + (e.stack || e)); process.exitCode = 1; } }

const cfgDemo = () => ({ racine: __dirname, commerce: { nom: 'Test', nomProgramme: 'Carte', tamponsRequis: 3, recompense: '1 café', couleur: '#5b21b6', adresse: '', identifiantCarte: 'test_v1', logoUrl: '' }, modeReel: false, google: { issuerId: '', cle: null }, pinCommercant: '4321', secretSession: 's', urlPublique: '', notifierTampon: false });

(async () => {
  console.log('\nFidéliCarte — tests\n');

  // ---------- A. Parcours complet sur le faux Google ----------
  const app = creerApp({ cfg: cfgDemo(), transport: creerTransportDemo(__dirname, { persister: false }), sansPause: true });
  const appel = (methode, chemin, corps, jeton) => app.traiter({ methode, chemin, corps, enTetes: jeton ? { authorization: 'Bearer ' + jeton } : {}, base: 'http://localhost:3000' });
  let code, jeton;

  await test('config publique', async () => { const r = await appel('GET', '/api/config'); assert.equal(r.status, 200); assert.equal(r.json.modeDemo, true); assert.equal(r.json.commerce.tamponsRequis, 3); });
  await test('rejoindre refuse un prénom vide', async () => { const r = await appel('POST', '/api/rejoindre', { prenom: '   ' }); assert.equal(r.status, 400); });
  await test('rejoindre crée une carte à 0 tampon', async () => { const r = await appel('POST', '/api/rejoindre', { prenom: ' Léa <b> ' }); assert.equal(r.status, 200); code = r.json.code; assert.equal(code.length, 8); assert.ok([...code].every((ch) => ALPHABET.includes(ch))); assert.equal(r.json.tampons, 0); assert.equal(r.json.prenom, 'Léa b'); assert.equal(r.json.lienWallet, null); });
  await test('le client relit sa carte (code en minuscules accepté)', async () => { const r = await appel('POST', '/api/carte', { code: code.toLowerCase() }); assert.equal(r.status, 200); assert.equal(r.json.prenom, 'Léa b'); });
  await test('carte inconnue = 404, code mal formé = 400', async () => { assert.equal((await appel('POST', '/api/carte', { code: 'ABCDEFGH' })).status, 404); assert.equal((await appel('POST', '/api/carte', { code: 'abc' })).status, 400); assert.throws(() => normaliserCode('OOOO0000')); });
  await test('tamponner sans session = 401', async () => { assert.equal((await appel('POST', '/api/commercant/tampon', { code })).status, 401); assert.equal((await appel('POST', '/api/commercant/tampon', { code }, 'commercant.9999999999.faux')).status, 401); });
  await test('mauvais PIN = 401, bon PIN = jeton', async () => { assert.equal((await appel('POST', '/api/commercant/connexion', { pin: '0000' })).status, 401); const r = await appel('POST', '/api/commercant/connexion', { pin: '4321' }); assert.equal(r.status, 200); jeton = r.json.jeton; assert.ok(verifierSession(jeton, 's')); });
  await test('session expirée refusée', async () => { assert.equal(verifierSession(creerSession('s', -10), 's'), false); assert.equal(verifierSession(creerSession('autre'), 's'), false); });
  await test('3 tampons : 1, 2, puis carte pleine + message automatique', async () => {
    let r = await appel('POST', '/api/commercant/tampon', { code }, jeton); assert.equal(r.json.tampons, 1); assert.equal(r.json.pleine, false);
    r = await appel('POST', '/api/commercant/tampon', { code }, jeton); assert.equal(r.json.tampons, 2);
    r = await appel('POST', '/api/commercant/tampon', { code }, jeton); assert.equal(r.json.tampons, 3); assert.equal(r.json.pleine, true);
    const c = await appel('POST', '/api/carte', { code }); assert.equal(c.json.messages[0].titre, 'Carte complète');
  });
  await test('carte pleine : un 4e tampon est refusé (409)', async () => { const r = await appel('POST', '/api/commercant/tampon', { code }, jeton); assert.equal(r.status, 409); assert.equal(r.json.code, 'CARTE_PLEINE'); });
  await test('récompense remise : retour à 0, 1 cadeau compté', async () => { const r = await appel('POST', '/api/commercant/recompense', { code }, jeton); assert.equal(r.json.tampons, 0); assert.equal(r.json.cadeaux, 1); assert.equal((await appel('POST', '/api/commercant/recompense', { code }, jeton)).status, 409); });
  await test('message à tous les clients + limite de 3 notifications par 24 h', async () => {
    await appel('POST', '/api/rejoindre', { prenom: 'Tom' });
    let r = await appel('POST', '/api/commercant/message', { titre: 'Ce midi', texte: 'Menu du jour à 9 €' }, jeton);
    assert.equal(r.status, 200); assert.equal(r.json.total, 2); assert.equal(r.json.notifies, 2); assert.equal(r.json.echecs, 0);
    await appel('POST', '/api/commercant/message', { titre: 'B', texte: 'Deuxième' }, jeton);
    r = await appel('POST', '/api/commercant/message', { titre: 'C', texte: 'Troisième' }, jeton);
    // Léa a déjà reçu « Carte complète » + 2 messages : le 3e message passe sans notification pour elle.
    assert.equal(r.json.notifies, 1); assert.equal(r.json.sansNotification, 1); assert.equal(r.json.echecs, 0);
    assert.equal((await appel('POST', '/api/commercant/message', { texte: 'x' }, jeton)).status, 400);
  });
  await test('au-delà de 10 messages, les anciens sont vidés et l’envoi passe', async () => { for (let i = 0; i < 9; i++) { const r = await appel('POST', '/api/commercant/message', { titre: 'n' + i, texte: 'message ' + i }, jeton); assert.equal(r.json.echecs, 0, 'envoi ' + i); } });
  await test('compteur de clients', async () => { const r = await appel('GET', '/api/commercant/clients', undefined, jeton); assert.equal(r.json.cartes, 2); });
  await test('adresse inconnue = 404', async () => { assert.equal((await appel('GET', '/api/nimporte')).status, 404); });

  // ---------- B. Le vrai code Google, face à un imitateur de Google ----------
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
  const email = 'robot@projet.iam.gserviceaccount.com';
  const faux = creerTransportDemo(__dirname, { persister: false });
  const journal = []; let jetonsDemandes = 0;
  const fetchOriginal = global.fetch;
  global.fetch = async (url, opt = {}) => {
    if (url === URL_JETON) {
      jetonsDemandes++;
      const p = new URLSearchParams(opt.body); assert.equal(p.get('grant_type'), 'urn:ietf:params:oauth:grant-type:jwt-bearer');
      const claims = verifierRS256(p.get('assertion'), publicKey); assert.ok(claims, 'signature du compte de service invalide');
      assert.equal(claims.iss, email); assert.equal(claims.scope, PORTEE); assert.equal(claims.aud, URL_JETON); assert.ok(claims.exp - claims.iat <= 3600);
      return new Response(JSON.stringify({ access_token: 'jeton-test', expires_in: 3600 }), { status: 200 });
    }
    assert.ok(url.startsWith(BASE), 'adresse inattendue : ' + url); assert.equal(opt.headers.Authorization, 'Bearer jeton-test');
    const chemin = url.slice(BASE.length); journal.push(`${opt.method} ${chemin.split('?')[0]}`);
    const r = await faux.requete(opt.method, chemin, opt.body ? JSON.parse(opt.body) : undefined);
    return new Response(JSON.stringify(r.data), { status: r.status });
  };
  const cfgReel = { ...cfgDemo(), modeReel: true, google: { issuerId: '3388000000012345678', cle: { clientEmail: email, privateKey } }, notifierTampon: true };
  const reel = creerApp({ cfg: cfgReel, transport: creerTransportGoogle(cfgReel.google.cle), sansPause: true });
  const appelR = (methode, chemin, corps, j) => reel.traiter({ methode, chemin, corps, enTetes: j ? { authorization: 'Bearer ' + j } : {}, base: 'https://fidelicarte.example' });

  await test('mode réel : la carte est créée chez Google et le lien Wallet est bien signé', async () => {
    const r = await appelR('POST', '/api/rejoindre', { prenom: 'Khalid' }); assert.equal(r.status, 200, JSON.stringify(r.json));
    assert.deepEqual(journal, ['GET /loyaltyClass/3388000000012345678.test_v1', 'POST /loyaltyClass', 'POST /loyaltyObject']);
    assert.ok(r.json.lienWallet.startsWith('https://pay.google.com/gp/v/save/'));
    const claims = verifierRS256(r.json.lienWallet.split('/save/')[1], publicKey); assert.ok(claims, 'signature du lien invalide');
    assert.equal(claims.iss, email); assert.equal(claims.aud, 'google'); assert.equal(claims.typ, 'savetowallet'); assert.deepEqual(claims.origins, ['fidelicarte.example']);
    assert.deepEqual(claims.payload.loyaltyObjects, [{ id: `3388000000012345678.test_v1_${r.json.code}`, classId: '3388000000012345678.test_v1' }]);
    code = r.json.code;
  });
  await test('mode réel : forme du modèle et de la carte envoyés à Google', async () => {
    const b = faux._base(); const cl = b.classes['3388000000012345678.test_v1']; const o = b.objets[`3388000000012345678.test_v1_${code}`];
    assert.equal(cl.issuerName, 'Test'); assert.equal(cl.reviewStatus, 'UNDER_REVIEW'); assert.equal(cl.programLogo.sourceUri.uri, 'https://fidelicarte.example/logo.png'); assert.equal(cl.hexBackgroundColor, '#5b21b6');
    assert.equal(o.state, 'ACTIVE'); assert.equal(o.accountName, 'Khalid'); assert.deepEqual(o.barcode, { type: 'QR_CODE', value: code, alternateText: code }); assert.equal(o.loyaltyPoints.balance.string, '0/3');
  });
  await test('mode réel : PIN obligatoire, tampon = GET puis PATCH, un seul jeton Google demandé', async () => {
    const j = (await appelR('POST', '/api/commercant/connexion', { pin: '4321' })).json.jeton; journal.length = 0;
    const r = await appelR('POST', '/api/commercant/tampon', { code }, j); assert.equal(r.json.tampons, 1);
    assert.deepEqual(journal, [`GET /loyaltyObject/3388000000012345678.test_v1_${code}`, `PATCH /loyaltyObject/3388000000012345678.test_v1_${code}`]);
    assert.equal(jetonsDemandes, 1);
    assert.equal(faux._base().objets[`3388000000012345678.test_v1_${code}`].notifyPreference, undefined);
  });
  await test('mode réel sans PIN configuré : connexion refusée (503)', async () => { const sansPin = creerApp({ cfg: { ...cfgReel, pinCommercant: '' }, transport: creerTransportGoogle(cfgReel.google.cle), sansPause: true }); assert.equal((await sansPin.traiter({ methode: 'POST', chemin: '/api/commercant/connexion', corps: { pin: '1234' }, enTetes: {}, base: '' })).status, 503); });
  await test('une panne Google remonte en erreur lisible (502)', async () => { const casse = creerApp({ cfg: cfgReel, transport: { requete: async () => ({ status: 403, data: { error: { message: 'Permission denied' } } }) }, sansPause: true }); const r = await casse.traiter({ methode: 'POST', chemin: '/api/rejoindre', corps: { prenom: 'A' }, enTetes: {}, base: '' }); assert.equal(r.status, 502); assert.ok(r.json.erreur.includes('Permission denied')); });
  global.fetch = fetchOriginal;

  console.log(`\n${passes} tests réussis${process.exitCode ? ' — DES TESTS ONT ÉCHOUÉ' : ''}\n`);
})();
