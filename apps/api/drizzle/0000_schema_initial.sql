CREATE TYPE "public"."journal" AS ENUM('BQ', 'CA', 'OD');--> statement-breakpoint
CREATE TYPE "public"."statut_ecriture" AS ENUM('brouillon', 'a_valider', 'validee');--> statement-breakpoint
CREATE TYPE "public"."statut_exercice" AS ENUM('ouvert', 'cloture');--> statement-breakpoint
CREATE TABLE "comptes" (
	"numero" varchar(10) PRIMARY KEY NOT NULL,
	"libelle" varchar(120) NOT NULL,
	"classe" smallint NOT NULL,
	"actif" boolean DEFAULT true NOT NULL,
	CONSTRAINT "comptes_classe_check" CHECK ("comptes"."classe" between 1 and 8),
	CONSTRAINT "comptes_numero_check" CHECK ("comptes"."numero" ~ '^[1-8][0-9]*$')
);
--> statement-breakpoint
CREATE TABLE "ecritures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"exercice_id" uuid NOT NULL,
	"numero" integer,
	"date" date NOT NULL,
	"journal" "journal" NOT NULL,
	"libelle" varchar(200) NOT NULL,
	"statut" "statut_ecriture" DEFAULT 'brouillon' NOT NULL,
	"contre_passation_de" uuid,
	"validee_le" timestamp with time zone,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"modifie_le" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ecritures_numero_validee_check" CHECK (("ecritures"."statut" = 'validee') = ("ecritures"."numero" is not null and "ecritures"."validee_le" is not null))
);
--> statement-breakpoint
CREATE TABLE "exercices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"libelle" varchar(60) NOT NULL,
	"date_debut" date NOT NULL,
	"date_fin" date NOT NULL,
	"statut" "statut_exercice" DEFAULT 'ouvert' NOT NULL,
	"cloture_le" timestamp with time zone,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"modifie_le" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exercices_dates_check" CHECK ("exercices"."date_fin" > "exercices"."date_debut")
);
--> statement-breakpoint
CREATE TABLE "journal_modifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"horodatage" timestamp with time zone DEFAULT now() NOT NULL,
	"acteur" varchar(120),
	"action" varchar(40) NOT NULL,
	"entite" varchar(40) NOT NULL,
	"entite_id" uuid NOT NULL,
	"details" jsonb
);
--> statement-breakpoint
CREATE TABLE "lignes_ecriture" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ecriture_id" uuid NOT NULL,
	"position" smallint NOT NULL,
	"compte_numero" varchar(10) NOT NULL,
	"debit_centimes" bigint DEFAULT 0 NOT NULL,
	"credit_centimes" bigint DEFAULT 0 NOT NULL,
	CONSTRAINT "lignes_ecriture_sens_check" CHECK (("lignes_ecriture"."debit_centimes" > 0 and "lignes_ecriture"."credit_centimes" = 0) or ("lignes_ecriture"."credit_centimes" > 0 and "lignes_ecriture"."debit_centimes" = 0))
);
--> statement-breakpoint
ALTER TABLE "ecritures" ADD CONSTRAINT "ecritures_exercice_id_exercices_id_fk" FOREIGN KEY ("exercice_id") REFERENCES "public"."exercices"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ecritures" ADD CONSTRAINT "ecritures_contre_passation_de_ecritures_id_fk" FOREIGN KEY ("contre_passation_de") REFERENCES "public"."ecritures"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lignes_ecriture" ADD CONSTRAINT "lignes_ecriture_ecriture_id_ecritures_id_fk" FOREIGN KEY ("ecriture_id") REFERENCES "public"."ecritures"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lignes_ecriture" ADD CONSTRAINT "lignes_ecriture_compte_numero_comptes_numero_fk" FOREIGN KEY ("compte_numero") REFERENCES "public"."comptes"("numero") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ecritures_exercice_numero_unique" ON "ecritures" USING btree ("exercice_id","numero");--> statement-breakpoint
CREATE INDEX "ecritures_exercice_date_idx" ON "ecritures" USING btree ("exercice_id","date");--> statement-breakpoint
CREATE UNIQUE INDEX "exercices_libelle_unique" ON "exercices" USING btree ("libelle");--> statement-breakpoint
CREATE INDEX "journal_modifications_entite_idx" ON "journal_modifications" USING btree ("entite","entite_id");--> statement-breakpoint
CREATE UNIQUE INDEX "lignes_ecriture_position_unique" ON "lignes_ecriture" USING btree ("ecriture_id","position");--> statement-breakpoint
CREATE INDEX "lignes_ecriture_compte_idx" ON "lignes_ecriture" USING btree ("compte_numero");