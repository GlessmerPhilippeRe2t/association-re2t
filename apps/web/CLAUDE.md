# re2t.fr — consignes pour Claude Code

Site de l'association RE2T (loi 1901, intérêt général) : site public + espace de gestion réservé (`/espace`), web uniquement.
Tout le contenu et l'interface sont **en français**.

## Décisions à respecter (dossier knowledge/ du projet RE2T)
- **D-014** : re2t.fr = site de l'association ; re2t.eu = projet des familles. Aucune page ni collecte au nom d'une famille sur re2t.fr.
- **D-015** : espace de gestion sur `re2t.fr/espace`, premier module = trésorerie. Double authentification obligatoire.
- **D-005** : aucun paiement sur le site ; les dons passent par la plateforme de dons (HelloAsso ?) et sont importés.
- **D-006** : aucune donnée médicale (on note le matériel financé, jamais la pathologie).
- **D-011** : à terme, l'espace est un client de l'API RE2T (NestJS, module Association, `/v1/association/...`), PostgreSQL, serveur IONOS.
- Charte : violet `#6d3be8`, rose texte `#d92e68`, nuit `#24103f`. Accueil public = maquette « Proposition B »
  (Atkinson Hyperlegible + Bricolage Grotesque, papillons). Espace = Geist.

## Pile
Next.js 16 (App Router, `cacheComponents`), React 19, TypeScript, Tailwind CSS 4 (`src/app/globals.css`).
Lire `node_modules/next/dist/docs/` avant d'utiliser une API Next (voir AGENTS.md).

## Où en est la trésorerie
Maquette cliquable : données fictives dans `src/lib/tresorerie.ts`, rien n'est enregistré.
Prochaines étapes proposées :
1. Base de données (PostgreSQL + Prisma ou Drizzle) : comptes, écritures (partie double), justificatifs, exercices.
2. Connexion des membres du bureau (lien e-mail + double authentification), rôles : trésorier, président, bureau, CA.
3. Saisie réelle des écritures, validation, journal des modifications, clôture d'exercice.
4. Reçus fiscaux (Cerfa 11580), import HelloAsso et relevés bancaires, exports FEC / Excel, rapport PDF.

## Commandes
Monorepo : ce site est `apps/web` ; l'API est `apps/api` (voir le CLAUDE.md racine).
Depuis `apps/web` : `npm run dev` (http://localhost:3000), `npm run build`, `npm run lint`, `npm run typecheck`,
`./scripts/apercu.sh` (aperçu statique). Dépendances installées à la racine du dépôt (`npm install`).
