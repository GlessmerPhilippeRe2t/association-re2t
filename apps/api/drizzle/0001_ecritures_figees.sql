-- Garde-fous comptables appliqués par la base elle-même, quel que soit le code qui l'appelle.

-- 1. Une écriture validée est figée (ni modifiée ni supprimée) ; on ne valide qu'une écriture équilibrée.
CREATE FUNCTION ecritures_garde() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  d bigint;
  c bigint;
BEGIN
  IF OLD.statut = 'validee' THEN
    RAISE EXCEPTION 'Écriture validée % : modification interdite (passer une contre-passation)', OLD.id
      USING ERRCODE = 'check_violation';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.statut = 'validee' THEN
    SELECT coalesce(sum(debit_centimes), 0), coalesce(sum(credit_centimes), 0) INTO d, c
      FROM lignes_ecriture WHERE ecriture_id = NEW.id;
    IF d = 0 OR d <> c THEN
      RAISE EXCEPTION 'Écriture % déséquilibrée (débit %, crédit %) : validation refusée', NEW.id, d, c
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER ecritures_garde BEFORE UPDATE OR DELETE ON ecritures
  FOR EACH ROW EXECUTE FUNCTION ecritures_garde();
--> statement-breakpoint
-- Une écriture ne naît jamais validée : elle passe par la validation (et donc par le contrôle d'équilibre).
CREATE FUNCTION ecritures_insertion_garde() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.statut = 'validee' THEN
    RAISE EXCEPTION 'Une écriture ne peut pas être créée directement validée' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER ecritures_insertion_garde BEFORE INSERT ON ecritures
  FOR EACH ROW EXECUTE FUNCTION ecritures_insertion_garde();
--> statement-breakpoint
-- 2. Les lignes d'une écriture validée sont figées elles aussi.
CREATE FUNCTION lignes_ecriture_garde() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  cible uuid := CASE WHEN TG_OP = 'INSERT' THEN NEW.ecriture_id ELSE OLD.ecriture_id END;
BEGIN
  IF EXISTS (SELECT 1 FROM ecritures WHERE id = cible AND statut = 'validee') THEN
    RAISE EXCEPTION 'Lignes de l''écriture validée % : modification interdite', cible
      USING ERRCODE = 'check_violation';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER lignes_ecriture_garde BEFORE INSERT OR UPDATE OR DELETE ON lignes_ecriture
  FOR EACH ROW EXECUTE FUNCTION lignes_ecriture_garde();
--> statement-breakpoint
-- 3. Le journal des modifications ne s'écrit qu'en ajout.
CREATE FUNCTION journal_modifications_garde() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Le journal des modifications ne peut être ni modifié ni effacé' USING ERRCODE = 'check_violation';
END $$;
--> statement-breakpoint
CREATE TRIGGER journal_modifications_garde BEFORE UPDATE OR DELETE ON journal_modifications
  FOR EACH ROW EXECUTE FUNCTION journal_modifications_garde();
