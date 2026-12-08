import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, desc, eq, exists, inArray, max, type SQL } from 'drizzle-orm';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';
import { DB, type Database } from '../database/database.module.js';
import { comptes, ecritures, exercices, journalModifications, lignesEcriture } from '../database/schema.js';
import type { Journal, StatutEcriture } from './constantes.js';
import { dansExercice, inverser, niveauValidation, totalDebit, type Ligne } from './regles.js';
import type { EcritureSaisie, FiltresEcritures } from './schemas.js';

type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];

export type EcritureVue = {
  id: string;
  exerciceId: string;
  numero: number | null;
  date: string;
  journal: Journal;
  libelle: string;
  statut: StatutEcriture;
  contrePassationDe: string | null;
  totalCentimes: number;
  validationRequise: 'tresorier' | 'president';
  lignes: (Ligne & { libelleCompte: string })[];
  creeLe: Date;
  modifieLe: Date;
  valideeLe: Date | null;
};

@Injectable()
export class EcrituresService {
  constructor(
    @Inject(DB) private readonly db: Database,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async lister(f: FiltresEcritures): Promise<EcritureVue[]> {
    const conditions: SQL[] = [];
    if (f.exercice) conditions.push(eq(ecritures.exerciceId, f.exercice));
    if (f.statut) conditions.push(eq(ecritures.statut, f.statut));
    if (f.journal) conditions.push(eq(ecritures.journal, f.journal));
    if (f.compte) {
      conditions.push(
        exists(
          this.db
            .select({ id: lignesEcriture.id })
            .from(lignesEcriture)
            .where(and(eq(lignesEcriture.ecritureId, ecritures.id), eq(lignesEcriture.compteNumero, f.compte))),
        ),
      );
    }
    const lignes = await this.db
      .select()
      .from(ecritures)
      .where(and(...conditions))
      .orderBy(desc(ecritures.date), desc(ecritures.creeLe))
      .limit(f.limite)
      .offset(f.decalage);
    return this.avecLignes(this.db, lignes);
  }

  async lire(id: string, db: Database | Tx = this.db): Promise<EcritureVue> {
    const [e] = await db.select().from(ecritures).where(eq(ecritures.id, id));
    if (!e) throw new NotFoundException('Écriture introuvable');
    const [vue] = await this.avecLignes(db, [e]);
    return vue!;
  }

  async creer(saisie: EcritureSaisie): Promise<EcritureVue> {
    return this.db.transaction(async (tx) => {
      await this.verifierSaisie(tx, saisie);
      const [e] = await tx
        .insert(ecritures)
        .values({ exerciceId: saisie.exerciceId, date: saisie.date, journal: saisie.journal, libelle: saisie.libelle })
        .returning({ id: ecritures.id });
      await this.ecrireLignes(tx, e!.id, saisie.lignes);
      await this.tracer(tx, 'creation', e!.id, { libelle: saisie.libelle, total: totalDebit(saisie.lignes) });
      return this.lire(e!.id, tx);
    });
  }

  async modifier(id: string, saisie: EcritureSaisie): Promise<EcritureVue> {
    return this.db.transaction(async (tx) => {
      const actuelle = await this.verrouiller(tx, id);
      if (actuelle.statut === 'validee') {
        throw new ConflictException('Écriture validée : elle ne se modifie plus, passez une contre-passation');
      }
      await this.verifierSaisie(tx, saisie);
      await tx
        .update(ecritures)
        .set({ exerciceId: saisie.exerciceId, date: saisie.date, journal: saisie.journal, libelle: saisie.libelle })
        .where(eq(ecritures.id, id));
      await tx.delete(lignesEcriture).where(eq(lignesEcriture.ecritureId, id));
      await this.ecrireLignes(tx, id, saisie.lignes);
      await this.tracer(tx, 'modification', id, { libelle: saisie.libelle, total: totalDebit(saisie.lignes) });
      return this.lire(id, tx);
    });
  }

  async supprimer(id: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      const actuelle = await this.verrouiller(tx, id);
      if (actuelle.statut !== 'brouillon') throw new ConflictException('Seul un brouillon peut être supprimé');
      await tx.delete(ecritures).where(eq(ecritures.id, id));
      await this.tracer(tx, 'suppression', id, { libelle: actuelle.libelle });
    });
  }

  /** Brouillon → à valider. */
  async soumettre(id: string): Promise<EcritureVue> {
    return this.db.transaction(async (tx) => {
      const actuelle = await this.verrouiller(tx, id);
      if (actuelle.statut !== 'brouillon') throw new ConflictException('Seul un brouillon peut être soumis');
      await tx.update(ecritures).set({ statut: 'a_valider' }).where(eq(ecritures.id, id));
      await this.tracer(tx, 'soumission', id);
      return this.lire(id, tx);
    });
  }

  /**
   * À valider → validée : attribue le numéro de pièce suivant de l'exercice.
   * TODO (connexion) : au-delà du seuil, exiger le rôle président ; refuser que l'auteur valide sa propre écriture.
   */
  async valider(id: string): Promise<EcritureVue> {
    return this.db.transaction(async (tx) => {
      const actuelle = await this.verrouiller(tx, id);
      if (actuelle.statut !== 'a_valider') throw new ConflictException('Seule une écriture à valider peut être validée');
      // Verrouille l'exercice : deux validations simultanées ne peuvent pas prendre le même numéro.
      const [ex] = await tx.select().from(exercices).where(eq(exercices.id, actuelle.exerciceId)).for('update');
      if (ex!.statut !== 'ouvert') throw new ConflictException('Exercice clôturé');
      const [{ dernier } = { dernier: null }] = await tx
        .select({ dernier: max(ecritures.numero) })
        .from(ecritures)
        .where(eq(ecritures.exerciceId, actuelle.exerciceId));
      const numero = (dernier ?? 0) + 1;
      await tx.update(ecritures).set({ statut: 'validee', numero, valideeLe: new Date() }).where(eq(ecritures.id, id));
      await this.tracer(tx, 'validation', id, { numero });
      return this.lire(id, tx);
    });
  }

  /** Crée, en brouillon, l'écriture inverse d'une écriture validée. */
  async contrePasser(id: string, date: string): Promise<EcritureVue> {
    const origine = await this.lire(id);
    if (origine.statut !== 'validee') throw new ConflictException('Seule une écriture validée se contre-passe');
    return this.db.transaction(async (tx) => {
      const saisie: EcritureSaisie = {
        exerciceId: origine.exerciceId,
        date,
        journal: 'OD',
        libelle: `Contre-passation de la pièce n° ${origine.numero} : ${origine.libelle}`.slice(0, 200),
        lignes: inverser(origine.lignes),
      };
      await this.verifierSaisie(tx, saisie);
      const [e] = await tx
        .insert(ecritures)
        .values({ ...saisie, contrePassationDe: id })
        .returning({ id: ecritures.id });
      await this.ecrireLignes(tx, e!.id, saisie.lignes);
      await this.tracer(tx, 'contre_passation', e!.id, { origine: id });
      return this.lire(e!.id, tx);
    });
  }

  // --- Interne ---

  private async verrouiller(tx: Tx, id: string) {
    const [e] = await tx.select().from(ecritures).where(eq(ecritures.id, id)).for('update');
    if (!e) throw new NotFoundException('Écriture introuvable');
    return e;
  }

  private async verifierSaisie(tx: Tx, saisie: EcritureSaisie): Promise<void> {
    const [ex] = await tx.select().from(exercices).where(eq(exercices.id, saisie.exerciceId));
    if (!ex) throw new BadRequestException('Exercice introuvable');
    if (ex.statut !== 'ouvert') throw new ConflictException('Exercice clôturé : aucune écriture ne peut y être passée');
    if (!dansExercice(saisie.date, ex.dateDebut, ex.dateFin)) {
      throw new BadRequestException(`La date doit être comprise entre le ${ex.dateDebut} et le ${ex.dateFin}`);
    }
    const numeros = [...new Set(saisie.lignes.map((l) => l.compte))];
    const trouves = await tx
      .select({ numero: comptes.numero })
      .from(comptes)
      .where(and(inArray(comptes.numero, numeros), eq(comptes.actif, true)));
    const inconnus = numeros.filter((n) => !trouves.some((t) => t.numero === n));
    if (inconnus.length) throw new BadRequestException(`Compte(s) inconnu(s) ou inactif(s) : ${inconnus.join(', ')}`);
  }

  private async ecrireLignes(tx: Tx, ecritureId: string, lignes: Ligne[]): Promise<void> {
    await tx.insert(lignesEcriture).values(
      lignes.map((l, position) => ({
        ecritureId,
        position,
        compteNumero: l.compte,
        debitCentimes: l.debit,
        creditCentimes: l.credit,
      })),
    );
  }

  private async tracer(tx: Tx, action: string, entiteId: string, details?: Record<string, unknown>): Promise<void> {
    // acteur : à renseigner avec le membre connecté quand l'authentification sera en place.
    await tx.insert(journalModifications).values({ action, entite: 'ecriture', entiteId, details });
  }

  private async avecLignes(db: Database | Tx, liste: (typeof ecritures.$inferSelect)[]): Promise<EcritureVue[]> {
    if (!liste.length) return [];
    const lignes = await db
      .select({
        ecritureId: lignesEcriture.ecritureId,
        compte: lignesEcriture.compteNumero,
        libelleCompte: comptes.libelle,
        debit: lignesEcriture.debitCentimes,
        credit: lignesEcriture.creditCentimes,
      })
      .from(lignesEcriture)
      .innerJoin(comptes, eq(comptes.numero, lignesEcriture.compteNumero))
      .where(inArray(lignesEcriture.ecritureId, liste.map((e) => e.id)))
      .orderBy(asc(lignesEcriture.position));
    return liste.map((e) => {
      const propres = lignes
        .filter((l) => l.ecritureId === e.id)
        .map(({ compte, libelleCompte, debit, credit }) => ({ compte, libelleCompte, debit, credit }));
      const total = totalDebit(propres);
      return {
        id: e.id,
        exerciceId: e.exerciceId,
        numero: e.numero,
        date: e.date,
        journal: e.journal,
        libelle: e.libelle,
        statut: e.statut,
        contrePassationDe: e.contrePassationDe,
        totalCentimes: total,
        validationRequise: niveauValidation(total, this.env.SEUIL_VALIDATION_PRESIDENT_CENTIMES),
        lignes: propres,
        creeLe: e.creeLe,
        modifieLe: e.modifieLe,
        valideeLe: e.valideeLe,
      };
    });
  }
}
