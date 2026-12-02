// ---------------------------------------------------------------------------
// mock.js : un FAUX Google Wallet, pour le mode démo local.
//
// POURQUOI : tant que ton compte Google (émetteur + clé) n'est pas prêt, tu peux
// quand même lancer l'application et dérouler tout le parcours sur ton PC.
// Ce faux Google répond aux mêmes demandes que le vrai (mêmes adresses, mêmes
// formes de données) et range tout dans un fichier .donnees-demo/cartes.json.
// Dès que la clé Google est renseignée, ce fichier n'est plus utilisé.
// ---------------------------------------------------------------------------
const fs = require('fs');
const path = require('path');

function creerTransportDemo(racine, { persister = true } = {}) {
  const dossier = path.join(racine, '.donnees-demo');
  const fichier = path.join(dossier, 'cartes.json');
  let base = { classes: {}, objets: {} };
  if (persister && fs.existsSync(fichier)) { try { base = JSON.parse(fs.readFileSync(fichier, 'utf8')); } catch { /* fichier abîmé : on repart de zéro */ } }
  const sauver = () => { if (!persister) return; try { fs.mkdirSync(dossier, { recursive: true }); fs.writeFileSync(fichier, JSON.stringify(base, null, 1)); } catch { /* disque en lecture seule : on garde en mémoire */ } };
  const copie = (x) => JSON.parse(JSON.stringify(x));
  const notifs = {}; // id d'objet -> horodatages des notifications (pour imiter la limite de 3 par 24 h)

  async function requete(methode, chemin, corps) {
    const url = new URL('http://demo' + chemin);
    const p = url.pathname.split('/').filter(Boolean); // ex. ['loyaltyObject', '<id>', 'addMessage']
    const sorte = p[0] === 'loyaltyClass' ? 'classes' : p[0] === 'loyaltyObject' ? 'objets' : null;
    if (!sorte) return { status: 404, data: { error: { message: 'inconnu' } } };
    const id = p[1] ? decodeURIComponent(p[1]) : null;

    if (methode === 'POST' && !id) {
      if (!corps || !corps.id) return { status: 400, data: { error: { message: 'id manquant' } } };
      if (base[sorte][corps.id]) return { status: 409, data: { error: { message: 'existe déjà' } } };
      if (sorte === 'objets' && !base.classes[corps.classId]) return { status: 400, data: { error: { message: 'classe inconnue' } } };
      base[sorte][corps.id] = { ...copie(corps), ...(sorte === 'objets' ? { hasUsers: true } : {}) };
      sauver(); return { status: 200, data: copie(base[sorte][corps.id]) };
    }
    if (methode === 'GET' && !id && sorte === 'objets') {
      const classe = url.searchParams.get('classId');
      const tous = Object.values(base.objets).filter((o) => o.classId === classe);
      const max = parseInt(url.searchParams.get('maxResults') || '25', 10);
      const debut = parseInt(url.searchParams.get('token') || '0', 10);
      const page = tous.slice(debut, debut + max);
      const suite = debut + max < tous.length ? String(debut + max) : undefined;
      return { status: 200, data: { resources: copie(page), pagination: { resultsPerPage: page.length, ...(suite ? { nextPageToken: suite } : {}) } } };
    }
    if (!id || !base[sorte][id]) return { status: 404, data: { error: { message: 'introuvable' } } };
    if (methode === 'GET') return { status: 200, data: copie(base[sorte][id]) };
    if (methode === 'PATCH') {
      const propre = copie(corps || {}); delete propre.notifyPreference; // champ passager, jamais stocké
      Object.assign(base[sorte][id], propre); sauver();
      return { status: 200, data: copie(base[sorte][id]) };
    }
    if (methode === 'POST' && p[2] === 'addMessage') {
      const m = corps && corps.message; if (!m || !m.body) return { status: 400, data: { error: { message: 'message vide' } } };
      if (m.messageType === 'TEXT_AND_NOTIFY') {
        const jour = Date.now() - 24 * 3600 * 1000; notifs[id] = (notifs[id] || []).filter((t) => t > jour);
        if (notifs[id].length >= 3) return { status: 429, data: { error: { message: 'QuotaExceededException' } } };
        notifs[id].push(Date.now());
      }
      const o = base[sorte][id]; o.messages = o.messages || [];
      if (o.messages.length >= 10) return { status: 400, data: { error: { message: 'trop de messages (10 max)' } } };
      o.messages.push(copie(m)); sauver();
      return { status: 200, data: { resource: copie(o) } };
    }
    return { status: 405, data: { error: { message: 'méthode non gérée' } } };
  }

  return { requete, reel: false, _base: () => base };
}

module.exports = { creerTransportDemo };
