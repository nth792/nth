# Skills Claude en français

Une collection de **skills pour Claude** (Claude Code et claude.ai), écrits en français, que j'utilise au quotidien pour mes projets d'étudiant-entrepreneur. Chaque skill est un dossier avec un `SKILL.md` : des instructions que Claude charge quand la tâche s'y prête.

## Les skills

| Skill | À quoi il sert |
|---|---|
| [reflexe-gratos](skills/reflexe-gratos) | Avant de payer un logiciel ou un abonnement, chercher une alternative gratuite et open source |
| [api-publiques](skills/api-publiques) | Trouver, tester et brancher des API gratuites (météo, taux de change, jours fériés…) |
| [boite-outils-seo](skills/boite-outils-seo) | Améliorer le référencement d'un site avec 10 outils SEO gratuits |
| [seo-ia-site](skills/seo-ia-site) | Rendre un site visible sur Google et cité par les IA (llms.txt, données structurées…) |
| [decortique-video](skills/decortique-video) | Analyser une vidéo plan par plan (montage, son, IA ou non) et préparer un remake |
| [lire-videos](skills/lire-videos) | Faire « regarder » une vidéo à Claude via un MCP Gemini, lire les stats de ses réseaux |
| [effets-visuels-web](skills/effets-visuels-web) | Ajouter des effets visuels premium à un site React (liquid glass, dégradés 3D, scènes 3D) |
| [craft-anything](skills/craft-anything) | Recréer ou refondre un site qu'on possède avec Craft Anything |
| [poki-iphone](skills/poki-iphone) | Installer et utiliser Poki pour automatiser des tâches sur iPhone |
| [llm-council](skills/llm-council) | Passer une décision au crible de 5 conseillers IA (adapté du LLM Council d'Andrej Karpathy) |
| [nath](skills/nath) | Faire relire un visuel ou une vidéo par un directeur artistique critique, puis itérer |

## Installation

**Claude Code** : copier le dossier du skill dans `~/.claude/skills/` (ou `.claude/skills/` d'un projet).

```bash
git clone https://github.com/nth792/nth.git
cp -r nth/skills/reflexe-gratos ~/.claude/skills/
```

**claude.ai** : zipper le dossier du skill et l'importer dans *Paramètres → Capacités → Skills*.

## Contribuer

Les issues et pull requests sont les bienvenues : corrections, nouveaux outils gratuits, traductions, nouveaux skills.

## Licence

MIT. Les outils tiers cités (rea-video, Craft Anything, Poki, etc.) gardent leur propre licence.
