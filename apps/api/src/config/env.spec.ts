import { describe, expect, it } from 'vitest';
import { loadEnv } from './env.js';

const valid = {
  DATABASE_URL: 'postgres://u:p@localhost:5433/db',
  SMTP_URL: 'smtp://localhost:1026',
  CLE_CHIFFREMENT: Buffer.alloc(32, 1).toString('base64'),
};

describe('loadEnv', () => {
  it('applique les valeurs par défaut et découpe CORS_ORIGINS', () => {
    const env = loadEnv({ ...valid, CORS_ORIGINS: 'http://a.test, http://b.test' });
    expect(env.PORT).toBe(3100);
    expect(env.CORS_ORIGINS).toEqual(['http://a.test', 'http://b.test']);
    expect(env.SEUIL_VALIDATION_PRESIDENT_CENTIMES).toBe(100_000);
  });
  it('refuse une configuration incomplète', () => {
    expect(() => loadEnv({ SMTP_URL: valid.SMTP_URL })).toThrow(/DATABASE_URL/);
  });
  it('refuse une clé de chiffrement qui ne fait pas 32 octets', () => {
    expect(() => loadEnv({ ...valid, CLE_CHIFFREMENT: 'trop-courte' })).toThrow(/CLE_CHIFFREMENT/);
  });
});
