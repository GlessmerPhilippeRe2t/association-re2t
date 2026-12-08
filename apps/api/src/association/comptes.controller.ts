import { Controller, Get, Inject } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { asc } from 'drizzle-orm';
import { DB, type Database } from '../database/database.module.js';
import { comptes } from '../database/schema.js';
import { ExigePermission } from '../identite/garde.js';

@ApiTags('association · comptes')
@ApiBearerAuth()
@ExigePermission('tresorerie.consulter')
@Controller('association/comptes')
export class ComptesController {
  constructor(@Inject(DB) private readonly db: Database) {}

  @Get()
  @ApiOperation({ summary: 'Plan comptable' })
  lister() {
    return this.db.select().from(comptes).orderBy(asc(comptes.numero));
  }
}
