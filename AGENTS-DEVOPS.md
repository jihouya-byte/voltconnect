# Déploiement

- **Test** — branche `test`, GitHub Pages, <https://jihouya-byte.github.io/voltconnect/>.
- **Production** — branche `main`, Cloudflare Pages, <https://www.voltconnect.fr/>.
- Préserver les workflows GitHub Actions existants. Maintenir le déclenchement du déploiement GitHub Pages sur `test`.
- Isoler la configuration et les artefacts des deux environnements. Réserver `PAGES_BASE_PATH=/voltconnect/` et `SEO_MODE=preview` au déploiement GitHub Pages de test. Pour la production, servir à la racine et utiliser `SEO_MODE=production` ou laisser cette variable absente.
- Après chaque push sur `test`, vérifier que l’exécution GitHub Actions du commit a réussi, y compris le déploiement et la vérification des pages publiées. Communiquer systématiquement le résultat et le lien du site de test.
