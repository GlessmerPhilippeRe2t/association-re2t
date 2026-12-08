# re2t.fr — site de l'association RE2T

Site public de l'association RE2T et espace de gestion réservé (module trésorerie).
Décisions de référence : D-014 et D-015 (`knowledge/cadrage/`).

- **Pile :** Next.js 16 (App Router, TypeScript), Tailwind CSS 4, police Geist, couleurs de la charte RE2T.
- **Web uniquement** : pas d'application mobile pour l'espace association (D-015).
- **Aucun paiement sur re2t.fr** : les dons passent par la plateforme de dons (HelloAsso ?) et sont importés.

## Démarrer (Ubuntu / WSL)

```bash
cd ~/projets/association-re2t
npm install                    # à la racine : installe le site et l'API
npm run dev -w @re2t/web       # le site seul ; « npm run dev » lance site + API
```

Puis ouvrir http://localhost:3000 dans le navigateur Windows.

## Pages

| Adresse | Contenu |
| --- | --- |
| `/` | Accueil public (maquette « Proposition B ») : carrousel des 5 services, services, matériel, trois gestes, dons |
| `/espace/tresorerie` | Tableau de bord : trésorerie, budget voté et réalisé, dernières écritures, fonds dédiés, reçus |
| `/espace/tresorerie/livre` | Livre de comptes avec filtres (journal, statut, recherche) |
| `/espace/tresorerie/nouvelle-ecriture` | Saisie en partie double avec contrôle d'équilibre, reçu fiscal, seuil de validation |
| `/espace/tresorerie/roles` | Rôles et accès |

## Fichiers utiles

- `src/lib/tresorerie.ts` : plan comptable, écritures et budget **d'exemple** (fictifs). À remplacer par l'API RE2T
  (`/v1/association/...`, module Association, D-011).
- `src/app/globals.css` : couleurs de la charte et classes communes (`carte`, `btn-primaire`, `champ`…).
- `src/components/` : carrousel, menu de l'espace, livre de comptes, formulaire d'écriture.

## Reste à faire

- [ ] Authentification (module Identité, D-012) et double authentification obligatoire sur `/espace`.
- [ ] Brancher l'API : écritures, justificatifs (MinIO), reçus fiscaux (Cerfa 11580, envoi Brevo).
- [ ] Import HelloAsso et relevés bancaires, rapprochement.
- [ ] Exports FEC / Excel, rapport PDF pour le CA.
- [ ] Vraies photos, textes légaux, lien de la plateforme de dons, adresse et e-mail de contact.

## Aperçu en ligne

`./scripts/apercu.sh` génère dans `apercu/` une version statique (sans JavaScript) publiable comme page Claude.
