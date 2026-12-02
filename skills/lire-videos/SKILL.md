---
name: "lire-videos"
description: "Faire « regarder » une vidéo à Claude (fichier local ou YouTube public) via le MCP Gemini, et lire les stats de ses réseaux via Zernio. À utiliser dès qu'il faut comprendre le contenu d'une vidéo (clip, pub, tuto, vidéo de référence) ou les performances de ses posts."
---

# Lire des vidéos (Gemini) et ses réseaux (Zernio)

Claude ne voit pas les vidéos directement. Deux MCP installés dans Claude Code (portée utilisateur) comblent ça.

## 1. MCP `gemini-video` : lire une vidéo
Paquet : `@ugarchance/mcp-gemini-video-understanding` (clé API Gemini de Google AI Studio).
Outils : `analyze_design_video` (le plus polyvalent : décrire une vidéo plan par plan), `analyze_tutorial_video` (YouTube : extraire les étapes), `analyze_bug_video`, `analyze_responsive_issues`.
- **Toujours passer `model: "gemini-3.8-flash"`** : le modèle par défaut du paquet (gemini-2.5-flash) n'est plus ouvert aux nouveaux utilisateurs. Si erreur de modèle, essayer `gemini-3.6-flash`, puis vérifier la liste à jour sur https://ai.google.dev/gemini-api/docs/models.
- Fichier local : chemin **absolu** Windows (ex. `C:\Users\moi\Videos\clip.mp4`). Au-delà de 20 Mo, l'envoi passe par l'API Files de Gemini (plus lent).
- YouTube : vidéos publiques seulement (`is_youtube: true`). Instagram / TikTok : lui demander de télécharger la vidéo d'abord.
- Donner une consigne précise dans le contexte (ex. « découpe plan par plan avec timestamps : cadrage, texte à l'écran, son, rythme des coupes ») et enregistrer avec `output_file` à côté de la vidéo.
- La vidéo part chez Google : pas de vidéo privée ou sensible. Niveau gratuit de l'API : vérifier ses conditions (quotas, usage des données) ; au-delà, c'est payant à l'usage.
- Ensuite : enchaîner avec le skill du projet (`nath` pour noter un clip, `decortique-video` pour un remake complet, `steal` pour copier un style).

## 2. MCP `zernio` : ses comptes réseaux
Zernio ne lit **pas** le contenu des vidéos : il connecte ses comptes (TikTok, Instagram, YouTube…) pour lire les stats, commentaires et DM, et peut publier/programmer.
- Usage par défaut : **lecture seule** (stats d'un post, commentaires, comparer les clips qui marchent).
- Publier, programmer, répondre à un commentaire ou un DM, lancer une pub : **jamais sans son accord explicite pour ce post précis** (même règle que le routeur).
- Outils : `search_tools` pour trouver l'outil, puis `call_tool`. Connexion : `/mcp` → zernio → OAuth dans le navigateur.
- Formule payante possible : vérifier le plan de son compte avant une action coûteuse (pubs, SMS).

## Dans Claude.ai
Ces MCP tournent dans Claude Code. Ici : pour une vidéo, utiliser `decortique-video` (analyse locale image par image) ; Zernio peut être ajouté comme connecteur personnalisé (URL https://mcp.zernio.com/mcp) s'il le souhaite.