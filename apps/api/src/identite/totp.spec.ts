import { describe, expect, it } from 'vitest';
import { base32Decode, base32Encode, genererCodeSecours, totpAt, verifierTotp } from './totp.js';

describe('TOTP (RFC 6238)', () => {
  // Vecteur de test de la RFC 6238, annexe B (SHA-1) : secret ASCII « 12345678901234567890 ».
  const secret = base32Encode(Buffer.from('12345678901234567890'));

  it('reproduit les vecteurs officiels', () => {
    expect(totpAt(secret, Math.floor(59 / 30))).toBe('287082');
    expect(totpAt(secret, Math.floor(1111111109 / 30))).toBe('081804');
    expect(totpAt(secret, Math.floor(2000000000 / 30))).toBe('279037');
  });

  it('tolère un pas d’écart, pas deux', () => {
    const now = 1111111109_000;
    expect(verifierTotp(secret, '081804', now)).toBe(Math.floor(1111111109 / 30));
    expect(verifierTotp(secret, '081804', now + 30_000)).not.toBeNull();
    expect(verifierTotp(secret, '081804', now + 90_000)).toBeNull();
    expect(verifierTotp(secret, '000000', now)).toBeNull();
  });

  it('encode et décode le base32 sans perte', () => {
    const buf = Buffer.from([0, 1, 2, 250, 255, 7, 8]);
    expect(base32Decode(base32Encode(buf))).toEqual(buf);
    expect(genererCodeSecours()).toMatch(/^[a-z2-7]{4}-[a-z2-7]{4}$/);
  });
});
