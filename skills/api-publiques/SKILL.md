---
name: "api-publiques"
description: "Trouver, tester et utiliser des API gratuites (annuaire public-apis : météo, crypto, taux de change, sport, adresses, jours fériés…) pour obtenir des données à jour ou les brancher dans un projet."
---

# API publiques gratuites

Utiliser quand l'utilisateur veut une donnée fraîche (météo, cours, résultats, fériés…) ou veut brancher une source de données gratuite dans un projet (site, app, automatisation).

Source : l'annuaire github.com/public-apis/public-apis (~1 950 API, 52 catégories). C'est une LISTE, pas une API : chaque API garde ses règles et quotas.

## Lire l'annuaire
Colonnes clés : **Auth** (`No` = sans clé, `apiKey` = clé gratuite à créer, `OAuth` = connexion compte), **HTTPS** (exiger Yes), **CORS** (n'importe que si appel direct depuis le navigateur ; sinon passer par un serveur).

## Règles avant d'utiliser une API
1. **Toujours tester l'appel** avant de s'y fier : ~1 lien sur 8 est mort, et la colonne Auth est parfois fausse (NASA demande une clé — `DEMO_KEY` pour tester ; Binance/Kraken prix publics marchent sans clé).
2. **Vérifier la licence** : « gratuit » ≠ usage commercial (ex. Open-Meteo gratuit en non commercial seulement). Le signaler si le projet vend.
3. Respecter quotas et mentions (Nominatim : 1 appel/s max + « © OpenStreetMap »).
4. Clé nécessaire : donner le lien d'inscription à l'utilisateur ; il crée la clé lui-même. La ranger dans un fichier `.env` (jamais en dur dans le code ni dans le chat), et ajouter `.env` au `.gitignore`.
5. Dans un site public, appeler les API avec clé côté serveur, jamais depuis le navigateur.

## Comment appeler
Le shell du workspace cloud bloque la plupart des sites : utiliser WebFetch pour tester une URL, ou exécuter le code sur l'ordinateur de l'utilisateur s'il est relié.

## Déroulé
1. Clarifier le besoin (donnée, fréquence, usage perso ou commercial).
2. Chercher d'abord dans le pack de départ ci-dessous, sinon dans le README de public-apis (catégorie correspondante), en privilégiant Auth=No + HTTPS=Yes.
3. Tester 1–3 candidates, montrer la réponse réelle, recommander la meilleure (fiabilité, licence, quota).
4. Selon le besoin : répondre directement avec la donnée, ou écrire le code d'intégration (gestion d'erreur + timeout + cache si appel fréquent).

## Pack de départ (sans clé, testé fin sept. 2026)
| Thème | API | Exemple |
|---|---|---|
| Météo | Open-Meteo (non commercial) | https://api.open-meteo.com/v1/forecast?latitude=45.75&longitude=4.85&current=temperature_2m,weather_code,wind_speed_10m&timezone=Europe/Paris |
| Ville → coordonnées | Open-Meteo Geocoding | https://geocoding-api.open-meteo.com/v1/search?name=Lyon&count=1&language=fr |
| Qualité de l'air | Open-Meteo Air Quality | https://air-quality-api.open-meteo.com/v1/air-quality?latitude=45.75&longitude=4.85&current=european_aqi,pm2_5&timezone=Europe/Paris |
| Crypto en € | Kraken public (BTC = XBT) | https://api.kraken.com/0/public/Ticker?pair=XBTEUR,ETHEUR,SOLEUR |
| Crypto classement ($) | Coinlore | https://api.coinlore.net/api/tickers/?limit=10 |
| Taux de change (BCE, 1×/jour) | Frankfurter | https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,CHF |
| Séries TV | TVMaze | https://api.tvmaze.com/search/shows?q=dark |
| Musique/films/podcasts | iTunes Search | https://itunes.apple.com/search?term=daft+punk&limit=5 |
| Anime | Jikan | https://api.jikan.moe/v4/anime?q=naruto&limit=1 |
| Foot (Allemagne surtout) | OpenLigaDB | https://api.openligadb.de/getmatchdata/bl1 |
| Sport toutes ligues | TheSportsDB (clé test 3) | https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=Arsenal |
| Actus spatiales | Spaceflight News | https://api.spaceflightnewsapi.net/v4/articles/?limit=5 |
| Actus tech | Hacker News | https://hacker-news.firebaseio.com/v0/topstories.json |
| Position ISS | Where the ISS at | https://api.wheretheiss.at/v1/satellites/25544 |
| Séismes 24 h | USGS | https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson |
| Jours fériés | Nager.Date | https://date.nager.at/api/v3/NextPublicHolidays/FR |
| Lever/coucher soleil | Sunrise-Sunset | https://api.sunrise-sunset.org/json?lat=45.75&lng=4.85&formatted=0&tzid=Europe/Paris |
| Adresses France | Base Adresse Nationale | https://api-adresse.data.gouv.fr/search/?q=10+rue+de+rivoli+paris&limit=1 |
| Adresses monde | Nominatim (1/s, mention OSM) | https://nominatim.openstreetmap.org/search?q=Lyon&format=json&limit=1 |
| Wikipédia | REST summary | https://fr.wikipedia.org/api/rest_v1/page/summary/Lyon |
| Livres | Open Library | https://openlibrary.org/search.json?q=dune&limit=3 |
| Produits alimentaires | Open Food Facts | https://world.openfoodfacts.org/api/v2/product/3017620422003.json |
| Photo NASA du jour | NASA APOD (DEMO_KEY) | https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY |

Films (TMDb) et news (GNews, The Guardian) : clé gratuite requise, 2 min d'inscription.