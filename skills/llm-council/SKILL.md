---
name: "llm-council"
description: "Passer une décision à enjeu au crible d'un conseil de 5 conseillers IA (méthode Karpathy) : avis indépendants, revue croisée anonyme, verdict d'un président. Déclencheurs : « council », « LLM council », « conseil des 5 », « stress-test cette idée »."
---

# LLM Council (méthode Karpathy)

Une seule IA donne un seul avis, sans savoir s'il est bon. Le conseil fait passer la question par 5 conseillers aux angles opposés, leur fait relire anonymement les réponses des autres, puis un président tranche. Adapté de l'LLM Council d'Andrej Karpathy (publié par @tenfoldmarc), avec des sous-agents à la place de plusieurs modèles.

## Quand l'utiliser
Pour une décision chère à rater : choisir entre plusieurs idées de business, un prix, un positionnement, lancer ou non. Pas pour une question factuelle ni une tâche de rédaction.

## Les 5 conseillers (des façons de penser, pas des métiers)
1. **Le Contrarien** : cherche le défaut fatal, ce qui va échouer, les questions qu'on évite.
2. **Le Penseur des premiers principes** : se demande quel problème on résout vraiment ; peut dire « tu poses la mauvaise question ».
3. **L'Expansionniste** : cherche le potentiel caché, ce qui pourrait être bien plus gros. Ignore le risque.
4. **L'Outsider** : n'a aucun contexte, réagit seulement à ce qu'il lit, repère le jargon et les évidences qui n'en sont pas.
5. **L'Exécutant** : ne s'intéresse qu'à « qu'est-ce que tu fais lundi matin ? ».

Tensions voulues : Contrarien contre Expansionniste, Premiers principes contre Exécutant, l'Outsider au milieu.

## Déroulé

### 1. Cadrer la question
- Relire le contexte disponible : mémoire de l'utilisateur, fichiers du projet, transcriptions de conseils précédents (pour ne pas refaire le même débat).
- Si la question est trop vague, poser UNE question de clarification.
- Rédiger une question neutre qui contient : la décision, les options (étiquetées A, B, C…), les contraintes chiffrées (budget, temps, compétences), les faits vérifiés et ce qui est en jeu. Ne pas donner son propre avis.
- Enregistrer la question dans council/question.md.

### 2. Réunir le conseil (5 sous-agents EN PARALLÈLE)
Chaque conseiller reçoit son identité, sa façon de penser et la question, avec ces consignes :
- répondre de façon indépendante, sans nuancer, en tenant à fond son angle ;
- 150 à 300 mots, sans préambule, en français ;
- n'utiliser aucun outil, raisonner uniquement à partir de la question ;
- terminer par une ligne au format : « Choix : <lettre(s)> — P(<objectif chiffré> d'ici <date>) : <N> % ».

### 3. Revue croisée anonyme (5 sous-agents EN PARALLÈLE)
- Anonymiser les 5 réponses en Réponse 1 à 5 (mélanger l'ordre ; garder la correspondance dans council/mapping.txt). Utiliser des numéros, pas des lettres, pour ne pas confondre avec les options.
- Chaque relecteur voit la question et les 5 réponses et répond en moins de 200 mots, en français :
  1. Quelle réponse est la plus solide, et pourquoi ?
  2. Quelle réponse a le plus gros angle mort, et lequel ?
  3. Qu'est-ce que les cinq ont tous oublié ?

### 4. Synthèse du président (1 sous-agent)
Il reçoit la question, les 5 réponses désanonymisées et les 5 revues. Il peut contredire la majorité si le raisonnement le justifie. Structure obligatoire, en français, en tutoyant l'utilisateur :
- ## Là où le conseil converge
- ## Là où le conseil se divise
- ## Les angles morts révélés par la revue
- ## La recommandation (une vraie réponse, jamais « ça dépend » ; si une option a gagné par élimination, la passer au même test chiffré que les autres)
- ## La seule chose à faire en premier (une action, pas une liste)
- ## Estimations (tableau : conseiller, choix, probabilité ; médiane ; estimation du président avec une phrase de justification)

### 5. Livrables
- council-report-<date>.html : page autonome, claire, imprimable. En haut la question ; le verdict du président bien visible ; une grille « qui a choisi quoi » (conseillers × options, premier et second choix, barre de probabilité) ; trois encadrés (réponse la plus solide, plus gros angle mort, oubli commun) ; les 5 réponses et les 5 revues en sections dépliables ; un pied de page daté.
- council-transcript-<date>.md : question, réponses, revues avec la correspondance révélée, verdict.
- Si l'utilisateur préfère les rapports en PDF, produire aussi une version PDF.
- Enregistrer les fichiers dans le dossier de travail de l'utilisateur et vérifier qu'ils y sont.

## Règles
- Toujours lancer les 5 conseillers en parallèle, puis les 5 relecteurs en parallèle.
- Toujours anonymiser pour la revue.
- Ne pas réunir le conseil pour une question triviale.
- Le rapport visuel compte : c'est lui que l'utilisateur lira.
- Les probabilités sont des jugements : le dire dans le rapport.