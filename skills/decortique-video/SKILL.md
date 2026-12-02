---
name: "decortique-video"
description: "Décortique une vidéo plan par plan avec rea-video (comment elle est faite, AI ou pas, son, montage) puis prépare un remake. À utiliser quand l'utilisateur donne une vidéo de référence à analyser ou à refaire."
---

# Décortiquer une vidéo plan par plan (rea-video)

Outil : rea-video (open source, Apache 2.0) — https://github.com/JuneYaooo/rea-video
Site officiel : https://www.reavideo.ai (les services payants qui reprennent le nom ne sont pas le projet).
Outil frère pour générer les plans AI : capsule-cinema — https://github.com/JuneYaooo/capsule-cinema (gratuit, mais chaque génération vidéo est payante).

Ce skill est un lanceur : la méthode complète vit dans le repo, dans `skills/rea-video/SKILL.md` et son dossier `references/`. Une fois installé, **lis ce fichier et suis-le** (il est en chinois ; applique-le, réponds en français).

## Règles non négociables

- Explique chaque installation et attends un oui avant de la lancer.
- Ne lance jamais `sudo` toi-même et ne demande jamais de mot de passe : donne la commande à taper.
- Jamais de `--break-system-packages` (en cas d'« externally-managed-environment », suivre « Common setup problems » dans `docs/en/workflow.md` : pipx ou le `.venv` du script).
- Aucune génération payante (capsule-cinema, ChatCut, modèle vidéo) sans accord explicite : toujours un `--dry-run` d'abord, coûts affichés.
- Les clés API (Gemini, VLM) restent dans un fichier `.env` passé avec `--env-file` ; ne jamais les écrire dans le chat ni ouvrir le `.env`.
- Réponds toujours en français ; passe `--lang en` à rea-video (le rapport `report.html` est en anglais) et fournis `report_fr.md` traduit dans le même dossier.

## 0. La vidéo

- Il faut un fichier local (.mp4, .mov…). Un lien Instagram/TikTok ne marche pas : demande-lui de télécharger la vidéo.
- Si la session est dans le cloud et que la vidéo est sur son ordinateur : la récupérer via le pont vers l'appareil (dossiers connectés), sinon lui demander de la joindre.

## 1. Installation (première fois seulement)

1. Vérifie : `rea-video --help`. Si ça répond, passe à l'étape 2.
2. Vérifie l'environnement : OS, `ffmpeg`/`ffprobe`, `git`, Python ≥ 3.10 (idéalement 3.10–3.14). Il faut ~220 Mo libres pour les modèles de séparation audio (téléchargés à la première analyse).
   - Mac : `brew install ffmpeg` (+ `brew install python@3.12` si besoin).
   - Ubuntu/Debian : `sudo apt install ffmpeg` (à lui faire taper).
   - Windows : `winget install Gyan.FFmpeg`, puis `py -3.12`.
3. Clone dans le dossier perso et installe (à garder) :
   ```bash
   git clone https://github.com/JuneYaooo/rea-video ~/rea-video
   cd ~/rea-video && bash scripts/install_skill.sh
   ```
   - « No matching onnxruntime » → Python trop récent : `PYTHON_BIN=python3.12 bash scripts/install_skill.sh`.
   - Windows sans Git Bash : suivre `skills/rea-video/references/setup.md`.
   - Alternative dans Claude Code : `claude plugin marketplace add JuneYaooo/rea-video` puis `claude plugin install rea-video@rea-video`.
4. Revérifie `rea-video --help`.

## 2. Analyse

Lis `~/rea-video/skills/rea-video/SKILL.md` puis applique son flux standard :

```bash
rea-video memory
rea-video survey <video> -o out/<nom>          # répondre aux images demandées, relancer jusqu'à status done
rea-video decompose <video> -o out/<nom> --lang en   # + --env-file <.env> --vlm si un VLM est configuré
rea-video summary out/<nom>/breakdown.json
rea-video review out/<nom>                     # vérifier à l'œil les plans douteux (priority=high obligatoires)
rea-video apply-review out/<nom> --by claude
```

- Lis `out/<nom>/VIDEO.md` d'abord, puis `video/timeline.md` ; jamais `breakdown.json` en entier.
- Sur une vidéo téléchargée (recompressée), beaucoup de plans « à confirmer » : c'est normal, vérifie-les à l'œil.
- PDF : `rea-video pdf out/<nom>` (nécessite Chrome, Chromium ou Edge).

## 3. Rendu à l'utilisateur (en français)

Une phrase de verdict, puis : contenu et personnages, ligne narrative (accroche → infos → conclusion), découpage plan par plan (type de plan, son, sous-titres, coupes), habillage (sous-titres, textes, stickers), son (voix, musique, effets et leurs timestamps), ce qu'il doit fournir lui-même, points incertains. Ouvre/envoie `report.html` et `report_fr.md`.

Puis demande s'il veut un remake : quoi remplacer (produit, personne, décor, avec chemin de photo) et quel modèle vidéo (par défaut MiniMax H3). Ne génère rien à ce stade.

## 4. Remake (si demandé)

Garder le rythme, les cadrages et les transitions de l'original, remplacer les éléments qu'il nomme. Suivre la section « 复刻 » du SKILL.md du repo (`remake/intent.yaml`, `rea-video plan`, prompts finaux par génération dans `remake/prompts.json`) et attendre son accord avant toute génération payante.

Par type de plan :
- Filmé : il tourne lui-même, avec les notes décor / caméra / lumière du rapport.
- Généré par AI : prompts à coller dans son outil vidéo, ou capsule-cinema via Claude (dry run gratuit d'abord).
- Fait en code (textes animés, UI, graphes) : reconstruire en code (ex. projet Remotion ou HyperFrames).
- Captures d'écran, enregistrements, photos : il les fournit.
- Audio : voix enregistrée ou voix AI, musique de librairie ou AI au même tempo, effets aux timestamps du rapport.

## Précaution

rea-video sert à apprendre la structure et les techniques d'une vidéo pour la refaire avec son propre matériel. Ne pas réutiliser les images, musiques, personnages ou visages des autres, et respecter les règles des plateformes sur le contenu généré par AI.