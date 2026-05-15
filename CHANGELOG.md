# Vigies — Journal des modifications

## Description du projet

**Vigies** est une application web de gestion des maraudes sociales, destinée aux équipes intervenant auprès de personnes en situation de précarité.

Elle centralise deux types d'activités :
- **Les maraudes** (sorties de terrain) : suivi des rencontres, besoins identifiés, services fournis lors des sorties en rue
- **Le centre d'accueil** : gestion des venues au centre, suivi des demandes et actions entreprises

Pour chaque personne suivie, l'application permet d'ouvrir un **suivi social structuré** (logement, santé, budget, enfance) et de tracer les **actions sociales ponctuelles** (appel 115, demande DALO, orientation SIAO, etc.). Des statistiques consolidées mesurent la progression vers le logement stable.

**Stack technique :** Next.js 16 (App Router) · React 19 · Prisma 5 + PostgreSQL · Zod · Tailwind CSS 4 · Radix UI

---

## Features implémentées

### Modèle de données (Prisma + PostgreSQL)

**Modèles :**
- `Person` — identité (prénom, nom, alias, description), genre, tranche d'âge, catégorie nationalité
- `SocialProfile` — profil social (situation familiale, type de logement, ressources, état de santé)
- `Maraude` — sortie de terrain (date, horaires, équipe, véhicule, itinéraire, notes)
- `MaraudePresence` — rencontre lors d'une maraude (localisation, besoins, services, orientation, observations)
- `CenterVisit` — venue au centre (date, objet de la demande, action prise, articles distribués, staff)
- `SocialFollowUp` — suivi social global (habitat initial, résultat logement, dates ouverture/clôture)
- `SocialFollowUpSante` — section santé (CPAM, AME, MDPH, addiction, vaccination)
- `SocialFollowUpLogement` — section logement (SIAO, DALO, ASLL, habitat adapté)
- `SocialFollowUpBudget` — section budget (banque, BDF, CAF, Pôle Emploi, RSA)
- `SocialFollowUpEnfance` — section enfance (placement, mesure éducative)
- `SocialAction` — action sociale ponctuelle (type, description, résultat, prochaine étape)

**Enums :** `Gender`, `AgeRange`, `NationalityCategory`, `FamilySituation`, `HousingType`, `ResourcesType`, `HealthStatus`, `HabitatType`, `HousingResult`, `ThematicStatus`, `ActionType`

### API REST (Next.js Route Handlers)

| Ressource | Endpoints |
|---|---|
| Personnes | `GET/POST /api/persons` · `GET/PATCH/DELETE /api/persons/[id]` · `GET /api/persons/search` |
| Profil social | `GET/PUT/DELETE /api/persons/[id]/social-profile` |
| Suivi social | `GET/POST/PATCH /api/persons/[id]/social-follow-up` · `POST /close` · `PUT /sante /logement /budget /enfance` |
| Maraudes | `GET/POST /api/maraudes` · `GET/PATCH/DELETE /api/maraudes/[id]` |
| Présences maraude | `POST /api/presences` · `GET/PATCH/DELETE /api/presences/[id]` · `GET /api/presences/stats/by-month` |
| Venues centre | `GET/POST /api/center-visits` · `GET/PATCH/DELETE /api/center-visits/[id]` |
| Actions sociales | `GET/POST /api/social-actions` · `GET/PATCH/DELETE /api/social-actions/[id]` |
| Statistiques | `GET /api/stats?year=YYYY` |

Toutes les routes utilisent la validation Zod et une gestion d'erreurs centralisée (`handleError`).

### Services métier (lib/services/)

- `PersonService` — CRUD + recherche full-text (prénom, nom, alias)
- `MaraudeService` — CRUD + liste avec compteur de présences
- `MaraudePresenceService` — création avec option personne inline, unicité maraude+personne garantie par transaction
- `CenterVisitService` — création avec option personne inline, liste filtrée par personne
- `SocialActionService` — CRUD + filtrage par personne et type d'action
- `SocialFollowUpService` — gestion du suivi global + upsert des 4 sections thématiques + clôture avec résultat
- `SocialProfileService` — upsert profil social
- `StatsService` — statistiques consolidées : activité mensuelle, répartition par thème, progression logement, fréquence des actions

### Pages UI

