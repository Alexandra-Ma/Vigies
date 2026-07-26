# Suivis

## Rôle

Le **suivi de maraude** est le dossier de fond rattaché à une ou plusieurs personnes : il agrège la situation à l'ouverture et à la clôture, l'accompagnement social (mesures engagées et leur statut) et un journal de bord chronologique. C'est l'outil de suivi longitudinal, par opposition à la maraude qui capture un instant terrain.

## Pages / routes

| Route | Fichier | Type | Rôle |
|---|---|---|---|
| `/suivis` | `app/(app)/suivis/page.tsx` | Client | Liste (onglets Actifs / Clos / Tous) |
| `/suivis/[id]` | `app/(app)/suivis/[id]/page.tsx` | Client | Détail complet (~1750 lignes) |
| `/suivis/nouveau` | `app/(app)/suivis/nouveau/page.tsx` | Client | Création d'un dossier |

## 1. Liste — `/suivis`

`GET /api/suivis` charge tous les dossiers, filtrés **côté client** par 3 onglets : Actifs (pas de `date_sortie`), Clos, Tous. Chaque suivi est une carte cliquable : avatars empilés (max 3, « +N » si groupe), libellé (alias ou prénom+nom), date de début, badge « En cours » / « Clos le … », badges des types de maraude.

- **État** : pas de mock ; un `fetch` échoué renvoie une liste vide.

## 2. Détail — `/suivis/[id]`

Page riche à deux colonnes (desktop) : formulaire à gauche, **journal de bord** à droite (sur mobile, un FAB ouvre le journal en drawer). Header collant avec titre (individuel/famille), badge « Actif · N j » ou « Clos », et bouton **Clore** si actif.

