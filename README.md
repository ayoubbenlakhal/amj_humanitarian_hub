<p align="center">
  <img src="public/amj.webp" width="144" alt="Association Ambition Jeunes">
</p>

# AMJ Maroc · Association Ambition Jeunes

**Ensemble, pour le Maroc.**  
**معاً من أجل المغرب**

AMJ Maroc helps people discover volunteer projects in Morocco and find ways to participate. The public website is available in French and Arabic. The association’s management tools are in French.

## Explore the website

- Open **Explorer** to select a city on the map, filter projects by year, and follow their progress on the timeline.
- Choose **Événements** to find upcoming activities. Use **Devenir bénévole** to prepare a message in your email app.
- Switch between **Français** and **العربية** for a right-to-left Arabic layout.

The site includes sample projects and illustrative photos. Turn off **Inclure les exemples** in Explorer to see figures for locally entered projects only.

## Manage the association

Open **Gestion** to sign in with the local administrator account.

| Section | What you can do |
| --- | --- |
| Vue d’ensemble | Review activity, impact by city, and reminders |
| Projets | Track budgets, beneficiaries, and volunteer hours |
| Agenda et présences | Schedule events and record attendance |
| Cartes de membre | Create membership cards and check expiry dates |
| Trésorerie | Record income, expenses, and annual dues in Moroccan dirhams (MAD) |

## Run locally

Use Node.js 20 or newer and npm. From the project directory, run the following commands.

```sh
npm install
node amj-start.mjs
```

On first launch, enter an administrator email and confirm a password of 12–256 characters. The terminal hides your password as you type. Open the local URL printed in the terminal, usually [localhost:5173](http://localhost:5173).

For later sessions, run `node amj-start.mjs`. This starts both Vite and the local sign-in service. Running `npm start` starts Vite alone.

## Data and deployment

Projects, events, cards, and treasury entries are stored in the current browser. Use the same browser profile, hostname, and port to see your records. Changes do not automatically appear on other devices.

The local sign-in screen controls access to the management interface. Anyone with access to the browser profile can still access its stored data. A shared deployment with private records needs server-side storage and access controls.

## Development

The frontend uses React, React Router, Vite, and Tailwind CSS. The local sign-in service runs on Node.js.

```sh
node tests/amj-explore.mjs
node tests/amj-dashboard.mjs
node tests/amj-agenda.mjs
node tests/amj-tresorerie.mjs
node tests/amj-auth.mjs
npm run build
```

The build creates a static frontend in `dist/`. The local sign-in service runs separately.

## Guides

- [Administrator setup and password reset](AMJ-CONNEXION.md)
- [Map, languages, and gallery customization](AMJ-EXPLORER.md)