- `/` — Tableau de bord : stats hebdomadaires, venues du jour, raccourcis
- `/accueil` — Gestion des venues du centre : recherche, liste du jour, ajout
- `/accueil/ajout` — Formulaire d'ajout d'une venue au centre
- `/personnes` — Liste des personnes suivies avec recherche
- `/personnes/[id]` — Fiche personne : profil, historique venues, suivi social
- `/maraudes` — Liste des maraudes passées
- `/maraude/nouvelle` — Formulaire de création d'une maraude
- `/maraude/en-cours` — Interface de saisie live pendant une maraude
- `/statistiques` — Dashboard : graphiques mensuels, répartition zone, stats logement

> Note : les pages utilisent encore en partie des données mock (`lib/data.ts`). La connexion progressive au backend réel est en cours.

---

## Changelog

### 2026-05-15 — Migration vers Prisma 7

**Upgrade Prisma 5 → 7**

- Migration de `prisma` et `@prisma/client` de `^5.22.0` vers `^7.8.0`
- Nouveau fichier `prisma.config.ts` : configuration centralisée (schéma, migrations, datasource) — remplace `url = env("DATABASE_URL")` dans `schema.prisma` (incompatible Prisma 7)
- `lib/prisma.ts` : adoption du driver-based client via `PrismaPg` adapter (`@prisma/adapter-pg`)

**Refactoring : suppression du module suivi social**

- Suppression des routes `/api/persons/[id]/social-follow-up/*` (sante, logement, budget, enfance, close) et `/api/persons/[id]/social-profile`
- Suppression des services `SocialFollowUpService` et `SocialProfileService`
- Suppression des schémas Zod `social-follow-up.schema.ts` et `social-profile.schema.ts`
- `PersonService` : retrait des `include: { social_profile: true }` (module supprimé)
- `StatsService` : ajout de `getActionStats` pour les statistiques par type d'action
- `lib/types.ts` : remplacement des anciens enums Prisma (`Gender`, `AgeRange`, `NationalityCategory`, etc.) par les nouveaux enums français et les nouveaux types `SuiviMaraude*`

---

### 2026-05-15 — Nouveau module : suivi maraude structuré

**Refonte du schéma Prisma**

- Remplacement du modèle de suivi social générique par un schéma de suivi maraude structuré
- Nouveaux modèles :
  - `SuiviMaraude` — suivi global rattaché à une maraude
  - `SuiviMaraudePersonne` — suivi individuel par personne lors d'une maraude
  - `SuiviMaraudeSituationInitiale` — situation initiale de la personne (logement, ressources, santé, etc.)
  - `SuiviMaraudeSituationFinale` — situation finale / résultats de l'intervention
- 21 nouveaux enums (nomenclature française) : `Sexe`, `TrancheAge`, `Origine`, `MesureType`, `SituationFamiliale`, `MesureEnfant`, `HabitatInitial`, `ZoneStationnement`, `RessourceType`, `AccesDroits`, `AccesSoins`, `PreventionSante`, `AsllProjet`, `AsllAcces`, `AsllMaintien`, `MediationTiers`, `MediationFinalite`, `MesureBudget`, `InsertionOrientation`, `InsertionAide`, `LogementFinal`
- Migration SQL `20260515175944_suivi_maraude` appliquée

---

### 2026-05-15 — État initial documenté

**Mise en place du projet complet**

- Initialisation Next.js 16 (App Router) avec Prisma 5 + PostgreSQL
- Schéma Prisma complet : 10 modèles, 11 enums
- API REST complète : 28 endpoints sur 7 ressources
- Couche services avec logique métier isolée
- Validation Zod sur toutes les routes (7 fichiers de schémas)
- 9 pages UI (données mock partielles)

**Corrections techniques**
- Résolution du conflit de routes dynamiques Next.js : fusion de `[personId]/` dans `[id]/` sous `app/api/persons/`
- Ajout de `url = env("DATABASE_URL")` dans `prisma/schema.prisma` (temporaire pour la génération du client v5) puis régénération du client Prisma
- Correction du `tsconfig.json` : exclusion de `.next/dev` pour éviter les erreurs du validator auto-généré hors serveur de dev
- Script `tsc` patché pour synchroniser `.next/dev/types/routes.d.ts` avant chaque vérification TypeScript
