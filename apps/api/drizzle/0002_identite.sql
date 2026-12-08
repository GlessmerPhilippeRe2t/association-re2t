CREATE TYPE "public"."role_membre" AS ENUM('president', 'tresorier', 'tresorier_adjoint', 'bureau', 'ca');--> statement-breakpoint
CREATE TYPE "public"."type_jeton" AS ENUM('connexion', 'invitation');--> statement-breakpoint
CREATE TABLE "codes_secours" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"membre_id" uuid NOT NULL,
	"empreinte" varchar(64) NOT NULL,
	"utilise_le" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "jetons_connexion" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"membre_id" uuid NOT NULL,
	"type" "type_jeton" NOT NULL,
	"empreinte" varchar(64) NOT NULL,
	"expire_le" timestamp with time zone NOT NULL,
	"utilise_le" timestamp with time zone,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "membres" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(254) NOT NULL,
	"prenom" varchar(60) NOT NULL,
	"nom" varchar(60) NOT NULL,
	"role" "role_membre" NOT NULL,
	"mot_de_passe" varchar(200),
	"totp_secret" "bytea",
	"totp_active_le" timestamp with time zone,
	"totp_dernier_pas" integer,
	"invite_par" uuid,
	"invitation_acceptee_le" timestamp with time zone,
	"derniere_connexion_le" timestamp with time zone,
	"desactive_le" timestamp with time zone,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"modifie_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"membre_id" uuid NOT NULL,
	"empreinte" varchar(64) NOT NULL,
	"appareil" varchar(120),
	"double_auth_le" timestamp with time zone,
	"derniere_activite_le" timestamp with time zone DEFAULT now() NOT NULL,
	"expire_le" timestamp with time zone NOT NULL,
	"fermee_le" timestamp with time zone,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ecritures" ADD COLUMN "cree_par" uuid;--> statement-breakpoint
ALTER TABLE "ecritures" ADD COLUMN "validee_par" uuid;--> statement-breakpoint
ALTER TABLE "codes_secours" ADD CONSTRAINT "codes_secours_membre_id_membres_id_fk" FOREIGN KEY ("membre_id") REFERENCES "public"."membres"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jetons_connexion" ADD CONSTRAINT "jetons_connexion_membre_id_membres_id_fk" FOREIGN KEY ("membre_id") REFERENCES "public"."membres"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "membres" ADD CONSTRAINT "membres_invite_par_membres_id_fk" FOREIGN KEY ("invite_par") REFERENCES "public"."membres"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_membre_id_membres_id_fk" FOREIGN KEY ("membre_id") REFERENCES "public"."membres"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "codes_secours_membre_idx" ON "codes_secours" USING btree ("membre_id");--> statement-breakpoint
CREATE UNIQUE INDEX "jetons_connexion_empreinte_unique" ON "jetons_connexion" USING btree ("empreinte");--> statement-breakpoint
CREATE INDEX "jetons_connexion_membre_idx" ON "jetons_connexion" USING btree ("membre_id");--> statement-breakpoint
CREATE UNIQUE INDEX "membres_email_unique" ON "membres" USING btree (lower("email"));--> statement-breakpoint
CREATE UNIQUE INDEX "sessions_empreinte_unique" ON "sessions" USING btree ("empreinte");--> statement-breakpoint
CREATE INDEX "sessions_membre_idx" ON "sessions" USING btree ("membre_id");--> statement-breakpoint
ALTER TABLE "ecritures" ADD CONSTRAINT "ecritures_cree_par_membres_id_fk" FOREIGN KEY ("cree_par") REFERENCES "public"."membres"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ecritures" ADD CONSTRAINT "ecritures_validee_par_membres_id_fk" FOREIGN KEY ("validee_par") REFERENCES "public"."membres"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ecritures" ADD CONSTRAINT "ecritures_valideur_check" CHECK ("ecritures"."validee_par" is null or "ecritures"."cree_par" is null or "ecritures"."validee_par" <> "ecritures"."cree_par");