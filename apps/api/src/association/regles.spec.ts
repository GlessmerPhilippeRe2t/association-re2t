import { describe, expect, it } from 'vitest';
import { dansExercice, estEquilibree, inverser, niveauValidation } from './regles.js';

describe('estEquilibree', () => {
  it('accepte une écriture dont débits et crédits sont égaux', () => {
    expect(estEquilibree([{ compte: '512', debit: 124000, credit: 0 }, { compte: '7541', debit: 0, credit: 124000 }])).toBe(true);
  });
  it('accepte une ventilation sur plusieurs comptes', () => {
    expect(
      estEquilibree([
        { compte: '512', debit: 10000, credit: 0 },
        { compte: '7541', debit: 0, credit: 6000 },
        { compte: '756', debit: 0, credit: 4000 },
      ]),
    ).toBe(true);
  });
  it('refuse une écriture déséquilibrée ou nulle', () => {
    expect(estEquilibree([{ compte: '512', debit: 100, credit: 0 }, { compte: '7541', debit: 0, credit: 99 }])).toBe(false);
    expect(estEquilibree([])).toBe(false);
  });
});

describe('inverser', () => {
  it('échange débit et crédit', () => {
    expect(inverser([{ compte: '657', debit: 500, credit: 0 }])).toEqual([{ compte: '657', debit: 0, credit: 500 }]);
  });
});

describe('niveauValidation', () => {
  it('renvoie au président au-delà du seuil seulement', () => {
    expect(niveauValidation(100_000, 100_000)).toBe('tresorier');
    expect(niveauValidation(100_001, 100_000)).toBe('president');
  });
});

describe('dansExercice', () => {
  it('inclut les bornes', () => {
    expect(dansExercice('2026-01-01', '2026-01-01', '2026-12-31')).toBe(true);
    expect(dansExercice('2027-01-01', '2026-01-01', '2026-12-31')).toBe(false);
  });
});
