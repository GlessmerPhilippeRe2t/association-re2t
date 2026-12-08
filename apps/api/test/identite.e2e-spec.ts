import type { INestApplication } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '../src/database/database.module.js';
import { membres, sessions } from '../src/database/schema.js';
import { totpAt } from '../src/identite/totp.js';
import { type BoiteDeTest, MOT_DE_PASSE, connecter, creerMembre, demarrer } from './aide.js';

describe('Identité (e2e)', () => {
  let app: INestApplication;
  let db: Database;
  let boite: BoiteDeTest;
  const api = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app, db, boite } = await demarrer());
  });

  afterAll(async () => {
    await app?.close();
  });

  it('protège toutes les routes par défaut, sauf la santé', async () => {
    await api().get('/health/ready').expect(200);
    await api().get('/v1/moi').expect(401);
    await api().get('/v1/membres').set('Authorization', 'Bearer inconnu').expect(401);
  });

  it('connexion par lien e-mail, puis configuration de la double authentification', async () => {
    const { email } = await creerMembre(db, 'bureau');
    await api().post('/v1/auth/lien').send({ email: email.toUpperCase() }).expect(202);
    const jeton = boite.dernierJeton(email);

    const ouverture = await api().post('/v1/auth/lien/verifier').send({ jeton, appareil: 'Firefox sur Linux' }).expect(200);
    expect(ouverture.body.etape).toBe('configurer_2fa');
    const auth = `Bearer ${ouverture.body.jeton}`;
    // Lien à usage unique.
    await api().post('/v1/auth/lien/verifier').send({ jeton }).expect(401);

    // Sans second facteur : seul le profil (étape) répond.
    const profil = await api().get('/v1/moi').set('Authorization', auth).expect(200);
    expect(profil.body).toMatchObject({ etape: 'configurer_2fa', role: 'bureau', statut: 'actif' });
    const bloque = await api().get('/v1/association/comptes').set('Authorization', auth).expect(403);
    expect(bloque.body.code).toBe('DOUBLE_AUTH_A_CONFIGURER');

    const { body: config } = await api().post('/v1/moi/2fa/preparer').set('Authorization', auth).expect(200);
    expect(config.otpauthUri).toMatch(/^otpauth:\/\/totp\/RE2T:/);
    await api().post('/v1/moi/2fa/activer').set('Authorization', auth).send({ code: '000000' }).expect(400);
    const pas = Math.floor(Date.now() / 30_000);
    const { body: active } = await api().post('/v1/moi/2fa/activer').set('Authorization', auth).send({ code: totpAt(config.secret, pas) }).expect(200);
    expect(active.codesSecours).toHaveLength(10);

    await api().get('/v1/association/comptes').set('Authorization', auth).expect(200);
    const apres = await api().get('/v1/moi').set('Authorization', auth).expect(200);
    expect(apres.body).toMatchObject({ etape: 'connecte', doubleAuth: { active: true, codesSecoursRestants: 10 } });
    expect(apres.body.permissions).toContain('tresorerie.livre');
    expect(apres.body.permissions).not.toContain('membres.gerer');

    // Le secret n'est jamais stocké en clair.
    const [m] = await db.select().from(membres).where(eq(membres.email, email));
    expect(m!.totpSecret!.toString('utf8')).not.toContain(config.secret);
  });

  it('ne révèle pas si une adresse a accès', async () => {
    await api().post('/v1/auth/lien').send({ email: 'personne@re2t.test' }).expect(202);
    expect(boite.recus.some((c) => c.a === 'personne@re2t.test')).toBe(false);
    const inconnu = await api().post('/v1/auth/mot-de-passe').send({ email: 'personne@re2t.test', motDePasse: 'x' }).expect(401);
    const { email } = await creerMembre(db, 'ca');
    const mauvais = await api().post('/v1/auth/mot-de-passe').send({ email, motDePasse: 'x' }).expect(401);
    expect(inconnu.body.message).toBe(mauvais.body.message);
  });

  it('second facteur : code de l’appli une seule fois, codes de secours consommés', async () => {
    const { email } = await creerMembre(db, 'tresorier');
    const { secret, pas } = await connecter(app, email);

    const nouvelle = await api().post('/v1/auth/mot-de-passe').send({ email, motDePasse: MOT_DE_PASSE }).expect(200);
    expect(nouvelle.body.etape).toBe('verifier_2fa');
    const auth = `Bearer ${nouvelle.body.jeton}`;
    const bloque = await api().get('/v1/moi/sessions').set('Authorization', auth).expect(403);
    expect(bloque.body.code).toBe('DOUBLE_AUTH_REQUISE');
    // Le code déjà utilisé à l'activation est refusé (rejeu).
    await api().post('/v1/auth/2fa/verifier').set('Authorization', auth).send({ code: totpAt(secret, pas) }).expect(400);
    await api().post('/v1/auth/2fa/verifier').set('Authorization', auth).send({ code: totpAt(secret, pas + 1) }).expect(204);

    const { body: codes } = await api()
      .post('/v1/moi/2fa/codes-secours')
      .set('Authorization', auth)
      .send({ code: totpAt(secret, pas + 1) })
      .expect(400); // même pas : refusé
    expect(codes.message).toMatch(/incorrect/);

    // Code de secours sur une troisième session.
    const troisieme = await api().post('/v1/auth/mot-de-passe').send({ email, motDePasse: MOT_DE_PASSE }).expect(200);
    const auth3 = `Bearer ${troisieme.body.jeton}`;
    const [m] = await db.select({ id: membres.id }).from(membres).where(eq(membres.email, email));
    const secours = await db.execute(sql`select count(*)::int as n from codes_secours where membre_id = ${m!.id} and utilise_le is null`);
    expect(secours.rows[0]?.n).toBe(10);
    // Les codes en clair ne sont connus que du membre : on en régénère un jeu pour le test.
    await db.execute(sql`delete from codes_secours where membre_id = ${m!.id}`);
    const { empreinte } = await import('../src/identite/secrets.js');
    await db.execute(sql`insert into codes_secours (membre_id, empreinte) values (${m!.id}, ${empreinte('abcd2345')})`);
    await api().post('/v1/auth/2fa/verifier').set('Authorization', auth3).send({ code: 'ABCD-2345' }).expect(204);
    const quatrieme = await api().post('/v1/auth/mot-de-passe').send({ email, motDePasse: MOT_DE_PASSE }).expect(200);
    await api().post('/v1/auth/2fa/verifier').set('Authorization', `Bearer ${quatrieme.body.jeton}`).send({ code: 'abcd-2345' }).expect(400);
  });

  it('mes sessions : liste, fermeture, déconnexion', async () => {
    const { email } = await creerMembre(db, 'bureau');
    const { auth } = await connecter(app, email);
    const { body } = await api().get('/v1/moi/sessions').set('Authorization', auth).expect(200);
    expect(body).toHaveLength(1);
    expect(body[0].courante).toBe(true);

    await api().post('/v1/auth/deconnexion').set('Authorization', auth).expect(204);
    await api().get('/v1/moi').set('Authorization', auth).expect(401);
  });

  it('ferme une session inactive depuis plus de 2 heures', async () => {
    const { id, email } = await creerMembre(db, 'bureau');
    const { auth } = await connecter(app, email);
    await db.update(sessions).set({ derniereActiviteLe: new Date(Date.now() - 3 * 3_600_000) }).where(eq(sessions.membreId, id));
    await api().get('/v1/moi').set('Authorization', auth).expect(401);
  });

  it('changer de mot de passe exige le code de l’appli et ferme les autres sessions', async () => {
    const { email } = await creerMembre(db, 'tresorier');
    const { auth, secret, pas } = await connecter(app, email);
    const autre = await api().post('/v1/auth/mot-de-passe').send({ email, motDePasse: MOT_DE_PASSE }).expect(200);

    await api().put('/v1/moi/mot-de-passe').set('Authorization', auth).send({ motDePasse: 'court', code: totpAt(secret, pas + 1) }).expect(400);
    await api()
      .put('/v1/moi/mot-de-passe')
      .set('Authorization', auth)
      .send({ motDePasse: 'un-nouveau-mot-de-passe', code: totpAt(secret, pas + 1) })
      .expect(204);
    await api().get('/v1/moi').set('Authorization', `Bearer ${autre.body.jeton}`).expect(401);
    await api().get('/v1/moi').set('Authorization', auth).expect(200);
    await api().post('/v1/auth/mot-de-passe').send({ email, motDePasse: 'un-nouveau-mot-de-passe' }).expect(200);
  });

  describe('gestion des membres par le président', () => {
    let president: string;
    let presidentId: string;

    beforeAll(async () => {
      const p = await creerMembre(db, 'president');
      presidentId = p.id;
      president = (await connecter(app, p.email)).auth;
    });

    it('réservée au président', async () => {
      const { email } = await creerMembre(db, 'tresorier');
      const { auth } = await connecter(app, email);
      await api().get('/v1/membres').set('Authorization', auth).expect(403);
      await api().get('/v1/membres').set('Authorization', president).expect(200);
    });

    it('invitation : e-mail, acceptation par le lien, statut', async () => {
      const email = `invite-${Date.now()}@re2t.test`;
      const { body: invite } = await api()
        .post('/v1/membres')
        .set('Authorization', president)
        .send({ email, prenom: 'Nouvelle', nom: 'Membre', role: 'tresorier_adjoint' })
        .expect(201);
      expect(invite).toMatchObject({ statut: 'invite', libelleRole: 'Trésorier adjoint', motDePasseDefini: false });
      await api().post('/v1/membres').set('Authorization', president).send({ email, prenom: 'X', nom: 'Y', role: 'ca' }).expect(409);

      const recu = boite.recus.at(-1)!;
      expect(recu.sujet).toMatch(/Invitation/);
      expect(recu.texte).toContain('Trésorier adjoint');
      const ouverture = await api().post('/v1/auth/lien/verifier').send({ jeton: boite.dernierJeton(email) }).expect(200);
      expect(ouverture.body.etape).toBe('configurer_2fa');

      const { body: liste } = await api().get('/v1/membres').set('Authorization', president).expect(200);
      expect(liste.find((m: { email: string }) => m.email === email).statut).toBe('actif');
    });

    it('changer un rôle, retirer et rendre un accès', async () => {
      const cible = await creerMembre(db, 'bureau');
      const { auth } = await connecter(app, cible.email);

      const { body: modifie } = await api().patch(`/v1/membres/${cible.id}`).set('Authorization', president).send({ role: 'ca' }).expect(200);
      expect(modifie.role).toBe('ca');
      await api().get('/v1/association/ecritures').set('Authorization', auth).expect(403);

      await api().post(`/v1/membres/${cible.id}/desactiver`).set('Authorization', president).expect(200);
      await api().get('/v1/moi').set('Authorization', auth).expect(401);
      await api().post('/v1/auth/mot-de-passe').send({ email: cible.email, motDePasse: MOT_DE_PASSE }).expect(401);

      const { body: rendu } = await api().post(`/v1/membres/${cible.id}/reactiver`).set('Authorization', president).expect(200);
      expect(rendu.statut).toBe('actif');
      await api().post('/v1/auth/mot-de-passe').send({ email: cible.email, motDePasse: MOT_DE_PASSE }).expect(200);
    });

    it('réinitialise la double authentification d’un membre (téléphone perdu)', async () => {
      const cible = await creerMembre(db, 'tresorier');
      const { auth } = await connecter(app, cible.email);
      const { body } = await api().post(`/v1/membres/${cible.id}/reinitialiser-2fa`).set('Authorization', president).expect(200);
      expect(body.doubleAuthActive).toBe(false);
      await api().get('/v1/moi').set('Authorization', auth).expect(401);
      const ouverture = await api().post('/v1/auth/mot-de-passe').send({ email: cible.email, motDePasse: MOT_DE_PASSE }).expect(200);
      expect(ouverture.body.etape).toBe('configurer_2fa');
    });

    it('garde toujours un président et protège le président de lui-même', async () => {
      await api().patch(`/v1/membres/${presidentId}`).set('Authorization', president).send({ role: 'bureau' }).expect(400);
      await api().post(`/v1/membres/${presidentId}/desactiver`).set('Authorization', president).expect(400);
      await api().post(`/v1/membres/${presidentId}/reinitialiser-2fa`).set('Authorization', president).expect(400);
    });
  });
});