**Volets (accordéon `SectionCollapsible` / `CollapsibleBlock`)**
- **Contexte du suivi** — types de maraude (multi-sélection) → `PATCH /api/suivis/[id]` (`type_maraude_ids`).
- **Personnes** — onglets par personne (pastille = nombre d'accompagnements), pré-sélection possible via `?person_id=`. Pour chaque personne (`PersonneOnglet`) :
  - **Identité** (sexe / tranche d'âge / origine) → `PATCH /api/suivis/[id]/personnes/[personId]`.
  - **Situation initiale** (logement, ressources, composition familiale, zones, note) → `PATCH …/situation-initiale`.
  - **Accompagnement social** (`AccompagnementMatrix`) — engager une mesure (`POST …/accompagnement`), changer statut/note (`PATCH …/accompagnement/[id]`), retirer (`DELETE`). Popover latéral gérant plusieurs « tentatives » par mesure.
  - **Situation finale** (logement/ressources de sortie, mesures des catégories marquées `situation_finale`, bilan) → `PATCH …/situation-finale` — bouton visible seulement si modifié.
  - **Notes** par personne (sauvegarde au `onBlur`).
  - **`SituationEvolution`** — tableau comparatif ouverture ↔ clôture avec marqueur de changement.
- **Journal de bord** (`JournalBord`) — timeline groupée par date, filtres par type : Tout / Mesures / Statuts / Notes / **Rencontres**. Le filtre par thème n'apparaît que pour le type Mesures. Saisie de note rapide → entrée `NOTE` (`POST /api/suivis/[id]/journal`).
- **`ClotureModal`** — choix de la date de sortie → `PATCH /api/suivis/[id]` (`date_sortie`).

**Données** : `GET /api/suivis/[id]` au chargement ; accompagnements par personne via `GET …/accompagnement` ; journal via `GET …/journal` ; événements de rencontre via `GET …/rencontres`. Référentiels via `useReferentiel` (logements, ressources, tranches-age, situations-familiales, types-maraude, mesures, mesure-statuts).

**État mock vs BDD** : `isMock = id.startsWith('mock-')`. Un fallback `MOCK_SUIVIS` (+ statuts / accompagnements / journal fictifs) s'active si le `fetch` échoue ; en mode mock les mutations restent locales.

## 3. Création — `/suivis/nouveau`

Ouvre un dossier en y rattachant une ou plusieurs personnes **existantes** (recherche `GET /api/persons/search?q=`, min. 2 caractères — pas de création de personne ici). Champ date de début (défaut = aujourd'hui), données démographiques par personne (`PersonneCard` : sexe, tranche d'âge, origine, ressources) et note d'ouverture optionnelle.

- **Données** : `POST /api/suivis` avec `{ date_debut, notes, personnes[] }` → `createSuivi`. Redirige vers `/suivis/[id]` au succès.
- **État** : 100 % API réelle.

## Modèle de données

- **`SuiviMaraude`** — dossier principal (`date_debut`, `date_sortie?`, `notes`, `maraude_id?`, `rencontre_id?`).
- **`SuiviMaraudePersonne`** — personne liée (PK composite `[suivi_id, person_id]` ; sexe, tranche d'âge, origine).
- **`SuiviPersonneSituation`** — snapshot par personne et par `moment` (`INITIALE` / `FINALE`, unique `[suivi_id, person_id, moment]`) ; relie logements, ressources, zones, mesures.
- **`SuiviPersonneAccompagnement`** — mesure engagée + statut (`MesureStatut`) + note.
- **`SuiviJournalEntry`** — timeline. `kind ∈ { CREATION, MESURE, STATUS, NOTE, RENCONTRE }`.
- **`SuiviRencontreEvent`** — évènement structuré de rencontre rattaché au suivi (maraude, rencontre, prestations, `is_origin`). Voir [maraudes.md](maraudes.md).

## Règles métier / UX notables

- **Conflit de suivi actif** : `createSuivi` refuse d'ouvrir un 2ᵉ dossier pour une personne ayant déjà un suivi non clos → `AppError(409, "Ces personnes ont déjà un suivi actif : …")`, remonté dans un bandeau. C'est précisément ce conflit que le traitement des rencontres (côté maraude) contourne en **ajoutant un évènement** plutôt qu'en bloquant.
- **Rencontre d'ouverture** : `createSuivi` écrit un `SuiviRencontreEvent` `is_origin: true` qui **ne génère pas** d'entrée journal (l'ouverture est déjà tracée par le dossier lui-même).
- **Mesures archivées** : restent consultables (lecture seule, icône cadenas) ; toute modification renvoie 409 côté service (`assertNotArchived`).
- **Retrait d'une mesure** : autorisé uniquement si statut par défaut et sans note (`assertRemovable`, 409 sinon).
- Chaque engagement / changement de statut / retrait écrit une entrée journal typée (`MESURE` / `STATUS`).
- Les entrées **`RENCONTRE`** sont produites côté serveur par `addRencontreEvent` (via `processRencontreSuivi`) et isolables par le filtre « Rencontres » du journal.

## Fichiers clés

| Fichier | Rôle |
|---|---|
| `app/(app)/suivis/page.tsx` | Liste + onglets |
| `app/(app)/suivis/[id]/page.tsx` | Détail : volets + journal + clôture |
| `app/(app)/suivis/nouveau/page.tsx` | Création |
| `lib/services/suivi-maraude.service.ts` | `createSuivi`, `getSuivi`, `listSuivis`, `closeSuivi`, situations, accompagnement, `addRencontreEvent`, `processRencontreSuivi` |
| `lib/services/suivi-journal.service.ts` | `listJournal`, `addJournalEntry` |
| `lib/schemas/suivi-maraude.schema.ts` | Schémas Zod (source de vérité) |
| `app/api/suivis/[id]/journal/route.ts` | Journal de bord |
| `app/api/suivis/[id]/rencontres/route.ts` | Évènements de rencontre du suivi |

## À faire / limites connues

- Brancher entièrement `/suivis` et `/suivis/[id]` sur la BDD réelle (retirer les fallbacks `MOCK_SUIVIS`).
