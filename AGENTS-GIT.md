# Git

- Travailler exclusivement sur `test`. Avant chaque intervention, récupérer la dernière version de `origin/test` et mettre la branche locale à jour par avance rapide en préservant les éventuels changements locaux.
- Utiliser le format Conventional Commits pour les messages de commit, avec un type adapté à la modification, par exemple `docs: organiser les instructions Codex`.
- Après chaque tâche de modification réussie et vérifiée, créer automatiquement un commit contenant uniquement les changements liés à la tâche et le pousser sur `origin/test`.
- Ne jamais modifier directement `main` ni y pousser de commit. Ne procéder à aucune fusion de branches sans l’autorisation explicite du propriétaire du dépôt.
