import { z } from 'zod';
import { ROLES } from './roles.js';

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email({ error: 'Adresse e-mail invalide' }));
const appareil = z.string().trim().max(120).optional();
const nomPropre = z.string().trim().min(1, 'Champ obligatoire').max(60);

export const MOT_DE_PASSE_MIN = 12;

export const demandeLienSchema = z.object({ email });
export type DemandeLien = z.infer<typeof demandeLienSchema>;

export const verificationLienSchema = z.object({ jeton: z.string().min(20).max(100), appareil });
export type VerificationLien = z.infer<typeof verificationLienSchema>;

export const connexionMotDePasseSchema = z.object({ email, motDePasse: z.string().min(1).max(200), appareil });
export type ConnexionMotDePasse = z.infer<typeof connexionMotDePasseSchema>;

/** Code à 6 chiffres de l'appli, ou code de secours « abcd-efgh ». */
export const codeSchema = z.object({
  code: z
    .string()
    .trim()
    .toLowerCase()
    .transform((c) => c.replace(/\s/g, ''))
    .pipe(z.string().regex(/^(\d{6}|[a-z2-7]{4}-?[a-z2-7]{4})$/, 'Code à 6 chiffres ou code de secours attendu')),
});
export type CodeSaisi = z.infer<typeof codeSchema>;

export const profilSchema = z.object({ prenom: nomPropre, nom: nomPropre });
export type ProfilSaisi = z.infer<typeof profilSchema>;

export const motDePasseSchema = z.object({
  motDePasse: z
    .string()
    .min(MOT_DE_PASSE_MIN, `Au moins ${MOT_DE_PASSE_MIN} caractères`)
    .max(128, 'Au plus 128 caractères'),
  /** Le code de l'appli est redemandé pour changer de mot de passe (même si la session est déjà confirmée). */
  code: codeSchema.shape.code,
});
export type MotDePasseSaisi = z.infer<typeof motDePasseSchema>;

export const invitationSchema = z.object({ email, prenom: nomPropre, nom: nomPropre, role: z.enum(ROLES) });
export type InvitationSaisie = z.infer<typeof invitationSchema>;

export const modificationMembreSchema = z
  .object({ prenom: nomPropre.optional(), nom: nomPropre.optional(), role: z.enum(ROLES).optional() })
  .refine((m) => Object.values(m).some((v) => v !== undefined), 'Rien à modifier');
export type ModificationMembre = z.infer<typeof modificationMembreSchema>;
