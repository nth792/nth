---
name: "seo-ia-site"
description: "Rendre un site visible sur Google et recommandé par les IA (ChatGPT, Claude, Perplexity) : llms.txt, markdown mirrors, sitemap.xml + robots.txt."
---

# SEO + visibilité IA en 3 fichiers

Objectif : ajouter au site 3 éléments texte pour que Google indexe bien les pages importantes et que les IA citent le business. Faire les étapes dans l'ordre. Poser les questions UNE PAR UNE, jamais en gros bloc. Toujours auto-détecter d'abord ce qu'on peut (dossier du site, homepage, pages services, contact) avant de demander.

## Étape 0 — Hébergeur
Identifier l'hébergeur / CMS (site statique, Shopify, WordPress, Netlify, Vercel…). Si inconnu, demander. Sur une plateforme fermée (ex. Shopify) qui ne permet pas de déposer librement des fichiers à la racine, adapter : expliquer l'alternative (page dédiée, app, redirection, fichier dans les assets du thème) plutôt que de promettre un fichier à la racine.

## Étape 1 — llms.txt (le pitch écrit pour les IA)
Fichier texte servi à `monsite.com/llms.txt`.
1. Interviewer pour récupérer ce qui manque : nom, activité, zones servies, contact, services + tarifs RÉELS, différenciation, crédibilité (avis, chiffres, années).
2. Insister sur des fourchettes de prix précises : les IA citent les business chiffrés et ignorent « nous contacter pour un devis ».
3. Écrire le fichier avec les sections : About, Services and Pricing, Locations, Contact, Service Area, Key Facts, What Makes Us Different, FAQ (5–8 vraies questions clients, réponses courtes et chiffrées).
4. Style : phrases courtes, chiffres précis partout, zéro blabla marketing.
5. Sauvegarder `llms.txt` à la racine et expliquer comment l'uploader sur l'hébergeur.

## Étape 2 — Markdown mirrors (version propre de chaque page)
Une version texte de chaque page, accessible en ajoutant `/index.md` à l'URL.
1. Scanner le dossier du site et résumer : structure, nombre de pages, hébergeur détecté. Ne demander que ce qui ne se devine pas.
2. Écrire un script Python qui parcourt chaque `index.html`, retire nav/footer/scripts/popups/bannières cookies, convertit en markdown via `markdownify`, ajoute en tête title / description / url / last_updated, et enregistre `index.md` à côté de chaque page.
3. Lancer le script et annoncer le nombre de fichiers générés.
4. Configurer l'hébergeur pour servir les `.md` en `Content-Type: text/plain` (sinon ils se téléchargent). En cas de doute sur l'hébergeur, demander.
5. Ajouter une section « Markdown Mirrors » au `llms.txt` listant toutes les URLs générées.
(Étape non applicable telle quelle si le site n'est pas un dossier de fichiers HTML — le dire et proposer une alternative.)

## Étape 3 — sitemap.xml + robots.txt
1. Scanner le site et proposer une répartition des priorités (homepage 1.0, pages services 0.9, about/contact 0.8, blog 0.7…). Demander confirmation ou ajustement AVANT de générer.
2. Générer `sitemap.xml` à la racine, format standard sitemaps.org, `lastmod` = date du jour, `changefreq` weekly pour la home et monthly pour le reste.
3. Vérifier / créer `robots.txt` : autoriser tous les crawlers, autoriser explicitement GPTBot, ClaudeBot, PerplexityBot, Google-Extended, et pointer vers le sitemap.
4. Guider pas à pas pour ajouter le site à Google Search Console et soumettre le sitemap, en posant les questions au fur et à mesure (où est le DNS, etc.).

## Fin
Récapituler en quelques lignes les fichiers créés, où ils sont, et ce qu'il reste à faire côté utilisateur (upload, Search Console).