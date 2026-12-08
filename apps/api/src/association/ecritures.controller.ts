import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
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
  @ApiOperation({ summary: 'Saisir une écriture (en brouillon). Montants en centimes.' })
  creer(@Body(new ZodValidationPipe(ecritureSchema)) saisie: EcritureSaisie) {
    return this.ecritures.creer(saisie);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Modifier une écriture non validée' })
  modifier(
    @Param('id', new ZodValidationPipe(idSchema)) id: string,
    @Body(new ZodValidationPipe(ecritureSchema)) saisie: EcritureSaisie,
  ) {
    return this.ecritures.modifier(id, saisie);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Supprimer un brouillon' })
  async supprimer(@Param('id', new ZodValidationPipe(idSchema)) id: string): Promise<void> {
    await this.ecritures.supprimer(id);
  }

  @Post(':id/soumettre')
  @HttpCode(200)
  @ApiOperation({ summary: 'Brouillon → à valider' })
  soumettre(@Param('id', new ZodValidationPipe(idSchema)) id: string) {
    return this.ecritures.soumettre(id);
  }

  @Post(':id/valider')
  @HttpCode(200)
  @ApiOperation({ summary: 'À valider → validée (numéro de pièce attribué, écriture figée)' })
  valider(@Param('id', new ZodValidationPipe(idSchema)) id: string) {
    return this.ecritures.valider(id);
  }

  @Post(':id/contre-passer')
  @ApiOperation({ summary: "Créer en brouillon l'écriture inverse d'une écriture validée" })
  contrePasser(
    @Param('id', new ZodValidationPipe(idSchema)) id: string,
    @Body(new ZodValidationPipe(contrePassationSchema)) corps: { date: string },
  ) {
    return this.ecritures.contrePasser(id, corps.date);
  }
}
