import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import type { Contexte } from '../identite/connexion.service.js';
import { ExigePermission, MembreConnecte } from '../identite/garde.js';
import { EcrituresService } from './ecritures.service.js';
import {
  ecritureSchema,
  filtresEcrituresSchema,
  idSchema,
  type EcritureSaisie,
  type FiltresEcritures,
} from './schemas.js';

const contrePassationSchema = z.object({ date: z.iso.date() });

@ApiTags('association · écritures')
@ApiBearerAuth()
@ExigePermission('tresorerie.livre')
@Controller('association/ecritures')
export class EcrituresController {
  constructor(private readonly ecritures: EcrituresService) {}

  @Get()
  @ApiOperation({ summary: 'Livre des écritures, filtrable par exercice, statut, journal et compte' })
  lister(@Query(new ZodValidationPipe(filtresEcrituresSchema)) f: FiltresEcritures) {
    return this.ecritures.lister(f);
  }

  @Get(':id')
  lire(@Param('id', new ZodValidationPipe(idSchema)) id: string) {
    return this.ecritures.lire(id);
  }

  @Post()
  @ExigePermission('tresorerie.saisir')
  @ApiOperation({ summary: 'Saisir une écriture (en brouillon). Montants en centimes.' })
  creer(@MembreConnecte() ctx: Contexte, @Body(new ZodValidationPipe(ecritureSchema)) saisie: EcritureSaisie) {
    return this.ecritures.creer(saisie, ctx);
  }

  @Put(':id')
  @ExigePermission('tresorerie.saisir')
  @ApiOperation({ summary: 'Modifier une écriture non validée' })
  modifier(
    @MembreConnecte() ctx: Contexte,
    @Param('id', new ZodValidationPipe(idSchema)) id: string,
    @Body(new ZodValidationPipe(ecritureSchema)) saisie: EcritureSaisie,
  ) {
    return this.ecritures.modifier(id, saisie, ctx);
  }

  @Delete(':id')
  @HttpCode(204)
  @ExigePermission('tresorerie.saisir')
  @ApiOperation({ summary: 'Supprimer un brouillon' })
  async supprimer(@MembreConnecte() ctx: Contexte, @Param('id', new ZodValidationPipe(idSchema)) id: string): Promise<void> {
    await this.ecritures.supprimer(id, ctx);
  }

  @Post(':id/soumettre')
  @HttpCode(200)
  @ExigePermission('tresorerie.saisir')
  @ApiOperation({ summary: 'Brouillon → à valider' })
  soumettre(@MembreConnecte() ctx: Contexte, @Param('id', new ZodValidationPipe(idSchema)) id: string) {
    return this.ecritures.soumettre(id, ctx);
  }

  @Post(':id/valider')
  @HttpCode(200)
  @ExigePermission('tresorerie.valider')
  @ApiOperation({
    summary: 'À valider → validée (numéro de pièce attribué, écriture figée). Trésorier ou adjoint sous le seuil, président au-delà ; jamais l’auteur.',
  })
  valider(@MembreConnecte() ctx: Contexte, @Param('id', new ZodValidationPipe(idSchema)) id: string) {
    return this.ecritures.valider(id, ctx);
  }

  @Post(':id/contre-passer')
  @ExigePermission('tresorerie.saisir')
  @ApiOperation({ summary: "Créer en brouillon l'écriture inverse d'une écriture validée" })
  contrePasser(
    @MembreConnecte() ctx: Contexte,
    @Param('id', new ZodValidationPipe(idSchema)) id: string,
    @Body(new ZodValidationPipe(contrePassationSchema)) corps: { date: string },
  ) {
    return this.ecritures.contrePasser(id, corps.date, ctx);
  }
}
