import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, eq, isNull, ne, sql } from 'drizzle-orm';
import { tracer } from '../common/journal.js';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';
import { CourrielService } from '../courriel/courriel.service.js';
import { DB, type Database } from '../database/database.module.js';
import { jetonsConnexion, membres } from '../database/schema.js';
import { ConnexionService, type Contexte, type Etape } from './connexion.service.js';
import { courrielInvitation } from './courriels.js';
import { DoubleAuthService, type EtatDoubleAuth } from './double-auth.service.js';
import { LIBELLES_ROLES, PERMISSIONS, aLaPermission, type Permission, type Role } from './roles.js';
import type { InvitationSaisie, ModificationMembre, MotDePasseSaisi, ProfilSaisi } from './schemas.js';
import { hacherMotDePasse } from './secrets.js';

type Membre = typeof membres.$inferSelect;

export interface MembreVue {
  id: string;
  email: string;
  prenom: string;
  nom: string;
  role: Role;
  libelleRole: string;
  statut: 'invite' | 'actif' | 'desactive';
  doubleAuthActive: boolean;
  motDePasseDefini: boolean;
  derniereConnexionLe: Date | null;
  creeLe: Date;
}

export interface Profil extends MembreVue {
  etape: Etape;
  permissions: Permission[];
  doubleAuth: EtatDoubleAuth;
}

@Injectable()
export class MembresService {
  constructor(
    @Inject(ENV) private readonly env: Env,
    @Inject(DB) private readonly db: Database,
    private readonly connexion: ConnexionService,
    private readonly doubleAuth: DoubleAuthService,
    private readonly courriels: CourrielService,
  ) {}

  // --- Mon profil ---

  async profil(ctx: Contexte): Promise<Profil> {
    const m = await this.trouver(ctx.membreId);
    return {
      ...vue(m),
      etape: ctx.doubleAuth ? 'connecte' : ctx.totpActive ? 'verifier_2fa' : 'configurer_2fa',
      permissions: (Object.keys(PERMISSIONS) as Permission[]).filter((p) => aLaPermission(m.role, p)),
      doubleAuth: await this.doubleAuth.etat(m.id),
    };
  }

  async modifierProfil(ctx: Contexte, saisie: ProfilSaisi): Promise<Profil> {
    await this.db.update(membres).set(saisie).where(eq(membres.id, ctx.membreId));
    return this.profil(ctx);
  }

  /** Choisir ou changer son mot de passe : le code de l'appli est redemandé. Les autres sessions sont fermées. */
  async definirMotDePasse(ctx: Contexte, saisie: MotDePasseSaisi): Promise<void> {
    await this.doubleAuth.controlerCode(ctx.membreId, saisie.code);
    await this.db.update(membres).set({ motDePasse: await hacherMotDePasse(saisie.motDePasse) }).where(eq(membres.id, ctx.membreId));
    await this.connexion.fermerToutes(ctx.membreId, ctx.sessionId);
    await tracer(this.db, { acteur: ctx.membreId, action: 'mot_de_passe_modifie', entite: 'membre', entiteId: ctx.membreId });
  }

  /** Retirer son mot de passe : on ne se connecte plus que par lien e-mail. */
  async retirerMotDePasse(ctx: Contexte, code: string): Promise<void> {
    await this.doubleAuth.controlerCode(ctx.membreId, code);
    await this.db.update(membres).set({ motDePasse: null }).where(eq(membres.id, ctx.membreId));
    await tracer(this.db, { acteur: ctx.membreId, action: 'mot_de_passe_retire', entite: 'membre', entiteId: ctx.membreId });
  }

  // --- Gestion des membres (président) ---

  async lister(): Promise<MembreVue[]> {
    const lignes = await this.db.select().from(membres).orderBy(asc(membres.nom), asc(membres.prenom));
    return lignes.map(vue);
  }

  async inviter(ctx: Contexte, saisie: InvitationSaisie): Promise<MembreVue> {
    const existant = await this.db.query.membres.findFirst({ where: sql`lower(${membres.email}) = ${saisie.email}` });
    if (existant) {
      throw new ConflictException(
        existant.desactiveLe ? 'Cette adresse a déjà eu un accès, retiré depuis : réactivez-le.' : 'Cette adresse a déjà un accès.',
      );
    }
    const [m] = await this.db.insert(membres).values({ ...saisie, invitePar: ctx.membreId }).returning();
    await tracer(this.db, { acteur: ctx.membreId, action: 'invitation', entite: 'membre', entiteId: m!.id, details: { role: saisie.role } });
    await this.envoyerInvitation(ctx, m!);
    return vue(m!);
  }

  async renvoyerInvitation(ctx: Contexte, id: string): Promise<void> {
    const m = await this.trouver(id);
    if (m.desactiveLe) throw new ConflictException('Accès retiré : réactivez-le d’abord.');
    if (m.invitationAccepteeLe) throw new ConflictException('Invitation déjà acceptée : le membre peut se connecter.');
    await this.envoyerInvitation(ctx, m);
  }

