import { describe, expect, it } from 'vitest';
import { Limiteur } from './limiteur.js';
import { aLaPermission, refusValidation } from './roles.js';
import { Chiffreur, empreinte, genererJeton, hacherMotDePasse, verifierMotDePasse } from './secrets.js';

describe('droits par rôle', () => {
  it('réserve la gestion des membres au président', () => {
    expect(aLaPermission('president', 'membres.gerer')).toBe(true);
    expect(aLaPermission('tresorier', 'membres.gerer')).toBe(false);
  });

  it('ne laisse saisir que le trésorier et son adjoint', () => {
    expect(aLaPermission('tresorier_adjoint', 'tresorerie.saisir')).toBe(true);
    expect(aLaPermission('president', 'tresorerie.saisir')).toBe(false);
    expect(aLaPermission('bureau', 'tresorerie.saisir')).toBe(false);
  });

  it('montre le livre au bureau mais pas au CA', () => {
    expect(aLaPermission('bureau', 'tresorerie.livre')).toBe(true);
    expect(aLaPermission('ca', 'tresorerie.livre')).toBe(false);
    expect(aLaPermission('ca', 'tresorerie.consulter')).toBe(true);
  });
});

describe('qui valide une écriture', () => {
  it('trésorier ou adjoint sous le seuil, président au-delà', () => {
    expect(refusValidation('tresorier', 'tresorier', 'v', 'a')).toBeNull();
    expect(refusValidation('tresorier_adjoint', 'tresorier', 'v', null)).toBeNull();
    expect(refusValidation('president', 'tresorier', 'v', 'a')).toMatch(/trésorier/);
    expect(refusValidation('tresorier', 'president', 'v', 'a')).toMatch(/président/);
    expect(refusValidation('president', 'president', 'v', 'a')).toBeNull();
  });

  it("jamais l'auteur lui-même", () => {
    expect(refusValidation('tresorier', 'tresorier', 'm', 'm')).toMatch(/auteur/);
    expect(refusValidation('president', 'president', 'm', 'm')).toMatch(/auteur/);
  });
});

describe('secrets', () => {
  it('vérifie un mot de passe sans le stocker en clair', async () => {
    const stocke = await hacherMotDePasse('cheval-batterie-agrafe');
    expect(stocke).toMatch(/^scrypt\$/);
    expect(stocke).not.toContain('cheval');
    expect(await verifierMotDePasse('cheval-batterie-agrafe', stocke)).toBe(true);
    expect(await verifierMotDePasse('cheval-batterie-agrafE', stocke)).toBe(false);
    expect(await verifierMotDePasse('x', 'format-inconnu')).toBe(false);
  });

  it('chiffre et déchiffre, avec un IV différent à chaque fois', () => {
    const c = new Chiffreur(Buffer.alloc(32, 7).toString('base64'));
    const a = c.chiffrer('JBSWY3DPEHPK3PXP');
    expect(c.dechiffrer(a)).toBe('JBSWY3DPEHPK3PXP');
    expect(a.equals(c.chiffrer('JBSWY3DPEHPK3PXP'))).toBe(false);
    const autre = new Chiffreur(Buffer.alloc(32, 8).toString('base64'));
    expect(() => autre.dechiffrer(a)).toThrow();
    // Phrase secrète (mot de passe généré par Coolify) : clé dérivée, stable.
    const phrase = 'k9QbW2mZr7XyT4vLp0sNfGhJd3eRtYuA';
    expect(new Chiffreur(phrase).dechiffrer(new Chiffreur(phrase).chiffrer('abc'))).toBe('abc');
    expect(() => new Chiffreur('courte')).toThrow();
  });

  it('génère des jetons uniques et leurs empreintes', () => {
    const j = genererJeton();
    expect(j).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(j).not.toBe(genererJeton());
    expect(empreinte(j)).toHaveLength(64);
  });
});

describe('limiteur', () => {
  it('bloque au-delà du maximum, puis libère après la fenêtre', () => {
    const l = new Limiteur(2, 1000);
    l.enregistrer('k', 0);
    expect(l.estBloque('k', 10)).toBe(false);
    l.enregistrer('k', 20);
    expect(l.estBloque('k', 30)).toBe(true);
    expect(l.estBloque('k', 1021)).toBe(false);
    l.enregistrer('k', 1100);
    l.effacer('k');
    expect(l.estBloque('k', 1101)).toBe(false);
  });
});
