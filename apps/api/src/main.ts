import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import { ENV } from './config/config.module.js';
import type { Env } from './config/env.js';

/** Clé d'exemple de .env.example : refusée en production. */
const CLE_FACTICE = 'ZGV2LXJlMnQtY2xlLWZhY3RpY2UtMzItb2N0ZXRzISE=';

// En local : charge .env (sans écraser les variables déjà définies). En production, Coolify fournit les variables.
if (existsSync('.env')) process.loadEnvFile('.env');

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const env = app.get<Env>(ENV);
  if (env.NODE_ENV === 'production' && (env.CLE_CHIFFREMENT === CLE_FACTICE || !env.WEB_URL.startsWith('https://'))) {
    // Garde-fou : jamais la clé d'exemple de .env.example, et des liens de connexion en HTTPS uniquement.
    throw new Error('Démarrage en production refusé : CLE_CHIFFREMENT propre et WEB_URL en https:// obligatoires.');
  }

  app.useLogger(app.get(Logger));
  app.use(helmet());
  app.enableCors({ origin: env.CORS_ORIGINS, credentials: true });
  app.setGlobalPrefix('v1', { exclude: ['health/live', 'health/ready'] });
  app.enableShutdownHooks();

  const openApi = new DocumentBuilder()
    .setTitle('API RE2T')
    .setDescription(
      "API de l'association RE2T : module Identité (connexion, double authentification, membres) et module Association " +
        '(trésorerie). Montants en centimes. Jeton de session dans « Authorization: Bearer … ».',
    )
    .addBearerAuth()
    .setVersion('0.1.0')
    .build();
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, openApi));

  // L'API n'est appelée que par le serveur du site (re2t.fr/espace) : machine locale, ou réseau interne Docker.
  // Elle n'est jamais publiée sur Internet.
  await app.listen(env.PORT, env.HOST);
}

void bootstrap();
