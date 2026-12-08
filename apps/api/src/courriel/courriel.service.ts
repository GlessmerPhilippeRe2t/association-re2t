import { Inject, Injectable, Logger } from '@nestjs/common';
import nodemailer, { type Transporter } from 'nodemailer';
import { ENV } from '../config/config.module.js';
import type { Env } from '../config/env.js';

export interface Courriel {
  a: string;
  sujet: string;
  texte: string;
  html: string;
}

/** Envoi des e-mails transactionnels par SMTP (Mailpit en local, SMTP de re2t.fr en production). */
@Injectable()
export class CourrielService {
  private readonly logger = new Logger(CourrielService.name);
  private readonly transport: Transporter;
  private readonly de: string;

  constructor(@Inject(ENV) env: Env) {
    this.transport = nodemailer.createTransport(env.SMTP_URL);
    this.de = env.MAIL_FROM;
  }

  async envoyer(c: Courriel): Promise<void> {
    await this.transport.sendMail({ from: this.de, to: c.a, subject: c.sujet, text: c.texte, html: c.html });
    // RGPD : on ne journalise jamais l'adresse du destinataire.
    this.logger.log(`E-mail envoyé : ${c.sujet}`);
  }
}
