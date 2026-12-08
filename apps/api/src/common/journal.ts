import type { Database } from '../database/database.module.js';
import { journalModifications } from '../database/schema.js';

type Executeur = Pick<Database, 'insert'>;

export interface Trace {
  /** Membre à l'origine de l'action (son identifiant). */
  acteur: string | null;
  action: string;
  entite: 'ecriture' | 'exercice' | 'membre';
  entiteId: string;
  details?: Record<string, unknown>;
}

/** Ajoute une ligne au journal des modifications (qui ne s'écrit qu'en ajout, voir 0001_ecritures_figees.sql). */
export async function tracer(db: Executeur, t: Trace): Promise<void> {
  await db.insert(journalModifications).values(t);
}
