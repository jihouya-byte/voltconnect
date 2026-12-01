# VoltConnect V4 — référencement naturel

## Périmètre
Les 4 pages principales et les 2 pages légales existantes sont conservées dans chaque langue (12 URLs). Aucun ajout de page, de texte visible, d'avis, de note, de FAQ, de blog ou de prestation. CSS, images utilisées dans les pages, formulaire et coordonnées inchangés. Nouveau favicon pour le navigateur et les moteurs. Les pages légales provisoires restent noindex jusqu'à leur finalisation.

## Mots-clés cibles
| Page | Recherches prioritaires | Recherches secondaires |
|---|---|---|
| Accueil | VoltConnect, Volt Connect, électricien La Riche, électricien Tours | artisan électricien, travaux d'électricité, domotique pour particuliers |
| À propos | VoltConnect La Riche, artisan électricien La Riche | expérience, électricité et domotique |
| Services | électricité et domotique Tours, installation électrique La Riche, installation domotique Tours | éclairage connecté, chauffage connecté, automatisation, gestion de l'énergie |
| Contact | devis électricien Tours, devis électricien La Riche | devis domotique, VoltConnect contact, 37520, Indre-et-Loire |
| EN | electrician in La Riche and Tours, electrical installation Tours, smart home services Tours | electrical quotes, home automation |

Ce sont des cibles qualitatives, pas des volumes mesurés. Les expressions sont distribuées naturellement entre titres, descriptions, données structurées et texte déjà présent, sans balise meta keywords ni texte masqué. « Volt Connect » est une variante orthographique de la marque, pas une nouvelle dénomination légale. Ne pas ajouter « Vault Connect » comme nom officiel. Ne pas revendiquer des prestations, qualifications, horaires ou communes non confirmés.

## Audit qualitatif externe (30 novembre 2026)
Les quatre URL publiques existantes ont été consultées. Les coordonnées correspondent au projet. Les résultats d'une recherche web locale montrent des annuaires et des concurrents ciblant les termes électricien, Tours, La Riche, installation et domotique. Exemples : https://domelec-tours.fr/ et https://ced-corneilletelectriquedomotique.fr/. Cela justifie la priorité locale mais ne constitue pas un relevé de positions Google ni une mesure de volumes. Les recherches réelles devront être mesurées dans Search Console / Keyword Planner.

## Tests et build
Node.js 22 recommandé. Depuis la racine :
```bash
npm install
npm run test:seo
npm run build
npm run preview
```
`test:seo` valide la génération des métadonnées indépendamment de React/Vite. `npm run build` compile le site, rend chaque URL en HTML et exécute automatiquement `check:seo` (H1 unique, HTML rendu, titres, liens internes, canonical, sitemap, robots, favicon, page 404). Le registre npm était inaccessible dans l'environnement de création ; les tests unitaires SEO sont réussis, mais le build de production réel et les mesures Lighthouse doivent être effectués sur une machine disposant des dépendances.

La compilation normale produit la version indexable pour https://www.voltconnect.fr/. Pour un hébergement de test séparé, utiliser `SEO_MODE=preview npm run build` (Git Bash) : tous les documents auront noindex, aucun sitemap ne sera publié. Ne pas définir SEO_MODE=preview dans l'environnement de production. Les aperçus Cloudflare Pages bénéficient aussi d'un en-tête noindex par défaut. Rediriger l'URL de production pages.dev vers le domaine officiel après sa mise en service (règle Cloudflare, nom réel du projet à confirmer). Conserver le fichier autonome GitHub `docs/index.html` comme démo non indexable ; ne pas le publier sur voltconnect.fr. Ne pas publier des pages HTML de production sous le sous-chemin GitHub /voltconnect/ (les liens sont conçus pour la racine du domaine).

## Mise en ligne et migration
- Tester la compilation et les liens ; configurer la clé Web3Forms et envoyer un message de test. Compléter les mentions légales et la confidentialité ; vérifier les informations publiques et le droit d'utiliser les images.
- Sur Cloudflare Pages : branche main, Node 22, build `npm run build`, sortie `dist`, environnement de production SEO_MODE=production (ou variable absente). Vérifier que le site est servi via HTTPS.
- Conserver les URL `/`, `/a-propos/`, `/services/`, `/contact/`, `/politique-de-confidentialite/`. Les redirections historiques présentes dans `_redirects` restent en place. Ne créer de redirection supplémentaire que si une ancienne URL réellement utilisée est identifiée.
- Configurer le domaine IONOS en conservant les entrées email (MX/TXT) ; rediriger le domaine nu vers www en 301 avec conservation du chemin et des paramètres. Ne pas résilier le contrat existant avant validation de la migration.
- Vérifier les réponses HTTP 200, les pages inconnues 404, les redirections, les liens canoniques, l'absence de noindex sur les huit URL publiques et la présence du sitemap. Vérifier le HTML source et les pages avec JavaScript désactivé.

## Google (actions réservées au propriétaire du site)
1. https://search.google.com/search-console : ajouter/ouvrir la propriété de domaine `voltconnect.fr`, vérifier via TXT DNS si nécessaire. Soumettre `https://www.voltconnect.fr/sitemap.xml`, puis inspecter les quatre URL françaises et demander leur indexation. Vérifier les variantes anglaises. Garder l'accès à la propriété existante lors de la migration.
2. https://www.google.com/business/ : revendiquer ou mettre à jour la fiche avec le vrai nom VoltConnect, la catégorie électricien, le téléphone, le site, les horaires réels et la zone d'intervention réelle. Si les clients ne sont pas reçus à l'adresse, masquer celle-ci sur la fiche et configurer une entreprise de zone desservie. Aucun avis ni widget Google ajouté au site.
3. Vérifier https://search.google.com/test/rich-results et https://validator.schema.org/ ; mesurer https://pagespeed.web.dev/ (mobile et ordinateur). Les objectifs LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 nécessitent des mesures réelles. Un score Lighthouse élevé ne garantit pas le classement.
4. Suivre dans Search Console les clics, impressions et positions des requêtes VoltConnect, Volt Connect, électricien La Riche, électricien Tours et domotique Tours. Comparer les périodes de 28 jours et vérifier les demandes de devis. Mettre à jour les annuaires professionnels légitimes et les liens de partenaires réels si disponibles. Pas d'achat de liens ni d'inscription automatique à des annuaires de faible qualité.

## Références officielles
- https://developers.google.com/search/docs/appearance/site-names
- https://developers.google.com/search/docs/appearance/structured-data/local-business
- https://developers.google.com/search/docs/specialty/international/localized-versions
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl
- https://support.google.com/business/answer/7091
- https://developers.cloudflare.com/pages/configuration/preview-deployments/
