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
npm run db:seed -- --demo     # plan comptable, exercice 2026 et écritures de la maquette
npm run dev -w @re2t/api      # http://localhost:3100 , documentation : http://localhost:3100/docs
```

## Tests

```bash
npm test -w @re2t/api         # règles comptables, configuration
npm run test:e2e              # API complète, sur la base re2t_test (jamais la base de dev)
```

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

- **Connexion** (lien e-mail + double authentification, rôles) : l'API écoute seulement sur `127.0.0.1`
  et refuse de démarrer en production tant qu'elle n'existe pas.
- Justificatifs (fichiers), clôture d'exercice, reçus fiscaux, imports HelloAsso et bancaires, exports FEC.
