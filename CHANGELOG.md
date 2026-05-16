# Vigies — Journal des modifications

## Description du projet

**Vigies** est une application web de gestion des maraudes sociales, destinée aux équipes intervenant auprès de personnes en situation de précarité.

Elle centralise deux types d'activités :
- **Les maraudes** (sorties de terrain) : suivi des rencontres, besoins identifiés, services fournis lors des sorties en rue
- **Le centre d'accueil** : gestion des venues au centre, suivi des demandes et actions entreprises

Pour chaque personne suivie, l'application permet d'ouvrir un **suivi maraude structuré** (situation initiale et finale : logement, santé, budget, enfance, insertion) et de tracer les **actions sociales ponctuelles** (appel 115, demande DALO, orientation SIAO, etc.). Des statistiques consolidées mesurent la progression vers le logement stable.

**Stack technique :** Next.js 16 (App Router) · React 19 · Prisma 7 + PostgreSQL · Zod · Tailwind CSS 4 · Radix UI

---

## Features implémentées

### Modèle de données (Prisma + PostgreSQL)

**Modèles :**
- `Person` — identité (prénom, nom, alias, description), genre, tranche d'âge, catégorie nationalité
- `Maraude` — sortie de terrain (date, horaires, équipe, véhicule, itinéraire, notes)
- `MaraudePresence` — rencontre lors d'une maraude (localisation, besoins, services, orientation, observations)
- `CenterVisit` — venue au centre (date, objet de la demande, action prise, articles distribués, staff)
- `SocialAction` — action sociale ponctuelle (type, description, résultat, prochaine étape)
- `SuiviMaraude` — suivi global rattaché à une maraude (date_debut, date_sortie, notes, maraude_id)
- `SuiviMaraudePersonne` — suivi individuel par personne (sexe, tranche_age, origine, ressources[])
- `SuiviMaraudeSituationInitiale` — snapshot à l'ouverture (mesures, habitat, zones, composition familiale…)
- `SuiviMaraudeSituationFinale` — snapshot à la clôture (santé, logement ASLL, médiation, budget, insertion…)

**Enums (21, nomenclature française) :** `Sexe`, `TrancheAge`, `Origine`, `MesureType`, `SituationFamiliale`, `MesureEnfant`, `HabitatInitial`, `ZoneStationnement`, `RessourceType`, `AccesDroits`, `AccesSoins`, `PreventionSante`, `AsllProjet`, `AsllAcces`, `AsllMaintien`, `MediationTiers`, `MediationFinalite`, `MesureBudget`, `InsertionOrientation`, `InsertionAide`, `LogementFinal`

### API REST (Next.js Route Handlers)

| Ressource | Endpoints |
|---|---|
| Personnes | `GET/POST /api/persons` · `GET/PATCH/DELETE /api/persons/[id]` · `GET /api/persons/search` |
| Maraudes | `GET/POST /api/maraudes` · `GET/PATCH/DELETE /api/maraudes/[id]` |
| Présences maraude | `POST /api/presences` · `GET/PATCH/DELETE /api/presences/[id]` · `GET /api/presences/stats/by-month` |
| Venues centre | `GET/POST /api/center-visits` · `GET/PATCH/DELETE /api/center-visits/[id]` |
| Actions sociales | `GET/POST /api/social-actions` · `GET/PATCH/DELETE /api/social-actions/[id]` |
| Suivis maraude | `GET/POST /api/suivis` · `GET/PATCH/DELETE /api/suivis/[id]` |
| Suivis — situation | `PATCH /api/suivis/[id]/situation-initiale` · `PATCH /api/suivis/[id]/situation-finale` |
| Suivis — personnes | `PATCH/DELETE /api/suivis/[id]/personnes/[personId]` |
| Statistiques | `GET /api/stats?year=YYYY` |

Toutes les routes utilisent la validation Zod et une gestion d'erreurs centralisée (`handleError`).

### Services métier (lib/services/)

- `PersonService` — CRUD + recherche full-text (prénom, nom, alias)
- `MaraudeService` — CRUD + liste avec compteur de présences
- `MaraudePresenceService` — création avec option personne inline, unicité maraude+personne garantie par transaction
- `CenterVisitService` — création avec option personne inline, liste filtrée par personne
- `SocialActionService` — CRUD + filtrage par personne et type d'action
- `SuiviMaraudeService` — createSuivi, getSuivi, listSuivis, closeSuivi, upsertSituationInitiale/Finale, updatePersonne, removePersonne
- `StatsService` — statistiques consolidées : activité mensuelle, répartition par thème, progression logement, fréquence des actions

### Pages UI

- `/` — Tableau de bord : stats hebdomadaires, venues du jour, raccourcis
- `/accueil` — Gestion des venues du centre : recherche, liste du jour, ajout
- `/personnes` — Liste des personnes suivies avec recherche
- `/personnes/[id]` — Fiche personne
- `/maraudes` — Liste des maraudes passées
- `/maraude/en-cours` — Interface de saisie live pendant une maraude (multi-personnes, 3 étapes)
- `/suivis` — Liste des suivis (tabs Actifs / Clos / Tous)
- `/suivis/nouveau` — Création d'un suivi
- `/suivis/[id]` — Détail suivi : volets accordéon (situation initiale, finale, personnes)
- `/statistiques` — Dashboard : graphiques mensuels, répartition zone, stats logement
- `/admin` — Administration (données de référence)
- `/admin/categories` — Gestion des catégories de prestations
- `/admin/prestations` — Gestion du catalogue de prestations
- `/admin/roles` — Gestion des rôles utilisateurs
- `/admin/utilisateurs` — Gestion des comptes utilisateurs
- `/admin/journal` — Journal d'activité

