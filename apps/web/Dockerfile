# Image de production du site re2t.fr (Next.js, sortie « standalone »). Construite depuis la racine du monorepo :
#   docker build -f apps/web/Dockerfile -t re2t-web .
FROM node:24-alpine AS build
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
RUN npm ci -w @re2t/web
COPY apps/web apps/web
RUN npm run build -w @re2t/web

FROM node:24-alpine AS execution
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /repo/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s \
  CMD wget -qO /dev/null http://127.0.0.1:3000/sante || exit 1
CMD ["node", "apps/web/server.js"]
