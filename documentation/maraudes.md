# Maraudes

## Rôle

Gestion complète des sorties de maraude : planification, saisie terrain en temps réel, historique et traitement des rencontres (ouverture ou alimentation d'un suivi). C'est le cœur métier « terrain » de l'application.

Le flux type est : **Nouvelle maraude** (zone + équipe) → **Maraude en cours** (saisie des rencontres) → **Terminer** (persistance) → **Détail de la maraude** (relecture, édition, création de suivis).

## Pages / routes

| Route | Fichier | Type | Rôle |
|---|---|---|---|
| `/maraudes` | `app/(app)/maraudes/page.tsx` | Client | Historique (liste) |
| `/maraudes/[id]` | `app/(app)/maraudes/[id]/page.tsx` | Client | Détail d'une maraude |
| `/maraude/nouvelle` | `app/(app)/maraude/nouvelle/page.tsx` | Client | Démarrer une sortie |
| `/maraude/en-cours` | `app/(app)/maraude/en-cours/page.tsx` | Client | Saisie terrain temps réel |

## 1. Historique — `/maraudes`

Liste de toutes les sorties (tri `date desc`), avec compteur global (`X sorties · Y rencontres`) et bouton **Nouvelle maraude**. Chaque carte cliquable (→ `/maraudes/{id}`) affiche date, zone, plage horaire + durée calculée, membres d'équipe, compteurs rencontres/suivis et notes générales. Mention « · en cours » si `end_time` absent.

- **Données** : `GET /api/maraudes` → `MaraudeService.listMaraudes()` (renvoie `Maraude` + `zone` + `_count { rencontres, suivis }`).
- **État** : 100 % BDD réelle.

## 2. Nouvelle maraude — `/maraude/nouvelle`

Configuration avant le terrain : **zone** (via `ZoneCombobox`, recherche ou création) et **équipe** (sélection multi-agents). Le bouton **Démarrer la maraude** est désactivé tant que zone ou équipe manquent.

- **Données** : `POST /api/maraudes` avec `date`, `start_time` (instant du clic), `zone_id`, `team_members`. L'objet `{ id, zone, agents }` est ensuite placé dans `sessionStorage['maraude_en_cours']` et l'utilisateur est redirigé vers `/maraude/en-cours`.
- **État** : **partiellement mock** — la liste d'agents est codée en dur (Léna M. / Yann B. / Marie R.) ; seules leurs initiales sont persistées dans `Maraude.team_members` (`String[]`). Ce ne sont pas des `Utilisateur` de la base. La zone, elle, est réelle.

## 3. Maraude en cours — `/maraude/en-cours`

Saisie en temps réel des rencontres pendant la sortie. Header collant avec chronomètre live (`useElapsed`), compteurs personnes/rencontres et bouton **Terminer**. Un FAB `+` ouvre un `Sheet` multi-étapes (`InteractionSheet`) :

1. **Personnes** — recherche d'une personne existante (`GET /api/persons/search?q=`, debounce 250 ms) ou saisie rapide (alias, sexe perçu, tranche d'âge, origine).
2. **Suivi** — affichée **uniquement à partir de 2 personnes** (suivi commun implicite) : type de mesure, situation familiale, note.
3. **Prestations** — zone de rencontre (`ZoneCombobox`), sélection de prestations (icônes), note libre.

- **Données** : lit `sessionStorage['maraude_en_cours']`. Les rencontres sont tenues **en mémoire (state local)** pendant la saisie — rien n'est persisté au fil de l'eau. À **Terminer**, `saveEncounters` fait un `POST /api/rencontres` par rencontre (`maraude_id`, `person_ids`, `new_persons`, `prestation_ids`, `observations`, `zone_id`), puis `PATCH /api/maraudes/{id}` pour poser `end_time`, vide le sessionStorage et redirige vers `/maraudes`. Référentiels via `useReferentiel` (`types-maraude`, `tranches-age`, `situations-familiales`, `prestations?context=maraude&active=true`).
- **État** : hybride. Persistance finale réelle. ⚠️ **Le `SuiviMaraude` n'est pas créé ici** (les cartes affichent « En attente ») — il l'est plus tard depuis la page détail. Les champs de l'étape Suivi (`hasSuivi`, `mesureType`, `situationFamiliale`, `noteSuivi`) sont **collectés mais non transmis** par `saveEncounters` — non persistés à ce stade. Perte des données si l'onglet est fermé avant clôture (état local + sessionStorage uniquement).

## 4. Détail d'une maraude — `/maraudes/[id]`

