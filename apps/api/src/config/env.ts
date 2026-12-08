import { z } from 'zod';

/**
 * Toutes les variables d'environnement sont validées au démarrage :
 * l'API refuse de démarrer si une valeur manque ou est invalide.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3100),
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean)),
  DATABASE_URL: z.string().min(1),
  SMTP_URL: z.string().min(1),
  MAIL_FROM: z.string().min(3).default('RE2T <ne-pas-repondre@re2t.fr>'),
  /** Adresse du site (liens des e-mails de connexion et d'invitation). */
  WEB_URL: z.url().default('http://localhost:3000'),
  /**
   * Clé de chiffrement des secrets de double authentification : 32 octets encodés en base64
   * (générer avec `openssl rand -base64 32`). La changer rend les secrets existants illisibles.
   */
  CLE_CHIFFREMENT: z
    .string()
    .refine((v) => Buffer.from(v, 'base64').length === 32, 'Clé de 32 octets encodée en base64 attendue'),
  /** Durée de validité d'un lien de connexion, en minutes. */
  LIEN_CONNEXION_MINUTES: z.coerce.number().int().min(5).max(60).default(15),
  /** Durée de validité d'une invitation, en jours. */
  INVITATION_JOURS: z.coerce.number().int().min(1).max(30).default(7),
  /** Au-delà de ce montant (centimes), la validation d'une écriture revient au président. */
  SEUIL_VALIDATION_PRESIDENT_CENTIMES: z.coerce.number().int().positive().default(100_000),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Configuration invalide :\n${details}`);
  }
  return parsed.data;
}
