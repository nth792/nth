// ---------------------------------------------------------------------------
// app.js : l'aiguillage. Reçoit une demande (« POST /api/tampon ») et appelle
// la bonne règle de fidelite.js. Ce fichier ne sait rien d'Internet : il reçoit
// un objet simple et renvoie { status, json }. server.js (en local) et
// netlify/functions/api.js (en ligne) font la traduction.
//
// Deux familles d'adresses :
//   /api/...              public : rejoindre, voir sa carte
//   /api/commercant/...   protégé par le code PIN du commerçant
// ---------------------------------------------------------------------------
const crypto = require('crypto');
const { lireConfig } = require('./config');
const { creerTransportGoogle } = require('./google');
const { creerTransportDemo } = require('./mock');
const { creerFidelite, ErreurApp } = require('./fidelite');
const { creerSession, verifierSession, egalSur } = require('./jwt');

function creerApp(options = {}) {
  const cfg = options.cfg || lireConfig();
  const transport = options.transport || (cfg.modeReel ? creerTransportGoogle(cfg.google.cle) : creerTransportDemo(cfg.racine, { persister: options.persister !== false }));
  const fidelite = creerFidelite(cfg, transport);

  // En mode démo, le PIN vaut 1234 si rien n'est réglé. En mode réel, il est obligatoire.
  const pin = cfg.pinCommercant || (cfg.modeReel ? '' : '1234');
  // Secret de session : fourni, sinon dérivé de la clé Google (stable d'un démarrage à l'autre).
  const secret = cfg.secretSession || crypto.createHash('sha256').update(`session:${cfg.modeReel ? cfg.google.cle.privateKey : 'demo-fidelicarte'}`).digest('hex');
  const echecs = { n: 0, depuis: 0 }; // frein simple contre les essais de PIN en rafale
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));

  function exigerCommercant(enTetes) {
    const auth = enTetes.authorization || enTetes.Authorization || '';
    const jeton = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (!verifierSession(jeton, secret)) throw new ErreurApp(401, 'SESSION', 'Session expirée : retape le code du commerce.');
  }

  async function traiter({ methode, chemin, corps = {}, enTetes = {}, base = '' }) {
    try {
      const baseUrl = cfg.urlPublique || base;
      const route = `${methode} ${chemin.replace(/\/+$/, '')}`;
      switch (route) {
        case 'GET /api/config':
          return ok({ commerce: { nom: cfg.commerce.nom, nomProgramme: cfg.commerce.nomProgramme, tamponsRequis: cfg.commerce.tamponsRequis, recompense: cfg.commerce.recompense, couleur: cfg.commerce.couleur, adresse: cfg.commerce.adresse }, modeDemo: !cfg.modeReel, urlPublique: baseUrl });
        case 'POST /api/rejoindre':
          return ok(await fidelite.inscrire(corps.prenom, baseUrl));
        case 'POST /api/carte':
          return ok(await fidelite.lireCarte(corps.code, baseUrl));
        case 'POST /api/commercant/connexion': {
          if (!pin) throw new ErreurApp(503, 'PIN_ABSENT', 'Le code du commerce n’est pas configuré (variable MERCHANT_PIN).');
          const maintenant = Date.now();
          if (maintenant - echecs.depuis > 10 * 60 * 1000) { echecs.n = 0; echecs.depuis = maintenant; }
          if (echecs.n >= 8) throw new ErreurApp(429, 'TROP_ESSAIS', 'Trop d’essais. Réessaie dans 10 minutes.');
          if (!egalSur(String(corps.pin || ''), pin)) { echecs.n++; await pause(options.sansPause ? 0 : 700); throw new ErreurApp(401, 'PIN', 'Code incorrect.'); }
          echecs.n = 0;
          return ok({ jeton: creerSession(secret) });
        }
        case 'POST /api/commercant/client': exigerCommercant(enTetes); return ok(await fidelite.lireCarte(corps.code, baseUrl));
        case 'POST /api/commercant/tampon': exigerCommercant(enTetes); return ok(await fidelite.tamponner(corps.code));
        case 'POST /api/commercant/recompense': exigerCommercant(enTetes); return ok(await fidelite.remettreRecompense(corps.code));
        case 'POST /api/commercant/message': exigerCommercant(enTetes); return ok(await fidelite.envoyerMessage(corps.titre, corps.texte));
        case 'GET /api/commercant/clients': exigerCommercant(enTetes); return ok(await fidelite.compterClients());
        case 'POST /api/commercant/modele': exigerCommercant(enTetes); return ok(await fidelite.mettreAJourClasse(baseUrl));
        default:
          return { status: 404, json: { erreur: 'Adresse inconnue.', code: 'INCONNU' } };
      }
    } catch (e) {
      if (e instanceof ErreurApp) return { status: e.status, json: { erreur: e.message, code: e.code } };
      console.error('[FidéliCarte] erreur inattendue :', e);
      return { status: e.status || 500, json: { erreur: e.status ? e.message : 'Erreur interne. Regarde la fenêtre du serveur pour le détail.', code: 'INTERNE' } };
    }
  }
  const ok = (json) => ({ status: 200, json });

  return { traiter, cfg, fidelite, transport };
}

module.exports = { creerApp };
