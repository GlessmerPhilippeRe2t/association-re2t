# Image de production de l'API RE2T. Construite depuis la racine du monorepo :
#   docker build -f apps/api/Dockerfile -t re2t-api .
FROM node:24-alpine AS base
WORKDIR /repo
# npm ci vérifie le package-lock.json de tout le monorepo : il lui faut chaque package.json.
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/

FROM base AS build
RUN npm ci -w @re2t/api
COPY apps/api apps/api
RUN npm run build -w @re2t/api

FROM base AS dependances
RUN npm ci --omit=dev -w @re2t/api

FROM node:24-alpine AS execution
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3100
WORKDIR /app
COPY --from=dependances --chown=node:node /repo/node_modules ./node_modules
COPY --from=build --chown=node:node /repo/apps/api/package.json ./apps/api/
COPY --from=build --chown=node:node /repo/apps/api/dist ./apps/api/dist
COPY --from=build --chown=node:node /repo/apps/api/drizzle ./apps/api/drizzle
WORKDIR /app/apps/api
USER node
EXPOSE 3100
HEALTHCHECK --interval=15s --timeout=3s --start-period=20s \
  CMD wget -qO- http://127.0.0.1:3100/health/live || exit 1
# Migrations et données de référence (plan comptable, exercice) à chaque démarrage, sans effet si déjà à jour.
CMD ["sh", "-c", "node dist/database/migrate.js && node dist/database/seed.js && exec node dist/main.js"]
