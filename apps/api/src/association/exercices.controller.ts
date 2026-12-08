import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import type { Contexte } from '../identite/connexion.service.js';
import { ExigePermission, MembreConnecte } from '../identite/garde.js';
import { ExercicesService } from './exercices.service.js';
import { balanceSchema, exerciceSchema, idSchema, type ExerciceSaisie } from './schemas.js';

@ApiTags('association · exercices')
@ApiBearerAuth()
@ExigePermission('tresorerie.consulter')
@Controller('association/exercices')
export class ExercicesController {
  constructor(private readonly exercices: ExercicesService) {}

  @Get()
  @ApiOperation({ summary: 'Exercices comptables, le plus récent en premier' })
  lister() {
    return this.exercices.lister();
  }

  @Post()
  @ExigePermission('tresorerie.saisir')
  @ApiOperation({ summary: 'Ouvrir un exercice' })
  creer(@MembreConnecte() ctx: Contexte, @Body(new ZodValidationPipe(exerciceSchema)) saisie: ExerciceSaisie) {
    return this.exercices.creer(saisie, ctx.membreId);
  }

  @Get(':id/balance')
  @ApiOperation({ summary: 'Balance des comptes de l’exercice (écritures validées, sauf inclureNonValidees=true)' })
  balance(
    @Param('id', new ZodValidationPipe(idSchema)) id: string,
    @Query(new ZodValidationPipe(balanceSchema)) q: { inclureNonValidees: boolean },
  ) {
    return this.exercices.balance(id, q.inclureNonValidees);
  }
}
