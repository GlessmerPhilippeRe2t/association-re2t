# apps/api — consignes pour Claude Code

API de l'association RE2T. Client : re2t.fr/espace (`apps/web`). Conventions reprises de `~/projets/solivo/apps/api`.
PostgreSQL et Mailpit de développement : `infra/` à la racine (`npm run infra:up` depuis la racine).

## Langue
Domaine en français (tables, routes, types : `ecritures`, `exercices`…), comme le vocabulaire comptable.
Commentaires, messages d'erreur et documentation en français.

## Règles à ne jamais enfreindre
- **D-006** : aucune donnée médicale. On note le matériel financé, jamais la pathologie.
- **D-005** : aucun paiement ; les dons sont importés depuis la plateforme de dons.
- Montants en **centimes entiers**, jamais de nombres à virgule.
- Une écriture **validée est figée** (triggers dans `drizzle/0001_ecritures_figees.sql`) : on corrige par contre-passation.
  Le journal des modifications ne s'écrit qu'en ajout. Ne jamais contourner ces garde-fous.
- Toute entrée HTTP est validée par un schéma Zod (`ZodValidationPipe`, `src/association/schemas.ts`).
- Aucun secret dans le dépôt.
- Pas de mise en production sans authentification (garde-fou dans `src/main.ts`).

## Architecture
- NestJS 12 en ESM : imports relatifs avec l'extension `.js`.
- Modules globaux `ConfigModule` (ENV, validé par Zod), `DatabaseModule` (DB Drizzle).
- Routes sous `/v1`, santé sous `/health/*`, OpenAPI sous `/docs`.
- Règles comptables pures dans `src/association/regles.ts` (testées sans base).

## Commandes
Depuis `apps/api` : `npm run build`, `npm run typecheck`, `npm test`, `npm run test:e2e` (base `re2t_test`).
Nouvelle migration : modifier `src/database/schema.ts`, `npm run db:generate`, relire le SQL généré.
