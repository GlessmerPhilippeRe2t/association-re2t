import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { idSchema } from '../association/schemas.js';
import { ConnexionService, type Contexte, type OuvertureSession, type SessionVue } from './connexion.service.js';
import { DoubleAuthService } from './double-auth.service.js';
import { MembreConnecte, Public, SansDoubleAuth } from './garde.js';
import { MembresService, type Profil } from './membres.service.js';
import {
  codeSchema,
  connexionMotDePasseSchema,
  demandeLienSchema,
  motDePasseSchema,
  profilSchema,
  verificationLienSchema,
  type CodeSaisi,
  type ConnexionMotDePasse,
  type DemandeLien,
  type MotDePasseSaisi,
  type ProfilSaisi,
  type VerificationLien,
} from './schemas.js';

@ApiTags('connexion')
@Controller('auth')
export class ConnexionController {
  constructor(
    private readonly connexion: ConnexionService,
    private readonly doubleAuth: DoubleAuthService,
  ) {}

  @Public()
  @Post('lien')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Envoie un lien de connexion par e-mail (même réponse si l’adresse est inconnue)' })
  async demanderLien(@Body(new ZodValidationPipe(demandeLienSchema)) corps: DemandeLien): Promise<{ statut: 'envoye' }> {
    await this.connexion.demanderLien(corps.email);
    return { statut: 'envoye' };
  }

  @Public()
  @Post('lien/verifier')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Échange un lien de connexion ou d’invitation contre une session (second facteur à confirmer)' })
  verifierLien(@Body(new ZodValidationPipe(verificationLienSchema)) corps: VerificationLien): Promise<OuvertureSession> {
    return this.connexion.verifierLien(corps.jeton, corps.appareil);
  }

  @Public()
  @Post('mot-de-passe')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Connexion par adresse et mot de passe (second facteur à confirmer)' })
  motDePasse(@Body(new ZodValidationPipe(connexionMotDePasseSchema)) corps: ConnexionMotDePasse): Promise<OuvertureSession> {
    return this.connexion.connecterParMotDePasse(corps.email, corps.motDePasse, corps.appareil);
  }

  @SansDoubleAuth()
  @ApiBearerAuth()
  @Post('2fa/verifier')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Confirme la session avec le code de l’appli ou un code de secours' })
  async verifier(@MembreConnecte() ctx: Contexte, @Body(new ZodValidationPipe(codeSchema)) corps: CodeSaisi): Promise<void> {
    await this.doubleAuth.verifier(ctx, corps.code);
  }

  @SansDoubleAuth()
  @ApiBearerAuth()
  @Post('deconnexion')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Ferme la session en cours' })
  async deconnexion(@MembreConnecte() ctx: Contexte): Promise<void> {
    await this.connexion.fermer(ctx.sessionId);
  }
}

@ApiTags('mon profil')
@ApiBearerAuth()
@Controller('moi')
export class MoiController {
  constructor(
    private readonly membres: MembresService,
    private readonly connexion: ConnexionService,
    private readonly doubleAuth: DoubleAuthService,
  ) {}

  @SansDoubleAuth()
  @Get()
  @ApiOperation({ summary: 'Mon profil, mes droits et l’étape de connexion en cours' })
  profil(@MembreConnecte() ctx: Contexte): Promise<Profil> {
    return this.membres.profil(ctx);
  }

  @Patch()
  @ApiOperation({ summary: 'Modifier mon prénom et mon nom' })
  modifier(@MembreConnecte() ctx: Contexte, @Body(new ZodValidationPipe(profilSchema)) corps: ProfilSaisi): Promise<Profil> {
    return this.membres.modifierProfil(ctx, corps);
  }

  @Put('mot-de-passe')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Choisir ou changer mon mot de passe (code de l’appli exigé ; mes autres sessions sont fermées)' })
  async motDePasse(@MembreConnecte() ctx: Contexte, @Body(new ZodValidationPipe(motDePasseSchema)) corps: MotDePasseSaisi): Promise<void> {
    await this.membres.definirMotDePasse(ctx, corps);
  }

  @Post('mot-de-passe/retirer')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Retirer mon mot de passe : connexion par lien e-mail seulement (code de l’appli exigé)' })
  async retirerMotDePasse(@MembreConnecte() ctx: Contexte, @Body(new ZodValidationPipe(codeSchema)) corps: CodeSaisi): Promise<void> {
    await this.membres.retirerMotDePasse(ctx, corps.code);
  }

  @SansDoubleAuth()
  @Post('2fa/preparer')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Configurer la double authentification : secret et adresse du QR code' })
  preparer(@MembreConnecte() ctx: Contexte): Promise<{ secret: string; otpauthUri: string }> {
    return this.doubleAuth.preparer(ctx.membreId);
  }

  @SansDoubleAuth()
  @Post('2fa/activer')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activer avec un premier code ; renvoie les codes de secours (une seule fois)' })
  activer(@MembreConnecte() ctx: Contexte, @Body(new ZodValidationPipe(codeSchema)) corps: CodeSaisi): Promise<{ codesSecours: string[] }> {
    return this.doubleAuth.activer(ctx, corps.code);
  }

  @Post('2fa/codes-secours')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Nouveaux codes de secours (les anciens ne marchent plus ; code de l’appli exigé)' })
  codesSecours(@MembreConnecte() ctx: Contexte, @Body(new ZodValidationPipe(codeSchema)) corps: CodeSaisi): Promise<{ codesSecours: string[] }> {
    return this.doubleAuth.regenererCodes(ctx, corps.code);
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Mes sessions ouvertes (appareils)' })
  sessions(@MembreConnecte() ctx: Contexte): Promise<SessionVue[]> {
    return this.connexion.lister(ctx);
  }

  @Delete('sessions/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Fermer une de mes sessions' })
  async fermerSession(@MembreConnecte() ctx: Contexte, @Param('id', new ZodValidationPipe(idSchema)) id: string): Promise<void> {
    await this.connexion.fermerUneDeMesSessions(ctx, id);
  }
}
