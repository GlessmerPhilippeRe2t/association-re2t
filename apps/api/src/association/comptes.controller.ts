import { Controller, Get, Inject } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { asc } from 'drizzle-orm';
import { DB, type Database } from '../database/database.module.js';
import { comptes } from '../database/schema.js';

@ApiTags('association · comptes')
@Controller('association/comptes')
export class ComptesController {
  constructor(@Inject(DB) private readonly db: Database) {}

  @Get()
  @ApiOperation({ summary: 'Plan comptable' })
  lister() {
    return this.db.select().from(comptes).orderBy(asc(comptes.numero));
  }
}