  async modifier(ctx: Contexte, id: string, saisie: ModificationMembre): Promise<MembreVue> {
    const m = await this.trouver(id);
    if (saisie.role && saisie.role !== m.role) {
      if (id === ctx.membreId) throw new BadRequestException('Vous ne pouvez pas changer votre propre rôle.');
      if (m.role === 'president') await this.garderUnPresident(id);
    }
    const [maj] = await this.db.update(membres).set(saisie).where(eq(membres.id, id)).returning();
    if (saisie.role && saisie.role !== m.role) {
      await tracer(this.db, { acteur: ctx.membreId, action: 'changement_role', entite: 'membre', entiteId: id, details: { avant: m.role, apres: saisie.role } });
    }
    return vue(maj!);
  }

  /** Retire l'accès : sessions fermées, liens annulés. L'historique (écritures, journal) reste. */
  async desactiver(ctx: Contexte, id: string): Promise<MembreVue> {
    if (id === ctx.membreId) throw new BadRequestException('Vous ne pouvez pas retirer votre propre accès.');
    const m = await this.trouver(id);
    if (m.desactiveLe) return vue(m);
    if (m.role === 'president') await this.garderUnPresident(id);
    const [maj] = await this.db.update(membres).set({ desactiveLe: new Date() }).where(eq(membres.id, id)).returning();
    await this.db.update(jetonsConnexion).set({ utiliseLe: new Date() }).where(and(eq(jetonsConnexion.membreId, id), isNull(jetonsConnexion.utiliseLe)));
    await this.connexion.fermerToutes(id);
    await tracer(this.db, { acteur: ctx.membreId, action: 'desactivation', entite: 'membre', entiteId: id });
    return vue(maj!);
  }

  async reactiver(ctx: Contexte, id: string): Promise<MembreVue> {
    const m = await this.trouver(id);
    if (!m.desactiveLe) return vue(m);
    const [maj] = await this.db.update(membres).set({ desactiveLe: null }).where(eq(membres.id, id)).returning();
    await tracer(this.db, { acteur: ctx.membreId, action: 'reactivation', entite: 'membre', entiteId: id });
    if (!m.invitationAccepteeLe) await this.envoyerInvitation(ctx, maj!);
    return vue(maj!);
  }

  /** Téléphone perdu : le membre reconfigurera une appli à sa prochaine connexion. */
  async reinitialiserDoubleAuth(ctx: Contexte, id: string): Promise<MembreVue> {
    if (id === ctx.membreId) {
      throw new BadRequestException('Utilisez un de vos codes de secours ; un autre président peut aussi réinitialiser votre accès.');
    }
    await this.trouver(id);
    await this.doubleAuth.reinitialiser(id);
    await this.connexion.fermerToutes(id);
    await tracer(this.db, { acteur: ctx.membreId, action: 'double_auth_reinitialisee', entite: 'membre', entiteId: id });
    return vue(await this.trouver(id));
  }

  // --- Interne ---

  private async envoyerInvitation(ctx: Contexte, m: Membre): Promise<void> {
    const auteur = await this.trouver(ctx.membreId);
    const jeton = await this.connexion.creerJeton(m.id, 'invitation', this.env.INVITATION_JOURS * 86_400_000);
    await this.courriels.envoyer(
      courrielInvitation(m.email, m.prenom, `${auteur.prenom} ${auteur.nom}`, LIBELLES_ROLES[m.role], this.connexion.lien(jeton), this.env.INVITATION_JOURS),
    );
  }

  /** L'association doit toujours garder au moins un président actif, seul à pouvoir gérer les accès. */
  private async garderUnPresident(sauf: string): Promise<void> {
    const autres = await this.db
      .select({ id: membres.id })
      .from(membres)
      .where(and(eq(membres.role, 'president'), isNull(membres.desactiveLe), ne(membres.id, sauf)))
      .limit(1);
    if (!autres.length) throw new ConflictException('Il faut toujours au moins un président actif pour gérer les accès.');
  }

  private async trouver(id: string): Promise<Membre> {
    const m = await this.db.query.membres.findFirst({ where: eq(membres.id, id) });
    if (!m) throw new NotFoundException('Membre introuvable.');
    return m;
  }
}

function vue(m: Membre): MembreVue {
  return {
    id: m.id,
    email: m.email,
    prenom: m.prenom,
    nom: m.nom,
    role: m.role,
    libelleRole: LIBELLES_ROLES[m.role],
    statut: m.desactiveLe ? 'desactive' : m.invitationAccepteeLe ? 'actif' : 'invite',
    doubleAuthActive: !!m.totpActiveLe,
    motDePasseDefini: !!m.motDePasse,
    derniereConnexionLe: m.derniereConnexionLe,
    creeLe: m.creeLe,
  };
}
