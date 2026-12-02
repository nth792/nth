---
name: "effets-visuels-web"
description: "Ajoute des effets visuels premium à un site React/Vite/Next : liquid glass, dégradés 3D animés, logo en métal liquide, scènes 3D React Three Fiber. À utiliser quand l'utilisateur veut un effet « wow » sur un site ou une landing."
---

# Effets visuels web (4 librairies)

Prérequis : Node.js 18+ et un projet React (Vite ou Next.js). Nouveau projet : `npm create vite@latest mon-site -- --template react`.

Les noms de props bougent d'une version à l'autre : avant d'écrire le code, vérifie le README / la doc de la version installée (`npm view <paquet> version`, puis la doc du paquet) plutôt que de te fier à ce fichier.

Choisir selon le besoin :

| Besoin | Librairie |
|---|---|
| Boutons, cartes, barres en verre façon Apple | Liquid Glass JS |
| Fond animé en dégradé 3D | ShaderGradient |
| Logo transformé en chrome / métal liquide | Paper Shaders (LiquidMetal) |
| Vraie scène 3D (objets, lumières, caméra) | React Three Fiber (+ drei) |

## 1. Liquid Glass JS — https://github.com/dashersw/liquid-glass-js (MIT)

Effet « liquid glass » (flou + réfraction sur les bords) en WebGL 2.0, JavaScript vanilla.
- Install : `git clone https://github.com/dashersw/liquid-glass-js`, puis charger `container.js` et `button.js` + html2canvas (CDN) dans le HTML.
- Usage : créer un `Button` (texte, taille, forme `rounded` / `circle` / `pill`, handler de clic) et ajouter son élément à la page.
- Réglages : blur 1–15, intensité des bords 0–0,1, opacité de teinte 0–1.
- Pas natif React : l'envelopper dans un composant (création dans un `useEffect`, nettoyage au démontage).

## 2. ShaderGradient (MIT) — éditeur : https://www.shadergradient.co/customize

Fonds en dégradé 3D animé.
- Install : `npm i @shadergradient/react @react-three/fiber three three-stdlib camera-controls`
- Usage : `ShaderGradientCanvas` contenant un `ShaderGradient` avec 3 couleurs, un `type` (`plane`, `sphere`, `waterPlane`), `animate` et `uSpeed`.
- Raccourci : régler dans l'éditeur en ligne, copier l'URL, la passer avec `control="query"` et `urlString`.

## 3. Liquid Logo / Paper Shaders (MIT) — démo : https://liquid.paper.design

Transforme un logo en métal chromé liquide animé.
- Sans code : uploader le logo sur liquid.paper.design, régler les curseurs, exporter en image ou vidéo (pratique pour les réseaux / vidéos).
- Install : `npm i @paper-design/shaders-react`
- Usage : composant `LiquidMetal` avec le chemin de l'image (ex. un fichier dans `/public`) et les props réfraction, bord, liquify, vitesse, échelle du motif (mêmes réglages que les curseurs de la démo).

## 4. React Three Fiber (MIT) — docs : https://docs.pmnd.rs/react-three-fiber

Scènes Three.js en React.
- Install : `npm install three @react-three/fiber`, helpers : `npm i @react-three/drei`.
- Usage : `Canvas` qui enveloppe la scène, lumières + meshes, animation avec `useFrame` (exemple de base : un cube qui tourne). drei ajoute par ex. `OrbitControls` pour bouger la caméra à la souris.

## Bonnes pratiques

- Ces effets sont lourds (WebGL) : un ou deux par page, pas partout.
- Prévoir un repli statique (image ou dégradé CSS) si WebGL est indisponible et respecter `prefers-reduced-motion`.
- Charger les composants 3D en lazy (`React.lazy` / `next/dynamic` avec `ssr: false` sur Next.js).
- Tester sur mobile : réduire la résolution ou désactiver l'animation si ça rame.
- Lancer `npm run dev` et vérifier le rendu visuellement avant de livrer.