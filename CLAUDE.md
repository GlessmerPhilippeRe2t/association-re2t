# association-re2t — consignes pour Claude Code

Monorepo de l'association RE2T (loi 1901). Tout le contenu et l'interface sont **en français**.

| Dossier | Contenu | Port local |
|---|---|---|
| `apps/web` | Site re2t.fr (Next.js 16) : accueil public + espace de gestion `/espace` | 3000 |
| `apps/api` | API RE2T (NestJS 12, Drizzle, PostgreSQL 17) : module Association `/v1/association/...` | 3100 |
| `infra/` | PostgreSQL (5433) et Mailpit (8026) de développement, via Docker | |

Chaque application a son propre CLAUDE.md : le lire avant d'y travailler. `apps/web/AGENTS.md` (réécrit par `next dev`) :
lire `node_modules/next/dist/docs/` avant d'utiliser une API Next.

## Décisions à respecter (dossier knowledge/ du projet RE2T)
- **D-014** : re2t.fr = site de l'association ; re2t.eu = projet des familles. Aucune page ni collecte au nom d'une famille sur re2t.fr.
- **D-015** : espace de gestion sur `re2t.fr/espace`, premier module = trésorerie. Double authentification obligatoire.
- **D-005** : aucun paiement sur le site ; les dons passent par la plateforme de dons et sont importés.
- **D-006** : aucune donnée médicale (on note le matériel financé, jamais la pathologie).
- **D-011** : l'espace est un client de l'API RE2T (`apps/api`), PostgreSQL, serveur IONOS.

## Commandes (à la racine)
- `npm install` : dépendances des deux applications (workspaces npm, un seul `package-lock.json`).
- `npm run infra:up` puis `npm run db:migrate` et `npm run db:seed -- --demo` : base de développement.
  Comptes de démo : `<rôle>@re2t.test` / `re2t-demo-2026` (rôles : president, tresorier, tresorier-adjoint, bureau, ca) ;
  e-mails dans Mailpit (http://localhost:8026).
- `npm run dev` : site + API (turbo). Une seule : `npm run dev -w @re2t/web` ou `-w @re2t/api`.
- `npm run typecheck`, `npm test`, `npm run lint`, `npm run build`, `npm run test:e2e` (base `re2t_test`).

## Déploiement (Coolify, `docs/deploiement-coolify.md`)
- push sur `main` → **dev** ; tag `vX.Y.Z` sur un commit de `main` → **recette** ; `master` → **production**
  (production seulement sur décision de l'utilisateur).
- La CI (`.github/workflows/ci.yml`) passe avant chaque déploiement (`deploy-re2t.yml`).
- Images : `apps/api/Dockerfile`, `apps/web/Dockerfile` ; pile : `docker-compose.coolify.yml` (API jamais publiée).
