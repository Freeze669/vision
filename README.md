# New Vision — déploiement

## Avant la publication

Cette version utilise Firebase Authentication et Realtime Database. Le site GitHub Pages est public ; les opérations sur les commandes sont réservées au compte Firebase partagé dont l’UID est autorisé par les règles. Ne publiez jamais le mot de passe de ce compte.

1. Dans Firebase Console, activez **Authentication → Sign-in method → E-mail/Mot de passe**, puis créez le compte partagé de l’équipe. N’ajoutez pas de formulaire d’inscription au site.
2. Dans **Authentication → Users**, copiez l’UID de ce compte.
3. Ouvrez `database.rules.json` et remplacez les deux occurrences de `REPLACE_WITH_SHARED_ACCOUNT_UID` par cet UID.
4. Dans **Realtime Database → Rules**, collez le contenu mis à jour de `database.rules.json`, puis cliquez sur **Publish**. Les lectures et écritures restent refusées pour tous les autres comptes.
5. Dans **Authentication → Settings → Authorized domains**, ajoutez le domaine GitHub Pages du dépôt, par exemple `votre-compte.github.io`.
6. Envoyez `index.html`, `new-vision-logo.svg`, `database.rules.json`, `README.md`, `.gitignore` et `.github/workflows/pages.yml` dans la branche `main` ou `master` de votre dépôt GitHub.
7. Dans **Settings → Pages**, choisissez **GitHub Actions** comme source. Le workflow publie le site après chaque envoi sur `main` ou `master`.

Après connexion avec le compte partagé, les commandes sont lues en direct depuis Firebase et les changements sont synchronisés entre les appareils. Une commande créée hors ligne est mise en attente dans le navigateur ; elle sera envoyée quand la connexion revient. Vérifiez le bandeau de synchronisation avant de fermer la page. Si un navigateur contenait des commandes locales d’avant Firebase, l’application propose de les importer dans le compte partagé au premier chargement.

## Limites du compte partagé

Tous les membres utilisent la même adresse et le même mot de passe : il n’y a pas d’identification individuelle. Changez immédiatement le mot de passe si un membre quitte l’équipe. Pour une exploitation réelle, préférez des comptes individuels et une politique de sauvegarde adaptée.

La configuration Firebase Web dans `index.html` contient une clé d’API publique, ce qui est normal pour Firebase Web. Restreignez cette clé dans Google Cloud Console au domaine de votre site et aux API Firebase nécessaires. La protection des données repose sur l’authentification et les règles Realtime Database limitées à l’UID autorisé. Ne mettez jamais un mot de passe ni une clé de compte de service dans le dépôt.
