# Développement et maintenance de VoltConnect

## Dépôt et environnements

- Dépôt GitHub : `jihouya-byte/voltconnect`.
- Site de test (GitHub Pages) : <https://jihouya-byte.github.io/voltconnect/>
- Site de production : <https://www.voltconnect.fr/>

## Avant chaque intervention

- Toujours répondre en français.
- Travailler exclusivement sur la branche `test`. Récupérer la dernière version de `origin/test` avant chaque intervention et mettre à jour la branche locale en avance rapide, en préservant les éventuels changements locaux.
- Analyser les impacts avant chaque modification, notamment sur le design, les fonctionnalités, les deux langues, le déploiement et le référencement selon le périmètre concerné.

## Modifications et vérifications

- Respecter le design et les fonctionnalités existantes. Préserver les versions française et anglaise, leurs routes et la navigation entre les langues.
- Vérifier l’affichage responsive sur mobile, tablette et ordinateur pour les pages concernées.
- Exécuter les tests automatisés avec `npm run test:seo` et compiler avec `npm run build` avant de pousser. Pour vérifier le build GitHub Pages, utiliser `PAGES_BASE_PATH=/voltconnect/ SEO_MODE=preview npm run build`.
- Vérifier que le site de test conserve `noindex` et que les pages publiques indexables de production ne reçoivent jamais le `noindex` propre à l’environnement de test. Préserver les directives de référencement déjà prévues pour les pages légales et les pages d’erreur.
- Ne jamais enregistrer de secrets dans le dépôt, y compris dans les exemples ou les fichiers de configuration.

## Livraison

- Après chaque modification réussie et vérifiée, créer automatiquement un commit des seuls changements liés à l’intervention, puis le pousser sur `origin/test`.
- Vérifier que l’exécution GitHub Actions du commit a réussi, y compris le déploiement. Communiquer le résultat et le lien du site de test.
- Ne jamais modifier directement `main`. Ne jamais fusionner `test` vers `main` sans l’autorisation explicite du propriétaire du dépôt.
- Ne jamais modifier la configuration Cloudflare ou les DNS sans son autorisation explicite.
