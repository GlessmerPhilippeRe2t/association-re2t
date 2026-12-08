import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { idSchema } from '../association/schemas.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import type { Contexte } from './connexion.service.js';
import { ExigePermission, MembreConnecte } from './garde.js';
import { MembresService, type MembreVue } from './membres.service.js';
import { invitationSchema, modificationMembreSchema, type InvitationSaisie, type ModificationMembre } from './schemas.js';

/** Gestion des accès à l'espace : réservée au président. */
@ApiTags('membres')
@ApiBearerAuth()
@ExigePermission('membres.gerer')
@Controller('membres')
export class MembresController {
  constructor(private readonly membres: MembresService) {}

  @Get()
  @ApiOperation({ summary: 'Membres ayant (ou ayant eu) accès à l’espace' })
  lister(): Promise<MembreVue[]> {
    return this.membres.lister();
  }

  @Post()
  @ApiOperation({ summary: 'Inviter un membre (e-mail d’invitation envoyé)' })
  inviter(@MembreConnecte() ctx: Contexte, @Body(new ZodValidationPipe(invitationSchema)) corps: InvitationSaisie): Promise<MembreVue> {
    return this.membres.inviter(ctx, corps);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier le nom ou le rôle d’un membre' })
  modifier(
    @MembreConnecte() ctx: Contexte,
    @Param('id', new ZodValidationPipe(idSchema)) id: string,
    @Body(new ZodValidationPipe(modificationMembreSchema)) corps: ModificationMembre,
  ): Promise<MembreVue> {
    return this.membres.modifier(ctx, id, corps);
  }

  @Post(':id/renvoyer-invitation')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Renvoyer l’e-mail d’invitation (l’ancien lien ne marche plus)' })
  async renvoyer(@MembreConnecte() ctx: Contexte, @Param('id', new ZodValidationPipe(idSchema)) id: string): Promise<void> {
    await this.membres.renvoyerInvitation(ctx, id);
  }

  @Post(':id/desactiver')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retirer l’accès (sessions fermées ; l’historique est conservé)' })
  desactiver(@MembreConnecte() ctx: Contexte, @Param('id', new ZodValidationPipe(idSchema)) id: string): Promise<MembreVue> {
    return this.membres.desactiver(ctx, id);
  }

  @Post(':id/reactiver')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rendre l’accès' })
  reactiver(@MembreConnecte() ctx: Contexte, @Param('id', new ZodValidationPipe(idSchema)) id: string): Promise<MembreVue> {
    return this.membres.reactiver(ctx, id);
  }

  @Post(':id/reinitialiser-2fa')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Téléphone perdu : le membre reconfigurera la double authentification' })
  reinitialiser(@MembreConnecte() ctx: Contexte, @Param('id', new ZodValidationPipe(idSchema)) id: string): Promise<MembreVue> {
    return this.membres.reinitialiserDoubleAuth(ctx, id);
  }
}
