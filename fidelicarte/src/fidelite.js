// ---------------------------------------------------------------------------
// fidelite.js : les règles du métier. C'est le cœur de FidéliCarte.
//
// Vocabulaire Google Wallet (à connaître, tu le verras partout) :
//   - la CLASSE  = le modèle de carte du commerce (logo, couleur, récompense) ;
//   - l'OBJET    = la carte d'UN client, fabriquée à partir de la classe.
//
// CHOIX IMPORTANT DE LA V1 : il n'y a PAS de base de données.
// Le nombre de tampons est écrit directement dans la carte, chez Google.
// POURQUOI : une seule source de vérité (ce que le client voit dans son téléphone
// EST la donnée), rien à sauvegarder, rien à héberger en plus, 0 € de coût.
// La limite : pas de statistiques ni d'historique. C'est voulu pour la V1.
// ---------------------------------------------------------------------------
const crypto = require('crypto');
const { signerRS256 } = require('./jwt');

class ErreurApp extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

// Alphabet sans caractères ambigus (pas de 0/O, 1/I/L) : le code se dicte et se tape sans erreur.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LONGUEUR_CODE = 8;
function nouveauCode() { let s = ''; for (let i = 0; i < LONGUEUR_CODE; i++) s += ALPHABET[crypto.randomInt(ALPHABET.length)]; return s; }
function normaliserCode(brut) {
  const s = String(brut || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (s.length !== LONGUEUR_CODE || [...s].some((ch) => !ALPHABET.includes(ch))) throw new ErreurApp(400, 'CODE_INVALIDE', 'Ce code de carte n’est pas valide.');
  return s;
}
function nettoyerTexte(brut, max) { return String(brut || '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }

function creerFidelite(cfg, transport) {
  const c = cfg.commerce;
  const N = c.tamponsRequis;
  const emetteur = cfg.modeReel ? cfg.google.issuerId : 'DEMO';
  const idClasse = `${emetteur}.${c.identifiantCarte}`;
  const idObjet = (code) => `${idClasse}_${code}`;
  let classePrete = false;

  const pastilles = (t) => '●'.repeat(Math.min(t, N)) + '○'.repeat(Math.max(0, N - t));
  const urlLogo = (base) => c.logoUrl || `${base}/logo.png`;

  function corpsClasse(base) {
    return {
      id: idClasse,
      issuerName: c.nom,
      programName: c.nomProgramme,
      programLogo: { sourceUri: { uri: urlLogo(base) }, contentDescription: { defaultValue: { language: 'fr-FR', value: `Logo ${c.nom}` } } },
      hexBackgroundColor: c.couleur,
      countryCode: 'FR',
      reviewStatus: 'UNDER_REVIEW',
      // Une carte = un client : le lien d'ajout ne peut pas être partagé à dix copains.
      multipleDevicesAndHoldersAllowedStatus: 'ONE_USER_ALL_DEVICES',
      textModulesData: [{ id: 'recompense', header: 'Votre récompense', body: `${N} tampons = ${c.recompense}` }],
    };
  }
  function champsEtat(tampons, cadeaux) {
    return {
      loyaltyPoints: { label: 'Tampons', balance: { string: `${tampons}/${N}` } },
      secondaryLoyaltyPoints: { label: 'Cadeaux', balance: { int: cadeaux } },
      textModulesData: [{ id: 'progression', header: 'Progression', body: pastilles(tampons) }],
    };
  }
  function corpsObjet(code, prenom) {
    return { id: idObjet(code), classId: idClasse, state: 'ACTIVE', accountId: code, accountName: prenom, barcode: { type: 'QR_CODE', value: code, alternateText: code }, ...champsEtat(0, 0) };
  }
  // Transforme la carte brute de Google en quelque chose de simple pour nos pages.
  function vue(o) {
    const solde = (o.loyaltyPoints && o.loyaltyPoints.balance) || {};
    const tampons = solde.string !== undefined ? parseInt(solde.string, 10) || 0 : solde.int || 0;
    const cadeaux = (o.secondaryLoyaltyPoints && o.secondaryLoyaltyPoints.balance && o.secondaryLoyaltyPoints.balance.int) || 0;
    const messages = (o.messages || []).slice(-3).reverse().map((m) => ({ titre: m.header || '', texte: m.body || '' }));
    return { code: o.accountId, prenom: o.accountName || '', tampons, requis: N, cadeaux, pleine: tampons >= N, messages };
  }
  function erreurGoogle(rep, quoi) {
    const detail = (rep.data && rep.data.error && rep.data.error.message) || `code ${rep.status}`;
    return new ErreurApp(502, 'GOOGLE', `Google Wallet a refusé « ${quoi} » : ${detail}`);
  }

  // Crée le modèle de carte chez Google s'il n'existe pas encore (une seule fois).
  async function assurerClasse(base) {
    if (classePrete) return;
    const lu = await transport.requete('GET', `/loyaltyClass/${encodeURIComponent(idClasse)}`);
    if (lu.status === 404) {
      const cree = await transport.requete('POST', '/loyaltyClass', corpsClasse(base));
      if (cree.status !== 200 && cree.status !== 409) throw erreurGoogle(cree, 'créer le modèle de carte');
    } else if (lu.status !== 200) throw erreurGoogle(lu, 'lire le modèle de carte');
    classePrete = true;
  }
  // Applique commerce.json au modèle existant (après un changement de nom, couleur, récompense).
  async function mettreAJourClasse(base) {
    const corps = corpsClasse(base);
    const lu = await transport.requete('GET', `/loyaltyClass/${encodeURIComponent(idClasse)}`);
    const rep = lu.status === 404 ? await transport.requete('POST', '/loyaltyClass', corps) : await transport.requete('PATCH', `/loyaltyClass/${encodeURIComponent(idClasse)}`, corps);
    if (rep.status !== 200) throw erreurGoogle(rep, 'mettre à jour le modèle de carte');
    classePrete = true;
    return { idClasse, cree: lu.status === 404 };
  }

  // Le lien « Ajouter à Google Wallet » : un JWT signé qui désigne la carte du client.
  function lienWallet(code, base) {
    if (!cfg.modeReel) return null;
    let hote = ''; try { hote = new URL(base).host; } catch { /* base absente */ }
    const jeton = signerRS256({
      iss: cfg.google.cle.clientEmail, aud: 'google', typ: 'savetowallet', iat: Math.floor(Date.now() / 1000),
      origins: hote ? [hote] : [],
      payload: { loyaltyObjects: [{ id: idObjet(code), classId: idClasse }] },
    }, cfg.google.cle.privateKey);
    return `https://pay.google.com/gp/v/save/${jeton}`;
  }

  async function lireObjet(code) {
    const rep = await transport.requete('GET', `/loyaltyObject/${encodeURIComponent(idObjet(code))}`);
    if (rep.status === 404) throw new ErreurApp(404, 'CARTE_INCONNUE', 'Aucune carte ne correspond à ce code.');
    if (rep.status !== 200) throw erreurGoogle(rep, 'lire la carte');
    return rep.data;
  }
  async function ecrireEtat(code, tampons, cadeaux, notifier) {
    const corps = champsEtat(tampons, cadeaux);
    if (notifier) corps.notifyPreference = 'NOTIFY';
    const rep = await transport.requete('PATCH', `/loyaltyObject/${encodeURIComponent(idObjet(code))}`, corps);
    if (rep.status !== 200) throw erreurGoogle(rep, 'mettre à jour la carte');
    return rep.data;
  }
  // Ajoute un message à une carte. Renvoie 'notifie', 'sans-notif' (quota de 3/24 h atteint) ou 'echec'.
  async function ajouterMessage(code, titre, texte, avecNotif = true) {
    const chemin = `/loyaltyObject/${encodeURIComponent(idObjet(code))}/addMessage`;
    const message = (type) => ({ message: { id: `m${Date.now().toString(36)}${crypto.randomInt(1e6)}`, header: titre, body: texte, messageType: type } });
    let notif = avecNotif, purge = false;
    for (let essai = 0; essai < 3; essai++) {
      const rep = await transport.requete('POST', chemin, message(notif ? 'TEXT_AND_NOTIFY' : 'TEXT'));
      if (rep.status === 200) return notif ? 'notifie' : 'sans-notif';
      const detail = JSON.stringify(rep.data || '');
      if (notif && (rep.status === 429 || /quota/i.test(detail))) {
        // Google limite à 3 notifications par carte et par 24 h : on ajoute le message sans faire vibrer.
        notif = false; continue;
      }
      if (rep.status === 400 && !purge) {
        // Une carte garde 10 messages au plus : on vide les anciens puis on réessaie.
        await transport.requete('PATCH', `/loyaltyObject/${encodeURIComponent(idObjet(code))}`, { messages: [] });
        purge = true; continue;
      }
      break;
    }
    return 'echec';
  }

  // ----- 1. Le client rejoint le programme -------------------------------------------------
  async function inscrire(prenomBrut, base) {
    const prenom = nettoyerTexte(prenomBrut, 20);
    if (prenom.length < 1) throw new ErreurApp(400, 'PRENOM', 'Indique ton prénom pour créer ta carte.');
    await assurerClasse(base);
    for (let essai = 0; essai < 4; essai++) {
      const code = nouveauCode();
      const rep = await transport.requete('POST', '/loyaltyObject', corpsObjet(code, prenom));
      if (rep.status === 409) continue; // code déjà pris (rarissime) : on en tire un autre
      if (rep.status !== 200) throw erreurGoogle(rep, 'créer la carte');
      return { ...vue(rep.data), lienWallet: lienWallet(code, base) };
    }
    throw new ErreurApp(500, 'CODE', 'Impossible de créer un code de carte. Réessaie.');
  }
  // ----- 2. Lire une carte (page carte + écran commerçant) ---------------------------------
  async function lireCarte(codeBrut, base) {
    const code = normaliserCode(codeBrut);
    return { ...vue(await lireObjet(code)), lienWallet: lienWallet(code, base) };
  }
  // ----- 3. Le commerçant ajoute un tampon -------------------------------------------------
  async function tamponner(codeBrut) {
    const code = normaliserCode(codeBrut);
    const avant = vue(await lireObjet(code));
    if (avant.pleine) throw new ErreurApp(409, 'CARTE_PLEINE', 'Cette carte est déjà pleine : remets la récompense avant de tamponner.');
    const apres = vue(await ecrireEtat(code, avant.tampons + 1, avant.cadeaux, cfg.notifierTampon));
    if (apres.pleine) await ajouterMessage(code, 'Carte complète', `Bravo ${apres.prenom} ! ${c.recompense} vous attend chez ${c.nom}.`);
    return apres;
  }
  // ----- 4. Carte pleine : récompense remise, on repart de zéro ----------------------------
  async function remettreRecompense(codeBrut) {
    const code = normaliserCode(codeBrut);
    const avant = vue(await lireObjet(code));
    if (!avant.pleine) throw new ErreurApp(409, 'CARTE_INCOMPLETE', `Il manque ${N - avant.tampons} tampon(s) avant la récompense.`);
    return vue(await ecrireEtat(code, 0, avant.cadeaux + 1, false));
  }
  // ----- 5. Le commerçant écrit à tous ses clients -----------------------------------------
  async function listerCartes() {
    const cartes = []; let jeton = null;
    for (let page = 0; page < 40; page++) {
      const q = `/loyaltyObject?classId=${encodeURIComponent(idClasse)}&maxResults=100${jeton ? `&token=${encodeURIComponent(jeton)}` : ''}`;
      const rep = await transport.requete('GET', q);
      if (rep.status === 404) break;
      if (rep.status !== 200) throw erreurGoogle(rep, 'lister les cartes');
      for (const o of rep.data.resources || []) if (o.state !== 'INACTIVE' && o.state !== 'EXPIRED' && o.accountId) cartes.push(o);
      jeton = rep.data.pagination && rep.data.pagination.nextPageToken;
      if (!jeton) break;
    }
    return cartes;
  }
  async function compterClients() {
    const cartes = await listerCartes();
    // hasUsers = la carte a réellement été ajoutée dans un téléphone (renseigné par Google).
    return { cartes: cartes.length, dansUnTelephone: cartes.filter((o) => o.hasUsers).length };
  }
  async function envoyerMessage(titreBrut, texteBrut) {
    const titre = nettoyerTexte(titreBrut, 60), texte = nettoyerTexte(texteBrut, 300);
    if (texte.length < 3) throw new ErreurApp(400, 'MESSAGE', 'Écris un message d’au moins 3 caractères.');
    const cartes = await listerCartes();
    const bilan = { total: cartes.length, notifies: 0, sansNotification: 0, echecs: 0 };
    // Par paquets de 5 : assez rapide, sans bombarder Google.
    for (let i = 0; i < cartes.length; i += 5) {
      const res = await Promise.all(cartes.slice(i, i + 5).map((o) => ajouterMessage(o.accountId, titre || c.nom, texte).catch(() => 'echec')));
      for (const r of res) { if (r === 'notifie') bilan.notifies++; else if (r === 'sans-notif') bilan.sansNotification++; else bilan.echecs++; }
    }
    return bilan;
  }

  return { inscrire, lireCarte, tamponner, remettreRecompense, envoyerMessage, compterClients, mettreAJourClasse, assurerClasse, idClasse, idObjet };
}

module.exports = { creerFidelite, ErreurApp, normaliserCode, nouveauCode, ALPHABET };
