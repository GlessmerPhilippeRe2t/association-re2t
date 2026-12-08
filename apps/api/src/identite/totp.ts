import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const TOTP_STEP_SECONDS = 30;

export function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(input: string): Buffer {
  const clean = input.replace(/=+$/, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const idx = BASE32.indexOf(ch);
    if (idx < 0) throw new Error('base32 invalide');
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

/** Secret de 160 bits, la taille recommandée par la RFC 4226. */
export function genererSecretTotp(): string {
  return base32Encode(randomBytes(20));
}

/** Code TOTP (RFC 6238 : HMAC-SHA1, 6 chiffres, pas de 30 s) pour un pas donné. */
export function totpAt(secret: string, step: number): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const hmac = createHmac('sha1', base32Decode(secret)).update(counter).digest();
  const offset = hmac[hmac.length - 1]! & 0xf;
  const bin = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return bin.toString().padStart(6, '0');
}

export function pasCourant(now = Date.now()): number {
  return Math.floor(now / 1000 / TOTP_STEP_SECONDS);
}

/**
 * Vérifie un code en tolérant un pas d'écart (horloge du téléphone un peu décalée).
 * Renvoie le pas reconnu, pour refuser ensuite qu'un même code serve deux fois.
 */
export function verifierTotp(secret: string, code: string, now = Date.now()): number | null {
  const step = pasCourant(now);
  for (const s of [step - 1, step, step + 1]) {
    const expected = Buffer.from(totpAt(secret, s));
    const given = Buffer.from(code);
    if (given.length === expected.length && timingSafeEqual(given, expected)) return s;
  }
  return null;
}

/** Code de secours lisible : 8 caractères base32 en minuscules, « abcd-efgh ». */
export function genererCodeSecours(): string {
  const raw = base32Encode(randomBytes(5)).toLowerCase();
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}
