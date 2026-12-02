// Petites fonctions partagées par toutes les pages.
const $ = (sel) => document.querySelector(sel);

// Appelle notre serveur. Renvoie les données, ou lève une erreur avec un message lisible.
async function api(methode, chemin, corps, jeton) {
  let rep;
  try {
    rep = await fetch(chemin, { method: methode, headers: { 'Content-Type': 'application/json', ...(jeton ? { Authorization: 'Bearer ' + jeton } : {}) }, body: methode === 'POST' ? JSON.stringify(corps || {}) : undefined });
  } catch (e) { const err = new Error('Pas de connexion. Vérifie le réseau et réessaie.'); err.code = 'RESEAU'; throw err; }
  let json = {}; try { json = await rep.json(); } catch (e) { /* réponse vide */ }
  if (!rep.ok) { const err = new Error(json.erreur || 'Une erreur est survenue.'); err.code = json.code; err.status = rep.status; throw err; }
  return json;
}

// Charge le commerce (nom, couleur, récompense) et colore la page.
async function chargerConfig() {
  const cfg = await api('GET', '/api/config');
  document.documentElement.style.setProperty('--marque', cfg.commerce.couleur);
  const badge = $('#badge'); if (badge) { badge.textContent = cfg.modeDemo ? 'Mode démo' : 'En service'; badge.classList.toggle('reel', !cfg.modeDemo); }
  document.querySelectorAll('[data-commerce]').forEach((el) => { el.textContent = cfg.commerce.nom; });
  return cfg;
}

const COCHE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// Dessine la carte de fidélité (prénom, compteur, pastilles, récompense).
function dessinerCarte(el, cfg, carte) {
  const n = cfg.commerce.tamponsRequis; let pastilles = '';
  // On n'anime que les tampons qui viennent d'être ajoutés (pas toute la grille à chaque fois).
  const avant = el.dataset.code === carte.code ? parseInt(el.dataset.tampons || '0', 10) : carte.tampons;
  for (let i = 0; i < n; i++) pastilles += `<div class="tampon ${i < carte.tampons ? 'plein' : ''} ${i < carte.tampons && i >= avant ? 'neuf' : ''}">${i < carte.tampons ? COCHE : ''}</div>`;
  el.dataset.code = carte.code; el.dataset.tampons = carte.tampons;
  el.className = 'fidelite' + (carte.pleine ? ' pleine' : '');
  el.innerHTML = `<div class="haut"><div class="commerce"></div><div class="prenom"></div></div>
    <div class="compte">${carte.tampons}<small> / ${n} tampons</small></div>
    <div class="tampons" style="grid-template-columns:repeat(${n > 12 ? 6 : 5},1fr)" role="img" aria-label="${carte.tampons} tampons sur ${n}">${pastilles}</div>
    <div class="lot"></div>`;
  el.querySelector('.commerce').textContent = cfg.commerce.nom;
  el.querySelector('.prenom').textContent = carte.prenom;
  el.querySelector('.lot').textContent = carte.pleine ? `Carte complète : ${cfg.commerce.recompense} à réclamer` : `${n} tampons = ${cfg.commerce.recompense}`;
}

// Fabrique un QR code (SVG) à partir d'un texte. Bibliothèque : qrcode-generator (licence MIT).
function qrSvg(texte) {
  const q = qrcode(0, 'M'); q.addData(texte); q.make();
  return q.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
}

function afficherErreur(el, e) { el.textContent = e.message || String(e); el.hidden = false; }
const estAndroid = () => /Android/i.test(navigator.userAgent);
const estIphone = () => /iPhone|iPad|iPod/i.test(navigator.userAgent);
