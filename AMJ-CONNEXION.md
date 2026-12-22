# AMJ · Connexion locale à Gestion

Depuis la racine du projet Phase 6, arrêtez Vite avec Ctrl+C. Utilisez Node.js 20 ou plus récent.

```sh
node amj-start.mjs
```

Au premier lancement, saisissez l’adresse e-mail de l’administrateur puis deux fois votre mot de passe (12 caractères minimum). La saisie du mot de passe est invisible. Aucun e-mail ne sera envoyé. Ouvrez l’adresse locale affichée et choisissez **Gestion**. Utilisez la même commande pour les prochains démarrages. La commande npm start d’origine démarre seulement Vite et ne permet pas de se connecter.

Le compte est commun aux copies du projet lancées avec ce compte système. Son adresse, son sel et son empreinte scrypt sont enregistrés dans ~/.amj-gestion/admin.json, hors du projet. Pour remplacer ce compte en cas d’oubli, arrêtez le serveur puis lancez `node amj-start.mjs --reset`. Toute personne ayant accès à votre terminal avec votre compte système peut effectuer cette opération.

## Utilisation

- L’icône de sortie dans la barre supérieure ferme la session Gestion. Le retour au site public la conserve. La session est liée à l’onglet et expire après 30 minutes d’inactivité. Un redémarrage du serveur invalide les sessions.
- Si le module Membres est installé, sa connexion Supabase reste indépendante. Fermez également la session Supabase dans Membres avant de quitter un ordinateur partagé.
- Utilisez le même navigateur, la même adresse et le même port que précédemment pour retrouver les données locales. Vérifiez ces éléments si la liste est vide.
- Pour vérifier le service, lancez `node tests/amj-auth.mjs`.

## Limites

Version de développement sur localhost avec un seul administrateur. La connexion contrôle l’interface de gestion. Les données locales Phase 6 restent lisibles et modifiables depuis le navigateur. Les projets publics et les événements restent visibles. Le site statique issu de npm run build ne contient pas le service de connexion. Avant une mise en ligne avec des données privées, migrez les dossiers vers une base avec des autorisations vérifiées côté serveur pour chaque opération.
