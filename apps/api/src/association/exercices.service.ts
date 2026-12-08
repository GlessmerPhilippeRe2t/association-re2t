import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, desc, eq, inArray, sql, sum } from 'drizzle-orm';
import { DB, type Database } from '../database/database.module.js';
import { tracer } from '../common/journal.js';
import { comptes, ecritures, exercices, lignesEcriture } from '../database/schema.js';
import type { ExerciceSaisie } from './schemas.js';

export type LigneBalance = {
  compte: string;
  libelle: string;
  classe: number;
  debitCentimes: number;
  creditCentimes: number;
  /** Débit moins crédit : positif pour un solde débiteur. */
  soldeCentimes: number;
};

@Injectable()
export class ExercicesService {
  constructor(@Inject(DB) private readonly db: Database) {}

  lister() {
    return this.db.select().from(exercices).orderBy(desc(exercices.dateDebut));
  }

  async creer(saisie: ExerciceSaisie, acteur: string) {
    return this.db.transaction(async (tx) => {
      const chevauchants = await tx
        .select({ id: exercices.id })
        .from(exercices)
        .where(and(sql`${exercices.dateDebut} <= ${saisie.dateFin}`, sql`${exercices.dateFin} >= ${saisie.dateDebut}`));
      if (chevauchants.length) throw new ConflictException('Cette période chevauche un exercice existant');
      const [ex] = await tx.insert(exercices).values(saisie).returning();
      await tracer(tx, { acteur, action: 'creation', entite: 'exercice', entiteId: ex!.id });
      return ex!;
    });
  }

  /** Balance des comptes : totaux des débits, des crédits et solde, par compte mouvementé. */
  async balance(id: string, inclureNonValidees: boolean): Promise<LigneBalance[]> {
    const [ex] = await this.db.select({ id: exercices.id }).from(exercices).where(eq(exercices.id, id));
    if (!ex) throw new NotFoundException('Exercice introuvable');
    const statuts = inclureNonValidees ? (['brouillon', 'a_valider', 'validee'] as const) : (['validee'] as const);
    const lignes = await this.db
      .select({
        compte: comptes.numero,
        libelle: comptes.libelle,
        classe: comptes.classe,
        debit: sum(lignesEcriture.debitCentimes).mapWith(Number),
        credit: sum(lignesEcriture.creditCentimes).mapWith(Number),
      })
      .from(lignesEcriture)
      .innerJoin(ecritures, eq(ecritures.id, lignesEcriture.ecritureId))
      .innerJoin(comptes, eq(comptes.numero, lignesEcriture.compteNumero))
      .where(and(eq(ecritures.exerciceId, id), inArray(ecritures.statut, [...statuts])))
      .groupBy(comptes.numero, comptes.libelle, comptes.classe)
      .orderBy(asc(comptes.numero));
    return lignes.map((l) => ({
      compte: l.compte,
      libelle: l.libelle,
      classe: l.classe,
      debitCentimes: l.debit,
      creditCentimes: l.credit,
      soldeCentimes: l.debit - l.credit,
    }));
  }
}