> Note : les pages utilisent encore en partie des données mock (`lib/data.ts`, `lib/admin-data.ts`). La connexion progressive au backend réel est en cours.

---

## Changelog

### 2026-05-16 — Module administration

**Nouvelles pages `/admin`**

- `app/admin/layout.tsx` — layout avec sidebar de navigation admin
- `app/admin/page.tsx` — page d'accueil admin (redirection vers catégories)
- `app/admin/categories/page.tsx` — CRUD catégories de prestations (palette de couleurs, icônes)
- `app/admin/prestations/page.tsx` — CRUD catalogue prestations (filtrage, icônes Lucide, liaison catégorie)
- `app/admin/roles/page.tsx` — gestion des rôles (permissions)
- `app/admin/utilisateurs/page.tsx` — gestion des comptes utilisateurs (rôle, statut actif)
- `app/admin/journal/page.tsx` — journal d'activité (à brancher)
- `lib/admin-data.ts` — données mock pour les entités admin (prestations, catégories, rôles, utilisateurs)
- `components/layout/TopBar.tsx` — ajout du lien admin + icône Settings

---

### 2026-05-16 — Thème ambre + refonte TopBar

**Thème dual (indigo / ambre)**

- `app/globals.css` — ajout des variables CSS `[data-theme="amber"]` (palette chaude)
- `app/layout.tsx` — script anti-flash inline + `suppressHydrationWarning` sur `<html>`

**Refonte TopBar**

- Composant `ThemeToggle` — bascule indigo ↔ ambre, persisté dans `localStorage`
- Ajout du lien `/suivis` dans la navigation principale

---

### 2026-05-16 — Page détail suivi

**`app/suivis/[id]/page.tsx`**

- Refonte de l'affichage du détail d'un suivi maraude
- Volets accordéon : situation initiale, situation finale, personnes liées
- Connexion aux vraies routes API (`/api/suivis/[id]`, `/api/suivis/[id]/situation-initiale`, etc.)

---

### 2026-05-15 — Pages UI suivi maraude

**Nouvelles pages et routes**

- `app/suivis/page.tsx` — liste des suivis avec tabs Actifs / Clos / Tous
- `app/suivis/nouveau/page.tsx` — formulaire de création d'un suivi (recherche personne, rattachement maraude)
- `app/suivis/[id]/page.tsx` — détail suivi (version initiale)
- `app/api/suivis/` — routes handler complètes (GET/POST, [id] GET/PATCH/DELETE, situation-initiale, situation-finale, personnes/[personId])
- `lib/schemas/suivi-maraude.schema.ts` — schémas Zod (CreateSuivi, UpdateSituationInitiale/Finale, UpdatePersonne)
- `lib/services/suivi-maraude.service.ts` — logique métier complète du module suivi

---

### 2026-05-15 — Refonte maraude en cours (suivi multi-personnes)

**`app/maraude/en-cours/page.tsx`**

- Passage d'un suivi par maraude à un suivi par personne dans la maraude
- Interface 3 étapes : sélection personne → saisie situation → récapitulatif

---

### 2026-05-15 — Migration vers Prisma 7

**Upgrade Prisma 5 → 7**

- Migration de `prisma` et `@prisma/client` de `^5.22.0` vers `^7.8.0`
- Nouveau fichier `prisma.config.ts` : configuration centralisée (schéma, migrations, datasource) — remplace `url = env("DATABASE_URL")` dans `schema.prisma` (incompatible Prisma 7)
- `lib/prisma.ts` : adoption du driver-based client via `PrismaPg` adapter (`@prisma/adapter-pg`)

**Suppression du module suivi social générique**

- Suppression des routes `/api/persons/[id]/social-follow-up/*` et `/api/persons/[id]/social-profile`
- Suppression des services `SocialFollowUpService` et `SocialProfileService`
- Suppression des schémas Zod `social-follow-up.schema.ts` et `social-profile.schema.ts`
- `StatsService` : ajout de `getActionStats`
- `lib/types.ts` : remplacement des anciens enums Prisma par les nouveaux enums français et types `SuiviMaraude*`

---

### 2026-05-15 — Nouveau module : suivi maraude structuré

**Refonte du schéma Prisma**

- Remplacement du modèle de suivi social générique par un schéma de suivi maraude structuré
- Nouveaux modèles : `SuiviMaraude`, `SuiviMaraudePersonne`, `SuiviMaraudeSituationInitiale`, `SuiviMaraudeSituationFinale`
- 21 nouveaux enums (nomenclature française)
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
- Correction du `tsconfig.json` : exclusion de `.next/dev` pour éviter les erreurs du validator auto-généré hors serveur de dev
- Script `tsc` patché pour synchroniser `.next/dev/types/routes.d.ts` avant chaque vérification TypeScript
