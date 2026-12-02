---
name: "craft-anything"
description: "Refaire un site, une app ou un jeu avec Craft Anything (app gratuite et open source qui étudie l'original, fait construire une nouvelle version par Claude Code et compare). À utiliser quand l'utilisateur veut recréer ou refondre un site qu'il possède, ou installer Craft Anything."
---

# Craft Anything : recréer un site, une app ou un jeu

- Repo : https://github.com/storytold/craft-anything (MIT ou Apache 2.0) ; releases : https://github.com/storytold/craft-anything/releases/latest
- Alpha (sortie le 31/10/2026) : s'attendre à des bugs. Vérifier la version et les notes de release avant de s'en servir.
- Fonctionne en 4 étapes : Étudier → Construire (Claude Code code un nouveau projet) → Vérifier (comparaison à 3 largeurs d'écran, score de ressemblance) → Prêt.
- Tourne sur son PC (pas dans Claude.ai) : depuis Claude.ai, préparer la demande et le renvoyer vers l'app ou Claude Code.

## Avant de lancer (à dire)
- **Seulement ce qu'il possède ou a le droit de refaire** : ses propres sites, ou ceux d'un client avec son accord écrit. Pour un concurrent ou une source d'inspiration : rester en mode **Clean room** (par défaut) et ne jamais reprendre logos, photos ni textes ; mieux vaut alors taste-skill / effets-visuels-web pour un design original.
- **Coût** : l'app est gratuite, mais chaque build consomme son quota Claude (abonnement payant requis). Commencer par un petit site, 1 ou 2 tours (`--rounds 1`).
- Ne jamais activer le mode **Deep** (lit le code et le JavaScript de l'original) sans son accord explicite.
- Quand le builder veut installer des dépendances (npm, cargo…), ne pas cliquer « toujours autoriser » ; préférer `npm install --ignore-scripts` si le projet n'est pas de confiance.

## Installation (Windows)
Prérequis : Claude Code installé et connecté (commande `claude`), un navigateur Chromium (Edge suffit).
- Simple : télécharger le `.msi` officiel de la dernière release, vérifier sa somme SHA-256 dans `SHA256SUMS.txt` (arrêter si elle ne correspond pas), puis lancer l'installeur.
- Puis ouvrir Craft Anything ; si quelque chose manque : `craft-anything-cli doctor`.
Ne pas installer autre chose, ne pas toucher à ses autres fichiers.

## Utilisation
- App (mode Simple) : « Un site web » → adresse du site → demande (ex. « refais-moi ce site en Next.js ») → Démarrer → quand le score de ressemblance s'affiche, « Ouvrir le site web ». Les changements se demandent dans la case du bas.
- CLI :
  ```
  craft-anything-cli rebuild https://exemple.com "Recreate this website" --rounds 1
  craft-anything-cli rebuild https://exemple.com "Make the header blue" --continue-in "<dossier du projet>"
  ```
- Les projets vont dans `Documents/Craft Anything` (un dossier par projet : `app/` = le code généré, `checks/` = les comparaisons).
- En cas d'erreur : copier le message dans Claude Code et lui demander de corriger.

## Après le build
Passer le résultat par impeccable (audit/polish) et, pour une fiche produit, par pdp-audit ; `nath` pour relire le visuel. Ne rien mettre en ligne sans son accord.