Affiche l'en-tête récapitulatif (date, horaires + durée, zone, équipe, compteurs) puis la liste des rencontres sous forme de tuiles (`RencontreCard`). Chaque tuile permet de **modifier** la rencontre (prestations, zone, observations via `PATCH /api/rencontres/{id}`) et surtout de la **traiter** : ouvrir un suivi ou alimenter un suivi existant.

### Détection proactive des suivis actifs

`getMaraudeById` (`lib/services/maraude.service.ts`) collecte tous les `person_id` des rencontres et appelle `findActiveSuivisForPersons` (`lib/services/suivi-maraude.service.ts`), qui mappe chaque personne vers son **suivi actif** (`date_sortie = null`, le plus récent si plusieurs) — **y compris un suivi ouvert dans une autre maraude**. Le résultat est renvoyé dans la réponse sous `active_suivis_by_person: Record<person_id, { suivi_id, maraude_id }>`. La tuile s'adapte donc **au chargement**, sans clic.

### Les 4 états d'une tuile rencontre

1. **Suivi lié** — un `SuiviMaraude` a `rencontre_id === r.id`. Badge vert cliquable vers le suivi ; pas d'action de traitement.
2. **Créer un suivi** — aucune personne n'a de suivi actif (`withSuivi.length === 0`).
3. **Ajouter au suivi en cours** — toutes les personnes ont déjà un suivi actif (`withoutSuivi.length === 0`). Un lien « Voir le suivi » est proposé par suivi distinct.
4. **Ajouter au suivi & créer** (mixte) — certaines personnes ont un suivi, d'autres non. Une ligne d'aide détaille qui est rattaché vs qui ouvre un nouveau suivi.

### Traitement : `POST /api/rencontres/[id]/suivi`

`handleProcess` envoie `maraude_id`, `date_debut` (= date de la maraude), `observations`, `prestation_ids` et `personnes`. La route valide via `ProcessRencontreSuiviSchema` et appelle `processRencontreSuivi`, qui applique la stratégie **« traiter séparément »** :

- pour chaque personne ayant un suivi actif → `addRencontreEvent` crée un `SuiviRencontreEvent` structuré (maraude courante, rencontre, prestations, observations) sur ce suivi — **même s'il appartient à une autre maraude** ;
- pour les personnes sans suivi → `createSuivi` ouvre un nouveau dossier (avec un premier évènement `is_origin: true`).

Réponse : `{ created_suivi_id, updated_suivi_ids }`. La page redirige vers le suivi créé (sinon le premier mis à jour) et recharge la maraude.

Détails de comportement :
- **Idempotence** : contrainte `@@unique([suivi_id, rencontre_id])` sur `SuiviRencontreEvent` ; en cas de collision (P2002, double-clic), l'évènement existant est renvoyé sans doublon.
- Chaque évènement **non-origine** ajoute une entrée de **journal `RENCONTRE`** (icône `MapPin`, attribuée à l'utilisateur courant) visible et filtrable dans le journal de bord du suivi.
- L'objectif métier est d'**éviter deux suivis simultanés** pour une même personne.

## Modèle de données

`Maraude` → `Rencontre` (1-N, `maraude_id` requis) → `RencontrePersonne` (N-N vers `Person`). `Rencontre` porte `zone`, `observations`, une relation N-N `prestations` (`Prestation`, relation `PrestationRencontre`) et des `SuiviMaraude` (via `rencontre_id`).

Un `SuiviMaraude` pointe (optionnellement) vers une maraude et une rencontre d'origine, et accumule des `SuiviRencontreEvent` (voir [suivis.md](suivis.md)).

## Fichiers clés

| Fichier | Rôle |
|---|---|
| `app/(app)/maraudes/page.tsx` | Historique |
| `app/(app)/maraudes/[id]/page.tsx` | Détail + traitement des rencontres |
| `app/(app)/maraude/nouvelle/page.tsx` | Démarrage d'une sortie |
| `app/(app)/maraude/en-cours/page.tsx` | Saisie terrain |
| `lib/services/maraude.service.ts` | `listMaraudes`, `getMaraudeById` (+ détection proactive) |
| `lib/services/rencontre.service.ts` | CRUD rencontres |
| `lib/services/suivi-maraude.service.ts` | `processRencontreSuivi`, `addRencontreEvent`, `findActiveSuivisForPersons` |
| `app/api/rencontres/[id]/suivi/route.ts` | Point d'entrée du traitement d'une rencontre |

## À faire / limites connues

- Persister les champs de l'étape « Suivi » de la maraude en cours (actuellement collectés mais non envoyés).
- Remplacer la liste d'agents codée en dur par les vrais `Utilisateur`.
