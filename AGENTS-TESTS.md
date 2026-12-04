# Tests et validation

- Exécuter les tests automatisés existants avec `npm run test:seo`. Ajouter des tests pertinents lors des évolutions.
- Vérifier les routes françaises et anglaises, les liens internes et le passage d’une langue à l’autre.
- Exécuter `npm run build` et vérifier la réussite des contrôles SEO intégrés. Pour valider le build GitHub Pages sous son préfixe, exécuter `PAGES_BASE_PATH=/voltconnect/ SEO_MODE=preview npm run build`.
- Ne pas pousser ni publier de modifications si les vérifications échouent. Corriger le problème puis relancer les contrôles concernés.
