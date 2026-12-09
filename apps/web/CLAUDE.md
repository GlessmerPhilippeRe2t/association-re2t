# re2t.fr — consignes pour Claude Code

Site de l'association RE2T (loi 1901, intérêt général) : site public + espace de gestion réservé (`/espace`), web uniquement.
Tout le contenu et l'interface sont **en français**.

## Décisions à respecter (dossier knowledge/ du projet RE2T)
- **D-014** : re2t.fr = site de l'association ; re2t.eu = projet des familles. Aucune page ni collecte au nom d'une famille sur re2t.fr.
- **D-015** : espace de gestion sur `re2t.fr/espace`, premier module = trésorerie. Double authentification obligatoire.
- **D-005** : aucun paiement sur le site ; les dons passent par la plateforme de dons HelloAsso (partenaire de l’association, don ponctuel ou mensuel) et sont importés.
- **D-006** : aucune donnée médicale (on note le matériel financé, jamais la pathologie).
- **D-011** : à terme, l'espace est un client de l'API RE2T (NestJS, module Association, `/v1/association/...`), PostgreSQL, serveur IONOS.
- Charte : violet `#6d3be8`, rose texte `#d92e68`, nuit `#24103f`. Accueil public = maquette « Proposition B »
  (Atkinson Hyperlegible + Bricolage Grotesque, papillons). Espace = Geist.

## Pile
Next.js 16 (App Router, `cacheComponents`), React 19, TypeScript, Tailwind CSS 4 (`src/app/globals.css`).
Lire `node_modules/next/dist/docs/` avant d'utiliser une API Next (voir AGENTS.md).

## Mesure d'audience
Umami, sur le serveur de l'association (`docs/deploiement-coolify.md`) : `components/MesureAudience.tsx` (site public
seulement, rien si Do Not Track / GPC) envoie chaque page vue à `app/visite/route.ts`, qui relaie à `UMAMI_URL` avec
`UMAMI_WEBSITE_ID`, pour le domaine de production seulement (`lib/audience.ts`). Pas de cookie ni de script extérieur : garder les mentions légales à jour si cela change.

## Espace de gestion (`/espace`)
- **Connexion** (`app/espace/connexion`) : lien e-mail ou mot de passe, puis code TOTP (configuration à la 1re connexion).
  Le site est un client serveur de l'API (`src/lib/api.ts`, `API_URL`, défaut `http://127.0.0.1:3100/v1`) :
  le jeton de session vit dans le cookie httpOnly `re2t_session`, le navigateur n'appelle jamais l'API.
- Pages protégées dans le groupe `app/espace/(protege)` : le layout appelle `exigerConnexion()`, chaque page
  `exigerPermission(...)` (`src/lib/session.ts`). L'API revérifie tout ; le site ne fait qu'adapter l'affichage.
- Pages qui lisent la session : `export const instant = false` (rendu à chaque requête, Cache Components).
- Formulaires : Server Actions (`src/lib/actions/`) + `useActionState` ; en cas d'erreur, renvoyer `valeurs`
  (React vide le formulaire), jamais de mot de passe ni de code.
- Profil (`/espace/profil`), membres et accès (`/espace/membres`, président seulement).
- **Trésorerie : encore la maquette** (données fictives de `src/lib/tresorerie.ts`). Prochaine étape : la brancher sur l'API
  (livre, saisie, soumission, validation, contre-passation, balance), puis justificatifs, clôture, reçus fiscaux,
  imports HelloAsso et bancaires, exports FEC.

## Commandes
Monorepo : ce site est `apps/web` ; l'API est `apps/api` (voir le CLAUDE.md racine).
Depuis `apps/web` : `npm run dev` (http://localhost:3000), `npm run build`, `npm run lint`, `npm run typecheck`,
`./scripts/apercu.sh` (aperçu statique). Dépendances installées à la racine du dépôt (`npm install`).
