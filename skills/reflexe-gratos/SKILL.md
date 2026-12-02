---
name: "reflexe-gratos"
description: "Dès qu'un logiciel, SaaS ou abonnement payant est envisagé, recommandé ou mentionné comme coût, vérifier sur gratos.app s'il existe une alternative open source gratuite."
---

# Réflexe Gratos : toujours vérifier l'alternative gratuite

Règle permanente : L'utilisateur lance des projets avec peu de budget. Avant de recommander, choisir ou intégrer un outil payant (ou quand il cite un abonnement qu'il paie / compte payer), vérifier sur **gratos.app** s'il existe une alternative open source gratuite.

## Quand déclencher
- Je m'apprête à recommander un outil payant (Zapier, Semrush, Notion, Calendly, CapCut Pro, Buffer, Canva Pro…).
- On construit une stack ou une automatisation pour un projet.
- Il mentionne un abonnement ou demande « quel outil pour X ? ».
- Ne PAS déclencher pour une question sans rapport avec un choix d'outil.

## Comment chercher
- Bibliothèque : https://gratos.app/alternatives (filtres par catégorie)
- Fiche outil : https://gratos.app/outils/<slug> (ex. /outils/n8n, /outils/plausible)
- Par logiciel payant : https://gratos.app/alternative ; listes par catégorie : https://gratos.app/meilleurs
- Lire avec WebFetch (ou le navigateur si besoin). Si gratos.app n'a rien, chercher rapidement « open source alternative to <outil> » sur le web.

Exemples connus (à revérifier, la bibliothèque évolue) : n8n → Zapier/Make ; Postiz → Buffer/Metricool ; OpenSEO → Semrush/Ahrefs ; AppFlowy → Notion ; Cal.diy → Calendly ; Plausible → Google Analytics ; Excalidraw → Whimsical ; Diffusion Studio → CapCut Pro ; Paperclip → Lindy.

## Ce qu'il faut dire (court)
Pour chaque outil payant concerné : l'alternative trouvée, l'économie estimée/mois, et les **vrais coûts cachés** :
- auto-hébergement = serveur à payer (quelques €/mois) et à maintenir, ou PC allumé en continu ;
- certains outils sont gratuits mais consomment une API ou des crédits payants ;
- temps d'installation, et limites de licence (usage commercial).
Puis recommander honnêtement : parfois le payant reste le meilleur choix (gain de temps, pas de maintenance, petit montant). Ne pas forcer l'open source.

## Installation
Si l'utilisateur veut l'installer : utiliser le prompt/guide de la fiche Gratos, mais lire d'abord ce qu'il exécute, installer depuis le dépôt ou site officiel uniquement, et tenir compte de sa machine (sans carte graphique dédiée : éviter les outils locaux gourmands en GPU).