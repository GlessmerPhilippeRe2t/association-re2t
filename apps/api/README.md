# API RE2T (`apps/api`)

API de l'association RE2T (NestJS 12, Drizzle, PostgreSQL 17). Premier module : **Association**
(trésorerie en partie double), consommé par l'espace de gestion `re2t.fr/espace` (décisions D-011, D-015).

## Démarrer en local

Prérequis : Node 22+, Docker (Docker Desktop avec l'intégration WSL activée).

```bash
# à la racine du dépôt
npm install
cp apps/api/.env.example apps/api/.env   # valeurs factices de développement
npm run infra:up              # PostgreSQL (port 5433) + Mailpit (http://localhost:8026)
npm run db:migrate
npm run db:seed -- --demo     # plan comptable, exercice 2026, écritures et membres de démonstration
npm run dev -w @re2t/api      # http://localhost:3100 , documentation : http://localhost:3100/docs
```

## Tests

```bash
npm test -w @re2t/api         # règles comptables, configuration
npm run test:e2e              # API complète, sur la base re2t_test (jamais la base de dev)
```

## Comptes de démonstration

`npm run db:seed -- --demo` crée un membre par rôle : `president@re2t.test`, `tresorier@re2t.test`,
`tresorier-adjoint@re2t.test`, `bureau@re2t.test`, `ca@re2t.test`, mot de passe `re2t-demo-2026`.
La double authentification se configure à la première connexion (appli TOTP sur téléphone).
Les e-mails (liens de connexion, invitations) arrivent dans Mailpit : http://localhost:8026.

## Connexion et membres (module Identité)

Toutes les routes exigent `Authorization: Bearer <jeton de session>` et un second facteur confirmé, sauf mention.

| Méthode | Route | Rôle |
|---|---|---|
| POST | `auth/lien` | envoie un lien de connexion (public, même réponse si l'adresse est inconnue) |
| POST | `auth/lien/verifier` | lien de connexion ou d'invitation → session (public) |
| POST | `auth/mot-de-passe` | adresse + mot de passe → session (public) |
| POST | `auth/2fa/verifier` | confirme la session avec le code de l'appli ou un code de secours |
| POST | `auth/deconnexion` | ferme la session |
| GET, PATCH | `moi` | mon profil, mes droits, l'étape de connexion ; modifier prénom et nom |
| PUT | `moi/mot-de-passe` | choisir ou changer mon mot de passe (code de l'appli exigé) |
| POST | `moi/2fa/preparer`, `moi/2fa/activer` | configurer la double authentification ; codes de secours |
| POST | `moi/2fa/codes-secours` | nouveaux codes de secours |
| GET, DELETE | `moi/sessions`, `moi/sessions/:id` | mes appareils connectés |
| GET, POST, PATCH | `membres`, `membres/:id` | président : lister, inviter, modifier nom et rôle |
| POST | `membres/:id/{renvoyer-invitation,desactiver,reactiver,reinitialiser-2fa}` | président |

Rôles : président, trésorier, trésorier adjoint, bureau, CA (droits dans `src/identite/roles.ts`).
Une écriture est validée par le trésorier ou son adjoint jusqu'au seuil, par le président au-delà, jamais par son auteur.

**Secours** (aucun président disponible, téléphone perdu sans code de secours) : sur le serveur,
`npm run build -w @re2t/api && npm run membres:president -w @re2t/api -- --email … --prenom … --nom …`
crée ou rétablit un président et affiche un lien de connexion.

## Routes (`/v1/association/...`)

| Méthode | Route | Rôle |
|---|---|---|
| GET | `comptes` | plan comptable |
| GET, POST | `exercices` | lister, ouvrir un exercice |
| GET | `exercices/:id/balance` | balance des comptes (`?inclureNonValidees=true`) |
| GET, POST | `ecritures` | livre (filtres `exercice`, `statut`, `journal`, `compte`), saisie |
| GET, PUT, DELETE | `ecritures/:id` | lire, modifier (non validée), supprimer (brouillon) |
| POST | `ecritures/:id/soumettre` | brouillon → à valider |
| POST | `ecritures/:id/valider` | à valider → validée (numéro de pièce, écriture figée) |
| POST | `ecritures/:id/contre-passer` | écriture inverse, en brouillon |

Montants **en centimes** (entiers). Santé : `/health/live`, `/health/ready`.

## Pas encore en place

- Justificatifs (fichiers), clôture d'exercice, reçus fiscaux, imports HelloAsso et bancaires, exports FEC.
