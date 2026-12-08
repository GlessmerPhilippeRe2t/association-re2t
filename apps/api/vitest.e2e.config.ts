import { existsSync } from 'node:fs';
import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// Les tests valident des écritures, qui ne s'effacent plus : ils tournent sur une base à part, jamais sur la base de dev.
if (existsSync('.env')) process.loadEnvFile('.env');
process.env.DATABASE_URL = process.env.DATABASE_URL_TEST ?? 'postgres://re2t:re2t@localhost:5433/re2t_test';

/** Tests de bout en bout : nécessitent PostgreSQL (npm run infra:up). La base de test est migrée automatiquement. */
export default defineConfig({
  test: {
    include: ['test/**/*.e2e-spec.ts'],
    environment: 'node',
    testTimeout: 30_000,
    fileParallelism: false,
    globalSetup: ['test/setup-e2e.ts'],
  },
  plugins: [swc.vite({ module: { type: 'es6' } })],
});
