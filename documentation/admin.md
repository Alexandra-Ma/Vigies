# Administration / Paramétrage

## Rôle

Back-office `/admin/*` : **paramétrage des référentiels** (listes de valeurs proposées à la saisie dans le reste de l'app) et **gestion des comptes**. Il ne contient pas de données opérationnelles (personnes, maraudes) mais la configuration qui alimente les formulaires.

## Contrôle d'accès

Deux niveaux, basés sur `session.role.key === 'ADMINISTRATEUR'` :
- **Gate UI** : `app/(app)/admin/layout.tsx` appelle `requireAdmin()` (`lib/auth/dal.ts`) → redirige vers `/login` sans session, sinon `forbidden()` (403) si non-admin. Protège **toutes** les pages `/admin/*`. `app/(app)/admin/page.tsx` redirige vers `/admin/utilisateurs`.
- **Gate API** : `requireAdminApi()` (`AppError 401/403`) — appelé par `app/api/users/*` et `app/api/roles/route.ts`. ⚠️ Les routes de référentiels (`tranches-age`, `zones`, …) **ne re-vérifient pas** l'admin côté API à ce jour.

Voir [auth.md](auth.md) pour l'authentification, les rôles/permissions et la gestion des utilisateurs.

## Navigation (`AdminShell`)

`app/(app)/admin/AdminShell.tsx` (Client) — rail de gauche (burger en mobile) construit par `buildRail()`, organisé en **6 groupes** :

| Groupe | Rubriques |
|---|---|
| Comptes | Utilisateurs, Rôles & permissions |
| Configuration Actes | Prestations, Catégories |
| Configuration Suivi | Accompagnement, Mesures, Statuts de mesure, Types de maraude |
| Configuration Personne | Tranches d'âge, Situations familiales, Logements, Ressources financières |
| Terrain | Zones |
| Système | Journal |

Chaque item porte un **badge de comptage** rempli par des `GET` en `useEffect` (sauf « Rôles » fixé à 2, et « Journal »).

## Pattern commun des pages de référentiel (CRUD)

### a) Référentiels simples — composant générique

Les pages `logements`, `ressources-financieres`, `situations-familiales`, `tranches-age`, `types-maraude`, `zones` font ~20 lignes et délèguent tout à **`components/admin/ReferentielListPage.tsx`** (générique `<T extends SimpleRefItem>`, `SimpleRefItem = { id; label; archived }`). Chaque page fournit `apiBase`, un placeholder et des callbacks d'usage (`usageCount`, `usageNoun`, `deleteBlockedBody`).

Le composant fournit le CRUD complet :
- **Liste** : `GET {apiBase}`, en-tête « X actifs · Y total », items grisés si `archived`.
- **Création rapide** (`QuickCreate`) : `POST {apiBase}` `{ label }`.
- **Édition** (`EditDrawer`) : `PATCH {apiBase}/{id}` `{ label, archived }`.
- **Archivage** (`Switch`) : `PATCH {apiBase}/{id}` `{ archived }` (optimiste + rollback si échec).
- **Suppression** (`ConfirmDialog`) : `DELETE {apiBase}/{id}` (204 attendu). Si l'item est utilisé, le serveur renvoie **409** et la modale affiche `deleteBlockedBody` (« archivez-la plutôt »).

**Chaîne back-end** uniforme (une route par référentiel, même squelette) : `app/api/<ref>/route.ts` (GET/POST) + `app/api/<ref>/[id]/route.ts` (GET/PATCH/DELETE) → Zod (`lib/schemas/<ref>.schema.ts`) → service (`lib/services/<ref>.service.ts`) → Prisma. Erreurs via `handleError` / `AppError`.

### b) Référentiels riches — pages dédiées

`accompagnement`, `categories`, `mesures`, `mesure-statuts`, `prestations` n'utilisent pas le composant générique (champs additionnels : couleur, icône, hiérarchie, contextes, ordre) mais réemploient les mêmes briques UI (`Switch`, `ConfirmDialog`, `ColorPicker`, `ThemeCard`) et le même schéma REST.

## Tableau récapitulatif

| Page (`admin/…`) | Rôle | Route(s) API | Modèle Prisma | État |
|---|---|---|---|---|
| `utilisateurs` | Comptes (invitation, reset, sessions) | `/api/users(/[id]/…)`, `/api/roles` | `Utilisateur`, `Role`, `Session`, `Invitation` | Réel — voir [auth.md](auth.md) |
| `roles` | Matrice rôles × permissions | — (mock `lib/admin-data`) | `Role`/`Permission`/`RolePermission` (non branchés) | **Mock « en construction »** |
| `prestations` | Prestations (icône, contextes, catégorie) | `/api/prestations(/[id])`, `/api/prestation-categories` | `Prestation` | Réel |
| `categories` | Catégories de prestations (couleur) | `/api/prestation-categories(/[id])` | `PrestationCategorie` | Réel |
| `accompagnement` | Thèmes + catégories de mesures | `/api/mesure-themes(/[id])`, `/api/mesure-categories(/[id])` | `MesureTheme`, `MesureCategorie` | Réel |
| `mesures` | Mesures d'une catégorie | `/api/mesures(/[id])`, `/api/mesure-categories` | `Mesure` | Réel |
| `mesure-statuts` | Statuts (défaut/terminal, ordre, couleur) | `/api/mesure-statuts(/[id])` | `MesureStatut` | Réel |
| `types-maraude` | Réf. simple | `/api/types-maraude(/[id])` | `TypeMaraude` | Réel (générique) |
| `tranches-age` | Réf. simple | `/api/tranches-age(/[id])` | `TrancheAge` | Réel (générique) |
| `situations-familiales` | Réf. simple | `/api/situations-familiales(/[id])` | `SituationFamiliale` | Réel (générique) |
| `logements` | Réf. simple | `/api/logements(/[id])` | `Logement` | Réel (générique) |
| `ressources-financieres` | Réf. simple | `/api/ressources-financieres(/[id])` | `RessourceFinanciere` | Réel (générique) |
| `zones` | Réf. simple (terrain) | `/api/zones(/[id])` | `Zone` | Réel (générique) |
| `journal` | Journal d'audit | — | `AuditLog` (non branché) | **Placeholder** |

## Règles métier notables

- **Archivage vs suppression** : `archived: Boolean` sur tous les référentiels simples + `MesureTheme/Categorie/Mesure`. L'archivage (soft) masque l'item des saisies mais le conserve ; la suppression est **physique** et **refusée (409)** si l'item est référencé (comptage `_count` en service). L'UI oriente alors vers l'archivage.
- **Statuts de mesure** (`MesureStatut`) : `is_default` (statut initial), `is_terminal` (clôt l'accompagnement), `sort_order`, `is_published`, `color`. L'unicité du défaut est garantie en service (`clearOtherDefaults()`).
- **Hiérarchie Mesure** à 3 niveaux : `MesureTheme` → `MesureCategorie` (`theme_id`) → `Mesure` (`categorie_id`). La page `accompagnement` gère les 2 premiers niveaux (avec `situation_finale` sur la catégorie), `mesures` gère les feuilles.
- **Contextes de prestation** : enum `PrestationContexte { MARAUDE, CENTRE }`, champ tableau `contexts[]` — une prestation peut servir en maraude et/ou au centre. Désactivation via `active` (et non `archived`).

## Composants UI partagés

| Composant | Rôle |
|---|---|
| `components/admin/ReferentielListPage.tsx` | Moteur CRUD des référentiels simples (`QuickCreate`, `EditDrawer`) |
| `components/ui/Switch.tsx` | Bascule actif/archivé |
| `components/ui/ConfirmDialog.tsx` | Confirmation de suppression (affiche l'erreur 409) |
| `components/ui/ColorPicker.tsx` + `lib/color-palette.ts` | Sélection de couleur |
| `components/ui/ThemeCard.tsx` | Carte de thème |

## À faire / limites connues

- Brancher `/admin/roles` (matrice permissions réelle) et `/admin/journal` (audit) — actuellement mock/placeholder.
- Ajouter `requireAdminApi()` aux routes de référentiels (protégées seulement par le gate UI aujourd'hui).
> À noter : deux familles de routes coexistent volontairement — `app/api/<ref>/*` (CRUD complet pour l'admin) et `app/api/referentiels/<ref>` (GET en lecture seule, consommées par les formulaires via le hook `useReferentiel`).
