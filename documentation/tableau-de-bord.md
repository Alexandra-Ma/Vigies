# Tableau de bord

## Rôle

Page d'accueil de l'application (route `/`) : aperçu synthétique de l'activité récente et raccourcis vers les deux actions de saisie principales.

## Route

| Route | Fichier | Type |
|---|---|---|
| `/` | `app/(app)/page.tsx` | Server Component (async) |

## Contenu

- En-tête avec la date du jour (français).
- **2 actions principales** : « Démarrer maraude » (→ `/maraude/nouvelle`) et « Enregistrer une venue » (→ `/accueil/ajout`).
- **Cette semaine** : 3 `StatCard` — maraudes de la semaine, rencontres cumulées, venues au centre.
- **Accueil au centre — aujourd'hui** : compteurs (venues du jour, personnes uniques, premiers accueils) + les 5 dernières venues du jour (heure, personne(s), badges prestations, initiales de l'agent) ; lien « Voir tout » → `/accueil`.
- **Dernière maraude** : date, zone, horaires, badges rencontres/suivis, lien → `/maraudes/{id}` ; état vide avec lien de création.

## Données

**Server Component** avec accès **Prisma direct** (pas de route API, pas de service) : deux requêtes en parallèle —
- `prisma.centerVisit.findMany` (venues de la semaine, avec `persons.person`, `prestations`, `utilisateur`) ;
- `prisma.maraude.findMany` (avec `zone` et `_count { rencontres, suivis }`).

Les agrégats (compteurs) sont calculés en mémoire.

**Modèles Prisma** : `CenterVisit` (+ `Person`, `Prestation`, `Utilisateur`), `Maraude`, `Zone`, `Rencontre`, `SuiviMaraude`.

**État** : 100 % BDD réelle.

## Règles métier / UX notables

- Début de semaine calculé au **lundi** (`getWeekStart`).
- `personLabel()` : alias, sinon prénom + nom, sinon « Inconnu·e ».
- « Premiers accueils » = venues contenant une prestation dont le libellé est « Premier accueil ».
- « Personnes uniques » : dédoublonnage par `person_id`.
- Lien vers la fiche personne affiché uniquement quand la venue concerne une seule personne.

## Fichiers clés

| Fichier | Rôle |
|---|---|
| `app/(app)/page.tsx` | Page tableau de bord (Server, Prisma direct) |
| `components/ui/StatCard.tsx` | Cartes de KPI |
