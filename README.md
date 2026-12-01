 # New Vision — déploiement

## Avant la publication

Cette version utilise Firebase Authentication et Realtime Database. Le site GitHub Pages est public ; les opérations sur les commandes sont réservées au compte Firebase partagé dont l’UID est autorisé par les règles. Ne publiez jamais le mot de passe de ce compte.

1. Dans Firebase Console, activez **Authentication → Sign-in method → E-mail/Mot de passe**, puis créez le compte partagé de l’équipe. N’ajoutez pas de formulaire d’inscription au site.
2. Dans **Authentication → Users**, vérifiez que les deux UID autorisés dans `database.rules.json` appartiennent bien à des utilisateurs Firebase existants et de confiance.
3. Dans **Realtime Database → Rules**, collez le contenu de `database.rules.json`, puis cliquez sur **Publish**. Les lectures et écritures restent refusées pour tous les autres comptes.
4. Dans **Authentication → Settings → Authorized domains**, ajoutez le domaine GitHub Pages du dépôt, par exemple `votre-compte.github.io`.
5. Envoyez les fichiers du site (`index.html`, `new-vision-logo.svg`), les fichiers Firebase (`database.rules.json`, `firebase.json`, `.firebaserc`, `functions/`) et les fichiers de publication (`README.md`, `.gitignore`, `.github/workflows/pages.yml`) dans la branche `main` ou `master` de votre dépôt GitHub.
6. Dans **Settings → Pages**, choisissez **GitHub Actions** comme source. Le workflow publie le site après chaque envoi sur `main` ou `master`.

## Journalisation Discord (configuration serveur requise)

Les notifications sont envoyées par une Cloud Function Firebase, jamais par le navigateur : le webhook Discord ne doit pas être ajouté à `index.html` ni au dépôt. Le journal signale les nouvelles commandes, changements de statut, suppressions et validations de plats. Il n’envoie ni allergies, ni notes, ni noms de plats.

Le webhook communiqué dans la conversation doit être considéré comme compromis : révoquez-le et créez-en un nouveau dans les paramètres du salon Discord avant de continuer. Ne le partagez pas dans le dépôt ou dans une conversation. Depuis la racine du projet, avec Node.js et Firebase CLI installés et connecté au projet `vision-data-dfef2` :

1. Activez la facturation Firebase/Google Cloud requise pour Cloud Functions (plan Blaze).
2. Installez les dépendances avec `npm --prefix functions install`.
3. Enregistrez le nouveau webhook comme secret, sans l’inscrire dans un fichier : `firebase functions:secrets:set DISCORD_WEBHOOK_URL --project vision-data-dfef2` (collez l’URL régénérée uniquement dans l’invite sécurisée).
4. Déployez le déclencheur avec `firebase deploy --only functions:logOrderChanges --project vision-data-dfef2`.

Le déclencheur écoute les écritures Firebase sous `/orders`. Le déploiement GitHub Pages ne déploie pas cette fonction ; après le premier déploiement, elle tourne côté Firebase.

Après connexion avec le compte partagé, les commandes sont lues en direct depuis Firebase et les changements sont synchronisés entre les appareils. En cuisine, chaque ligne de plat peut être cochée séparément ; les validations sont enregistrées avec la commande. L’alerte sonore retentit pour chaque nouvelle commande reçue lorsque l’espace cuisine est ouvert. Le navigateur doit autoriser le son après un geste de l’utilisateur ; le bouton « Activer le son » permet de l’activer ou de le couper. La section « Gestion des tables » liste les tables ayant des commandes ; supprimer une table efface définitivement toutes ses commandes, y compris les commandes en cours, après confirmation. Les suppressions de table et les commandes créées ou modifiées hors ligne sont mises en attente dans le navigateur puis synchronisées au retour du réseau. Vérifiez le bandeau de synchronisation avant de fermer la page. Si un navigateur contenait des commandes locales d’avant Firebase, l’application propose de les importer dans le compte partagé au premier chargement.

## Limites du compte partagé

Tous les membres utilisent la même adresse et le même mot de passe : il n’y a pas d’identification individuelle. Changez immédiatement le mot de passe si un membre quitte l’équipe. Pour une exploitation réelle, préférez des comptes individuels et une politique de sauvegarde adaptée.

La configuration Firebase Web dans `index.html` contient une clé d’API publique, ce qui est normal pour Firebase Web. Restreignez cette clé dans Google Cloud Console au domaine de votre site et aux API Firebase nécessaires. La protection des données repose sur l’authentification et les règles Realtime Database limitées aux UID explicitement autorisés. Ne mettez jamais un mot de passe ni une clé de compte de service dans le dépôt.
