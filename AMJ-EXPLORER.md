# AMJ Maroc · Phase 10

Cette mise à jour se pose directement sur la phase 7. Démarrez le site avec `node amj-start.mjs`. Gardez le même navigateur et la même adresse pour retrouver vos données.

## Parcours à essayer

1. Ouvrez **Explorer**, cliquez sur Marrakech, puis passez en العربية. Le projet et sa date restent sélectionnés.
2. Réinitialisez les filtres. Parcourez les dates avec les flèches et agrandissez la carte pour distinguer les villes proches.
3. Désactivez **Inclure les exemples** pour limiter les résultats aux projets saisis sur ce navigateur. Le compteur de bénéficiaires additionne les chiffres des projets sans dédoublonnage individuel.
4. Ouvrez une vidéo ou une photo. Utilisez les flèches pour naviguer et Échap pour fermer.
5. Ouvrez **Gestion** pour retrouver la connexion de la phase 7 en français.

## Personnalisation

- Placez les médias autorisés dans `public/amj-media/` et éditez la liste dans `src/explore/media.js`. Supprimez les trois photos d’illustration distantes pour ne garder que vos fichiers. Les médias de ce répertoire sont publics. Le clip AMJ fourni est une animation typographique en français, sans son.
- Exemple de photo à ajouter au tableau JavaScript

```js
{ src: "/amj-media/atelier.webp", fr: "Atelier de lecture", ar: "ورشة القراءة" },
```

- Exemple de vidéo

```js
{ video: true, src: "/amj-media/atelier.mp4", fr: "Notre atelier", ar: "ورشتنا" },
```

- La carte est schématique. Dans `src/explore/places.mjs`, ajoutez les villes manquantes au tableau points avec leur nom français, leur nom arabe, leur latitude et leur longitude. Sans coordonnées, les projets restent visibles dans le sélecteur de ville.
- Les formulaires de contact ouvrent le logiciel de messagerie. Vérifiez les adresses de destination existantes dans le formulaire français et dans `src/explore/Arabic.jsx` avant diffusion.
- La navigation et les exemples ont une version arabe. Les textes libres saisis dans Gestion restent dans leur langue d’origine. La page Communauté en arabe propose la galerie et le partage de témoignages. Les anciens portraits fictifs sont disponibles en français.
- La phase 10 conserve le stockage local. Les projets et événements créés sur votre ordinateur ne sont pas synchronisés avec les autres visiteurs.

## Vérification

```sh
node tests/amj-explore.mjs
npm run build
```
