# AMJ Maroc · Espace membres

## Essayer dans VS Code

Utilisez Node.js 22 ou plus récent. Dans le terminal du projet, installez la dépendance si nécessaire.

```bash
npm install --legacy-peer-deps --save-exact @supabase/supabase-js@2.121.0
npm start
```

Ouvrez **Membres** dans la barre de navigation. Sans configuration, cliquez sur **Essayer avec des profils fictifs**. Filtrez les dossiers en attente, validez une demande et changez son rôle. Fermez la démo pour réinitialiser ces profils. La démo ne communique avec aucun serveur.

## Connecter Supabase

1. Ouvrez votre projet dans [Supabase](https://supabase.com/dashboard). Dans **SQL Editor**, exécutez une seule fois le contenu de `supabase/amj-members.sql`. Ce script crée une table dédiée, ses règles et ses fonctions dans une transaction.
2. Dans **Authentication**, activez la connexion par e-mail et les nouvelles inscriptions. Utilisez le modèle de lien magique par défaut. Dans **URL Configuration**, ajoutez aux redirections autorisées l’adresse exacte affichée par Vite suivie de `/membres`, par exemple `http://localhost:5173/membres`. Pour la production, ajoutez aussi l’adresse HTTPS exacte et configurez la Site URL. Le serveur doit rediriger les routes React vers index.html. Vérifiez que la Data API expose le schéma public. Gardez amj_private hors des schémas exposés.
3. Dans **Connect** ou **Settings → API Keys**, relevez l’URL du projet et la clé publique publishable. Dans VS Code, créez ou complétez `.env.local` à côté de package.json. Remplacez les deux valeurs ci-dessous.

```dotenv
VITE_SUPABASE_URL=https://PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
```

4. Relancez Vite. Ouvrez **Membres**, saisissez votre e-mail et ouvrez le lien reçu dans le même navigateur et le même profil. Remplissez votre nom et votre ville. Votre profil est en attente.
5. Dans **Authentication → Users**, vérifiez votre adresse et copiez votre UUID. Dans **SQL Editor**, collez `supabase/first-president.sql`, remplacez uniquement REPLACE_WITH_YOUR_VERIFIED_USER_UUID par cet UUID en gardant les apostrophes, puis exécutez. Le script refuse une deuxième initialisation.
6. Revenez à **Membres → Actualiser**. Testez avec un autre compte dans un navigateur séparé. Le président valide la demande puis choisit un rôle.
7. Avant une ouverture au public, configurez la livraison des e-mails, testez les liens en production et vérifiez les conditions de traitement des données de votre association.

Ne placez jamais de clé secrète, de clé service_role ou de mot de passe de base de données dans Vite. Les variables VITE_ sont visibles par le navigateur. N’envoyez pas de fichier .env sur GitHub. Le projet initial contient déjà un fichier .env. Vérifiez séparément ce qui est suivi par Git.

## Accès

| Profil | Capacités |
| --- | --- |
| Visiteur | Demander un lien de connexion |
| En attente | Voir et corriger son propre profil |
| Membre | Consulter et modifier son nom et sa ville |
| Trésorier | Consulter les profils actifs |
| Secrétaire | Lire le registre, valider, suspendre et réactiver les membres ordinaires |
| Président | Gérer le registre et attribuer les rôles membre, secrétaire et trésorier |
| Suspendu | Voir uniquement son propre profil en lecture seule |

Le rôle président reste réservé au propriétaire de la base via SQL. La suspension retire les permissions du registre et conserve le compte de connexion. Le registre ne collecte ni CIN ni données bancaires. Les adresses e-mail restent dans Supabase Auth. Utilisez Actualiser pour voir les changements des autres responsables.

Les projets, budgets et exports du tableau de bord précédent restent locaux et accessibles sur cet appareil. Aucun transfert automatique des anciennes données. Seul le registre des membres est partagé. La page Contact conserve sa fonction de préparation d’e-mail.

## Vérification locale facultative

```bash
npm run build
npm install --no-save --legacy-peer-deps @electric-sql/pglite@0.6.4
node tests/amj-members.mjs
```

Les tests utilisent PostgreSQL en mémoire avec des identités simulées. Ils ne touchent pas à votre projet Supabase.

[Liens de connexion](https://supabase.com/docs/guides/auth/auth-email-passwordless) · [Clés API](https://supabase.com/docs/guides/api/api-keys) · [Accès par ligne](https://supabase.com/docs/guides/database/postgres/row-level-security)
