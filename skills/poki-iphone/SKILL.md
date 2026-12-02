---
name: "poki-iphone"
description: "Guide pour installer et utiliser Poki, l'app open source qui pilote un iPhone à ta place (ouvre les apps, lit l'écran, tape, scrolle). À utiliser quand l'utilisateur veut automatiser une tâche sur son iPhone ou installer Poki."
---

# Poki : piloter l'iPhone par l'IA

Projet open source et gratuit de Joseph Zhou, encore en bêta (v0.4.4 au 18/11/2026).
- Repo officiel : https://github.com/JosssphZhou/poki
- Installeurs (Poki Setup .dmg Mac / .exe Windows) : https://github.com/JosssphZhou/poki/releases/latest
- Doc d'installation : https://poki.bot/docs/install
Avant d'installer, vérifie sur le repo la dernière version et les éventuels changements.

## Coûts (à dire avant toute install)
- L'app est gratuite, mais l'IA est payée par son propre compte : abonnement ChatGPT Plus/Pro, ou clé API (Anthropic, OpenAI, Gemini, DeepSeek, OpenRouter) facturée à l'usage.
- Un abonnement Claude ne suffit pas : il faut une clé API Anthropic (payante à l'usage). Budget serré → le signaler et proposer l'option la moins chère.

## Prérequis
- iPhone sous iOS 18 ou plus récent.
- Mac macOS 14+ ou PC Windows 64 bits (sur Windows : installer d'abord Apple Devices ou iTunes).
- Câble USB data, compte Apple (gratuit possible, mais la signature ne dure que 7 jours).
- Une app VPN locale sur l'iPhone, par ex. LocalDevVPN.

## Installation pas à pas (c'est lui qui fait chaque étape)
1. Télécharger Poki Setup depuis la page des releases.
2. Brancher l'iPhone en USB, le déverrouiller, le laisser en Wi-Fi.
3. Ouvrir Poki Setup et saisir son compte Apple dans CETTE fenêtre uniquement. Ne jamais demander ni recevoir ses identifiants Apple dans le chat.
4. Faire confiance à l'ordinateur sur l'iPhone, activer le mode Développeur (redémarrage).
5. Faire confiance au développeur dans Réglages, ouvrir Poki.
6. Accepter le mode Automatisation et saisir le code de l'iPhone (lui seul).
7. iOS 18 à 26 seulement : activer UI Automation dans les réglages Développeur.
8. Installer l'app VPN et activer la connexion locale.
9. Dans Poki > Settings > Models, connecter le compte du modèle (il colle sa clé lui-même, jamais dans le chat).
L'installation assistée par un agent n'existe que sur Mac.

## Premier test
> Create a new note in Notes titled "Poki Demo" with three lines: Lait, Œufs, Café. Open the note when done. Don't touch existing notes.
Puis il vérifie la note lui-même.

## Bonnes pratiques et sécurité
- Commencer par des tâches courtes, sans enjeu, dans 1 ou 2 apps. Garder les confirmations activées (Settings > Approvals), surtout pour l'envoi de messages.
- Paiements, suppressions et Wallet demandent toujours sa confirmation.
- Poki envoie le contenu de l'écran au service d'IA choisi : ne pas l'utiliser sur des écrans qu'il ne partagerait pas (banque, messages privés).
- Automatiser WhatsApp, Vinted, etc. peut violer leurs conditions d'utilisation (risque de ban du compte) ; c'est lui qui est responsable de ce que Poki envoie. Le dire avant de proposer une automatisation Vinted.
- Interface en anglais et chinois seulement ; testé surtout sur des iPhone réglés en chinois : écrire les tâches en anglais.
- Compte Apple gratuit : renouveler la signature tous les 7 jours (Poki Setup ouvert sur l'ordi, ou compte Apple connecté dans Poki).