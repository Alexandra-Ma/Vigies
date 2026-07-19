# Personnes

## Rôle

Annuaire des personnes accompagnées : recherche, consultation et édition de la fiche, avec un **historique unifié** de toutes les interactions (maraudes, venues au centre, modifications de profil).

## Pages / routes

| Route | Fichier | Type | Rôle |
|---|---|---|---|
| `/personnes` | `app/(app)/personnes/page.tsx` | Client | Liste + recherche |
| `/personnes/[id]` | `app/(app)/personnes/[id]/page.tsx` (+ `PersonProfile.tsx`) | Server + Client | Fiche détaillée + historique |

## 1. Liste — `/personnes`

Compteur, champ de recherche unique (alias / prénom / nom), liste de cartes cliquables (avatar à initiales, libellé, ligne démographique sexe · âge · origine, description tronquée).

- **Données** : `GET /api/persons` au chargement ; recherche **debouncée 300 ms** vers `GET /api/persons/search?q=` (retour à `/api/persons` si vide). Services `person.service.listPersons()` / `searchPersons()`.
- **Recherche** : `contains` insensible à la casse sur les 3 champs, `take: 50` — **pas de fulltext natif**.
- **État** : BDD réelle.

> ⚠️ Écart de nommage : le type front `PersonItem` utilise `gender/age_range/nationality_category` alors que le modèle Prisma expose `sexe/tranche_age_id/origine`.

## 2. Détail — `/personnes/[id]`

**Server Component** avec accès Prisma direct (`Promise.all` de 4 requêtes) : `person.findUnique` (avec `rencontres` et `suivis_maraude`), `centerVisit.findMany`, `auditLog.findMany` (filtré `entity_type='Person'`), `trancheAge.findMany`.

- **Carte profil éditable** (`PersonProfile`, Client) : alias, prénom, nom, sexe perçu (H/F/?), tranche d'âge, origine, description physique, téléphone, email. L'édition passe par `PATCH /api/persons/[id]` → `person.service.updatePerson()`, qui **journalise le diff** dans `AuditLog`.
- **Historique fusionné** trié par date décroissante, de 3 types :
  - `maraude` — via les rencontres de la personne (badges prestations, note, lien vers le suivi associé s'il existe) ;
  - `centre` — via les venues au centre (prestations, note) ;
  - `profil` — via l'audit, avec le diff champ par champ (`from → to`).

- **État** : BDD réelle, **sauf le nom d'agent** : `DEFAULT_UTILISATEUR = 'Marianne Doe'` sert de repli pour les entrées maraude/centre (seul l'audit affiche le vrai `utilisateur_nom`).

## Modèle de données

`Person` ← `RencontrePersonne`/`Rencontre` (+ `Maraude`, `Zone`, `Prestation`), ← `CenterVisitPerson`/`CenterVisit` (+ `Prestation`), ← `SuiviMaraudePersonne`/`SuiviMaraude`, ← `AuditLog` (diff des modifications), `TrancheAge` (référentiel).

Enums : `Sexe { H, F }`, `Origine { NATIONALITE_FRANCAISE, UE, HORS_UE, ORIGINE_DEPARTEMENT, AUTRE_DEPARTEMENT }`.

## Règles métier / UX notables

- `personLabel()` : alias prioritaire, sinon prénom + nom, sinon « Inconnu·e ».
- Champs système (`id`, `created_at`, `updated_at`) exclus de l'affichage d'audit.
- Le lien « Suivi » d'une entrée maraude repose sur un mapping rencontre → suivi construit à la volée.
- `SocialAction` (modèle + `social-action.service.ts`) existe mais **n'est pas consommé** par cette page : l'historique repose sur rencontres / venues / audit uniquement.

## Fichiers clés

| Fichier | Rôle |
|---|---|
| `app/(app)/personnes/page.tsx` | Liste + recherche |
| `app/(app)/personnes/[id]/page.tsx` | Fiche + historique (Server) |
| `app/(app)/personnes/[id]/PersonProfile.tsx` | Édition inline (Client) |
| `lib/services/person.service.ts` | `listPersons`, `searchPersons`, `updatePerson` (+ audit) |
| `app/api/persons/route.ts`, `search/`, `[id]/` | Liste / recherche / CRUD |

## À faire / limites connues

- Aligner le nommage des champs personne entre l'API list et le typage front.
- Remplacer le repli `DEFAULT_UTILISATEUR` par l'agent réel des rencontres/venues.
- Recherche fulltext (actuellement `contains` limité à 50 résultats).
