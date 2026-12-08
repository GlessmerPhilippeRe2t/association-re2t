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
- **Toutes les routes sont protégées par défaut** (garde globale `GardeIdentite`, `src/identite/garde.ts`) :
  session + second facteur confirmé. Exceptions explicites seulement : `@Public()`, `@SansDoubleAuth()`.
  Droits par rôle avec `@ExigePermission(...)` (table `PERMISSIONS` dans `src/identite/roles.ts`).
- Jamais de jeton, mot de passe ou code en clair en base : empreintes (SHA-256, scrypt) ; secret TOTP chiffré (AES-256-GCM).
- Une écriture n'est jamais validée par son auteur (règle en base, `ecritures_valideur_check`) ; au-delà du seuil, le président.
- Toute action sensible est tracée avec son acteur (`tracer`, `src/common/journal.ts`).

## Architecture
- NestJS 12 en ESM : imports relatifs avec l'extension `.js`.
- Modules globaux `ConfigModule` (ENV, validé par Zod), `DatabaseModule` (DB Drizzle).
- Routes sous `/v1`, santé sous `/health/*`, OpenAPI sous `/docs`.
- Règles comptables pures dans `src/association/regles.ts` (testées sans base).
- Module Identité (`src/identite`) : connexion par lien e-mail ou mot de passe, TOTP obligatoire, sessions opaques
  vérifiées en base (12 h max, 2 h d'inactivité), membres gérés par le président. Pas de Redis : limites de tentatives en mémoire.
- E-mails : `CourrielService` (`src/courriel`), Mailpit en local. Tests e2e : boîte factice (`test/aide.ts`).

## Commandes
Depuis `apps/api` : `npm run build`, `npm run typecheck`, `npm test`, `npm run test:e2e` (base `re2t_test`).
Nouvelle migration : modifier `src/database/schema.ts`, `npm run db:generate`, relire le SQL généré.
Secours (sur le serveur, après `npm run build`) : `npm run membres:president -- --email … --prenom … --nom …`.
