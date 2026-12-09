# Déploiement sur Coolify

Toute la pile tourne sur le serveur Coolify de l'association, depuis `docker-compose.coolify.yml` (à la racine) :
site (`web`), API (`api`, jamais publiée sur Internet), PostgreSQL 17, Mailpit (boîte de test) et Umami
(mesure d'audience, avec sa base `umami-db` et sa purge quotidienne `umami-purge`).
Le même fichier sert au dev, à la recette et à la production : seules les variables changent.

| Déclencheur | Environnement GitHub | Exemple de domaine |
|---|---|---|
| push sur `main` | `dev` | `https://dev.re2t.fr` |
| tag `vX.Y.Z` sur un commit de `main` | `recette` | `https://recette.re2t.fr` |
| push sur `master` | `production` | `https://re2t.fr` |

Chaque déploiement passe d'abord par la CI (`.github/workflows/ci.yml` : types, lint, tests, tests de bout en bout,
images Docker). Si elle est verte, `.github/workflows/deploy-re2t.yml` fixe dans Coolify le commit exact à construire,
lance le déploiement, attend sa fin, puis vérifie l'adresse de santé (`/sante`).

## Première mise en place (une fois par environnement)

### Dans Coolify

1. Vérifier que l'application GitHub de Coolify a accès au dépôt privé `association-re2t`
   (GitHub → Settings → Applications → l'appli Coolify → Repository access).
2. Créer une ressource **Docker Compose** depuis ce dépôt, branche `main`, fichier `docker-compose.coolify.yml`.
3. Coolify génère seul les mots de passe (`SERVICE_PASSWORD_*`, `SERVICE_USER_*`).
   **Sauvegarder `SERVICE_PASSWORD_64_CLECHIFFREMENT`** dans un coffre : sans elle, chaque membre doit
   reconfigurer sa double authentification.
4. Renseigner les domaines :
   - service `web` : le domaine du site, par exemple `https://dev.re2t.fr` ;
   - service `mailpit` (facultatif) : par exemple `https://mail.dev.re2t.fr`, protégé par les identifiants
     `SERVICE_USER_MAILPIT` / `SERVICE_PASSWORD_MAILPIT` ;
   - service `umami` : en **production seulement**, `https://stats.re2t.fr` (tableau de bord de la mesure d'audience) ;
   - service `api` : **aucun domaine**.
5. E-mails : dans **tous les environnements** (dev et recette compris), ils partent du compte
   `ne-pas-repondre@re2t.fr` : `SMTP_URL` = `smtps://ne-pas-repondre%40re2t.fr:<mot de passe>@<serveur SMTP>:465`
   (le `@` de l'identifiant s'écrit `%40`), `MAIL_FROM` laissé par défaut (`RE2T <ne-pas-repondre@re2t.fr>`).
   Sans `SMTP_URL`, les e-mails restent dans Mailpit.
   Autre variable facultative : `SEUIL_VALIDATION_PRESIDENT_CENTIMES` (défaut 100 000 = 1 000 €).
6. Désactiver **Auto Deploy** (c'est GitHub qui déclenche, après la CI).
7. Noter l'**UUID** de la ressource (dans son adresse Coolify).
8. Keys & Tokens → API tokens : créer un jeton avec les permissions **read**, **write** et **deploy**
   (le workflow fixe le commit à déployer sur la ressource, puis lance le déploiement).

### Dans GitHub (Settings → Environments → `dev`, `recette`, `production`)

Variables :
- `COOLIFY_API_URL` : `https://<serveur coolify>/api/v1`
- `COOLIFY_APPLICATION_UUID` : l'UUID de la ressource de cet environnement
- `RE2T_HEALTH_URL` : `https://<domaine du site>/sante`

Secret, à saisir soi-même (jamais dans le dépôt, un ticket ou une conversation) :

```sh
gh secret set COOLIFY_TOKEN --env dev --repo GlessmerPhilippeRe2t/association-re2t
```

### Mesure d'audience (Umami)

Le site compte les visites des pages publiques sans cookie ni script extérieur : le navigateur envoie chaque page vue
au site (`/visite`), qui la relaie à Umami par le réseau interne avec l'adresse IP du visiteur (pour le pays et les
visiteurs uniques ; Umami ne la conserve pas). L'espace de gestion n'est pas mesuré. Le service `umami-purge` efface
chaque jour les visites de plus de 25 mois (recommandation CNIL pour une mesure exemptée de consentement).

**Seule la production (re2t.fr, www.re2t.fr) est mesurée** (`apps/web/src/lib/audience.ts`) : en dev et en recette,
ne renseigner ni domaine `umami` ni `UMAMI_WEBSITE_ID` (Umami y tourne à vide).

En production, après le premier déploiement :

1. Ouvrir le domaine du service `umami`, se connecter avec `admin` / `umami` et **changer aussitôt ce mot de passe**
   (Paramètres → Profil). Créer ensuite un compte par membre du bureau qui doit consulter les statistiques.
2. Paramètres → Sites web → Ajouter : nom `re2t.fr`, domaine du site. Copier l'**identifiant du site** (UUID).
3. Dans Coolify, variable `UMAMI_WEBSITE_ID` = cet identifiant, puis redéployer. Sans elle, aucune visite n'est comptée.

### Premier président

Après le premier déploiement, dans le terminal Coolify du conteneur `api` :

```sh
node dist/identite/president.js --email prenom.nom@re2t.fr --prenom Prénom --nom NOM
```

La commande affiche un lien de connexion (valable 1 heure) et l'envoie par e-mail. Le président invite ensuite
les autres membres depuis « Membres et accès ».

## À savoir

- Les migrations et les données de référence (plan comptable, exercice) s'appliquent à chaque démarrage de l'API.
- `/sante` (site) vérifie le site, l'API et la base : `{"statut":"ok","site":"ok","api":"ok"}`.
- Sauvegardes planifiées de PostgreSQL (Coolify), chiffrées, vers un second lieu en UE : à mettre en place
  avant toute donnée réelle.
