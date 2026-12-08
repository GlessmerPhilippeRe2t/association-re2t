import { createCipheriv, createDecipheriv, createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt) as (pwd: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>;

/** Jeton aléatoire de 256 bits, encodé pour une URL ou un cookie. */
export function genererJeton(): string {
  return randomBytes(32).toString('base64url');
}

/** Empreinte stockée en base : le jeton en clair n'est jamais enregistré. */
export function empreinte(valeur: string): string {
  return createHash('sha256').update(valeur).digest('hex');
}

// scrypt (RFC 7914), paramètres recommandés par l'OWASP : N = 2^17, r = 8, p = 1 (128 Mio par calcul).
const N = 2 ** 17;
const R = 8;
const P = 1;
const LONGUEUR = 32;
const MEMOIRE_MAX = 256 * 1024 * 1024;

/** Empreinte d'un mot de passe : « scrypt$N$r$p$sel$hash », sel aléatoire de 16 octets. */
export async function hacherMotDePasse(motDePasse: string): Promise<string> {
  const sel = randomBytes(16);
  const hash = await scryptAsync(motDePasse.normalize('NFC'), sel, LONGUEUR, { N, r: R, p: P, maxmem: MEMOIRE_MAX });
  return ['scrypt', N, R, P, sel.toString('base64'), hash.toString('base64')].join('$');
}

export async function verifierMotDePasse(motDePasse: string, stocke: string): Promise<boolean> {
  const [algo, n, r, p, sel, hash] = stocke.split('$');
  if (algo !== 'scrypt' || !n || !r || !p || !sel || !hash) return false;
  const attendu = Buffer.from(hash, 'base64');
  const calcule = await scryptAsync(motDePasse.normalize('NFC'), Buffer.from(sel, 'base64'), attendu.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: MEMOIRE_MAX,
  });
  return timingSafeEqual(calcule, attendu);
}

/**
 * Empreinte factice, calculée une fois : vérifier un mot de passe pour une adresse inconnue prend
 * autant de temps que pour une adresse connue, ce qui ne révèle pas qui a un compte.
 */
let empreinteFactice: Promise<string> | undefined;
export function empreinteLeurre(): Promise<string> {
  empreinteFactice ??= hacherMotDePasse(genererJeton());
  return empreinteFactice;
}

/**
 * Chiffrement au repos (secrets TOTP) : AES-256-GCM, IV aléatoire.
 * Format stocké : IV (12 octets) | tag (16 octets) | texte chiffré.
 */
export class Chiffreur {
  private readonly cle: Buffer;

  /** Clé de 32 octets en base64, sinon dérivée (SHA-256) d'une phrase secrète d'au moins 32 caractères. */
  constructor(cle: string) {
    const brute = /^[A-Za-z0-9+/]{43}=$/.test(cle) ? Buffer.from(cle, 'base64') : null;
    if (brute?.length === 32) this.cle = brute;
    else if (cle.length >= 32) this.cle = createHash('sha256').update(cle).digest();
    else throw new Error('Clé de chiffrement trop courte');
  }

  chiffrer(clair: string): Buffer {
    const iv = randomBytes(12);
    const c = createCipheriv('aes-256-gcm', this.cle, iv);
    const donnees = Buffer.concat([c.update(clair, 'utf8'), c.final()]);
    return Buffer.concat([iv, c.getAuthTag(), donnees]);
  }

  dechiffrer(stocke: Buffer): string {
    const d = createDecipheriv('aes-256-gcm', this.cle, stocke.subarray(0, 12));
    d.setAuthTag(stocke.subarray(12, 28));
    return Buffer.concat([d.update(stocke.subarray(28)), d.final()]).toString('utf8');
  }
}
