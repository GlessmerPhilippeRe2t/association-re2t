# Association RE2T

Monorepo : site **re2t.fr** (`apps/web`) et **API RE2T** (`apps/api`).

## Démarrer (Ubuntu / WSL, Docker Desktop avec l'intégration WSL)

```bash
npm install
cp apps/api/.env.example apps/api/.env
npm run infra:up
npm run db:migrate
npm run db:seed -- --demo
npm run dev
```

- Site : http://localhost:3000
- API : http://localhost:3100 (documentation : http://localhost:3100/docs)
- E-mails de développement : http://localhost:8026

Détails : [apps/web/README.md](apps/web/README.md), [apps/api/README.md](apps/api/README.md).
