# Centre actif (accueil)

## Rôle

Suivi de l'activité d'**accueil au centre** : consultation des venues du jour et saisie des passages (« venues »). Pendant du terrain « maraude », mais côté lieu fixe.

## Pages / routes

| Route | Fichier | Type | Rôle |
|---|---|---|---|
| `/accueil` | `app/(app)/accueil/page.tsx` | Client | Tableau du jour + saisie rapide |
| `/accueil/ajout` | `app/(app)/accueil/ajout/page.tsx` | Client | Formulaire complet d'une venue |

## 1. Centre actif — `/accueil`

Tableau de bord de la journée : stats **semaine** (venues, maraudes, rencontres) et stats **jour** (total venues, personnes uniques, premiers accueils, top 4 motifs), liste des venues du jour (tri chrono inversable, liens vers les fiches personnes), panneau « Dernière maraude » et **formulaire de saisie rapide** (`SaisieRapideForm`) ; en mobile, un FAB ouvre un bottom-sheet. Un lien mène au formulaire complet `/accueil/ajout`.

La saisie rapide permet d'ajouter une venue multi-personnes (existantes via recherche, ou nouvelles via alias), de choisir des motifs (prestations) et une note.

- **Données** : `GET /api/prestations?context=centre&active=true`, `GET /api/center-visits` (filtré sur le jour côté client), `GET /api/maraudes`, `GET /api/persons/search?q=` (debounce 250 ms). Soumission : `POST /api/center-visits` → `center-visit.service.createCenterVisit()`.
- **Stats** : calculées **côté client** (`computeStats` / `computeWeekStats`) à partir des venues chargées — aucune route de stats dédiée n'est appelée.
- **État** : BDD réelle. L'agent affiché retombe sur « Moi » si la venue n'a pas d'utilisateur ; une venue créée localement est surlignée ~1,8 s (`isFresh`).

## 2. Ajout d'une venue — `/accueil/ajout`

Version détaillée de la saisie rapide : recherche/ajout multi-personnes (chips) ou **création détaillée** d'une nouvelle personne (alias, sexe perçu, tranche d'âge, origine, description physique), grille de prestations togglables, note libre. Écran de confirmation puis redirection vers `/accueil`.

- **Données** : `GET /api/prestations?context=centre&active=true`, `GET /api/persons/search?q=` (debounce 250 ms), `POST /api/center-visits`.
- **État** : BDD réelle. ⚠️ La **tranche d'âge saisie (`quickAge`) n'est pas envoyée** au backend (`new_persons` ne transmet que `alias, description, sexe, origine`) — décoratif à ce stade. Sexe limité à `F`/`H`, origine aux 5 valeurs de l'enum.

## Modèle de données

- **`CenterVisit`** (`id` `Int` autoincrement, `visit_date`, `utilisateur_id`, `notes`) → **`CenterVisitPerson`** (N-N vers `Person`).
- **`Prestation`** (relation N-N `PrestationCenterVisit`) filtrée sur le contexte `CENTRE`.
- `Maraude` (pour le panneau « Dernière maraude »).

## Règles métier / UX notables

- Prestations filtrées sur le **contexte `CENTRE`** (`PrestationContexte.CENTRE`) et `active = true`.
- `canSubmit` = au moins une personne (sélectionnée ou saisie en cours) **et** au moins un motif.
- Une saisie en cours non validée (query / alias) est **automatiquement intégrée** à la liste des personnes à la soumission.
- Création **transactionnelle** côté service : les `new_persons` sont créées puis rattachées ; erreur 400 si aucune personne ; `utilisateur_id` pris de la session courante.
- « Premiers accueils » = venues comportant une prestation « Premier accueil ».

## Fichiers clés

| Fichier | Rôle |
|---|---|
| `app/(app)/accueil/page.tsx` | Tableau du jour + saisie rapide |
| `app/(app)/accueil/ajout/page.tsx` | Formulaire complet |
| `lib/services/center-visit.service.ts` | Création/lecture des venues (transactionnel) |
| `lib/services/prestation.service.ts` | Filtre par contexte (`maraude`/`centre`) |
| `app/api/center-visits/route.ts` (+ `[id]/`) | CRUD venues |

## À faire / limites connues

- Transmettre la tranche d'âge lors de la création d'une nouvelle personne depuis `/accueil/ajout`.
- Déporter le calcul des stats côté serveur plutôt que de le recalculer sur le client.
