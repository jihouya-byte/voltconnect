# Sécurité

- Ne jamais exposer de secrets ni les enregistrer dans le dépôt, y compris dans les exemples ou les fichiers de configuration. Garder les secrets hors du code et de tout bundle client. Les variables préfixées par `VITE_` peuvent être publiques après compilation.
- Évaluer les risques de sécurité liés aux changements. Vérifier les dépendances ajoutées ou modifiées, leurs versions verrouillées et les alertes de vulnérabilité applicables.
- Sécuriser le formulaire de contact. Préserver la validation, les protections contre le spam et le traitement des données personnelles. Confier les contrôles de sécurité au service qui reçoit la soumission, car la validation dans le navigateur peut être contournée.
- Ne jamais modifier les DNS ou les paramètres Cloudflare sans l’autorisation explicite du propriétaire du dépôt.
