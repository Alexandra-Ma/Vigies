@AGENTS.md

# Vigies — App Next.js

Application de gestion des maraudes sociales. Full-stack Next.js 16 (App Router) avec Prisma + PostgreSQL.

## Architecture

```
vigie/
├── prisma.config.ts            # Config Prisma 7 (schéma, migrations, datasource)
├── app/
│   ├── globals.css             # Variables CSS — thème Indigo (défaut) + thème Ambre
│   ├── layout.tsx              # Layout racine — TopBar, script anti-flash thème
│   ├── api/                    # Route Handlers Next.js
│   │   ├── persons/            # GET / POST — liste et création
│   │   │   ├── search/         # GET ?q=… — recherche fulltext
│   │   │   └── [id]/           # GET / PATCH / DELETE
│   │   ├── maraudes/           # GET / POST + [id] GET/PATCH/DELETE
│   │   ├── presences/          # POST + [id] GET/PATCH/DELETE
│   │   │   └── stats/by-month/ # GET ?year=YYYY
│   │   ├── center-visits/      # GET ?person_id / POST + [id] GET/PATCH/DELETE
│   │   ├── social-actions/     # GET ?person_id&action_type / POST + [id]
│   │   ├── stats/              # GET ?year=YYYY
│   │   └── suivis/             # GET ?actif&person_id&maraude_id / POST (201)
│   │       └── [id]/           # GET / PATCH / DELETE
│   │           ├── situation-initiale/  # PATCH
│   │           ├── situation-finale/    # PATCH
│   │           └── personnes/[personId]/  # PATCH / DELETE
│   └── (pages UI)
│       ├── maraude/en-cours/   # Saisie maraude en cours (multi-personnes, 3 étapes)
│       ├── suivis/             # Liste des suivis (tabs Actifs/Clos/Tous)
│       │   ├── nouveau/        # Création d'un suivi
│       │   └── [id]/           # Détail suivi — volets accordéon
│       ├── personnes/          # Liste + détail personne
│       ├── maraudes/           # Historique maraudes
│       ├── accueil/            # Centre actif (venues du jour)
│       └── statistiques/       # Stats consolidées
├── components/
│   ├── layout/TopBar.tsx       # Barre de navigation + bouton switch thème
│   └── ui/                     # Card, Button, Badge, Input, Label, Sheet…
├── lib/
│   ├── prisma.ts               # Singleton PrismaClient + PrismaPg driver adapter
│   ├── errors.ts               # Classe AppError(statusCode, message)
│   ├── api-utils.ts            # handleError() — ZodError/AppError → NextResponse
│   ├── utils.ts                # cn() — utilitaire Tailwind (clsx + twMerge)
│   ├── schemas/                # Schémas Zod de validation (source de vérité)
│   │   ├── person.schema.ts
│   │   ├── maraude.schema.ts
│   │   ├── maraude-presence.schema.ts
│   │   ├── center-visit.schema.ts
│   │   ├── social-action.schema.ts
│   │   └── suivi-maraude.schema.ts   # CreateSuivi, UpdateSituationInitiale/Finale, UpdatePersonne
│   ├── services/               # Logique métier (accès Prisma)
│   │   ├── person.service.ts
│   │   ├── maraude.service.ts
│   │   ├── maraude-presence.service.ts
│   │   ├── center-visit.service.ts
│   │   ├── social-action.service.ts
│   │   ├── stats.service.ts
│   │   └── suivi-maraude.service.ts  # createSuivi, getSuivi, listSuivis, closeSuivi,
│   │                                 # upsertSituationInitiale/Finale, updatePersonne, removePersonne
│   ├── types.ts                # Types UI (mock) + re-export types Prisma
│   └── data.ts                 # Données mock (à remplacer progressivement)
└── prisma/
    ├── schema.prisma           # Schéma unique — source de vérité BDD
    └── migrations/             # Migrations appliquées
```

## Stack

- **Next.js 16** App Router, React 19
- **Prisma 7** ORM → PostgreSQL (driver-based client via `PrismaPg`)
- **Zod 4** validation des entrées API
- **Tailwind CSS 4**, Radix UI, Lucide icons

## Thèmes

L'app supporte deux thèmes via `data-theme` sur `<html>` :
- `indigo` (défaut) — palette froide indigo/slate
- `amber` — palette chaude ambre/brun

Le thème est persisté dans `localStorage` et restauré sans flash via un script inline dans `layout.tsx`. Le bouton de bascule est dans `TopBar`. Toutes les couleurs sont des variables CSS (`--color-*`) surchargées par `[data-theme="amber"]` dans `globals.css`.

## Variables d'environnement

```env
DATABASE_URL="postgresql://user:pass@localhost:5432/vigies"
```

## Commandes DB

```bash
npm run db:generate   # Générer le client Prisma après modif du schéma
npm run db:migrate    # Créer et appliquer une migration
npm run db:push       # ⚠️ Pousser le schéma sans migration — base jetable uniquement
npm run db:studio     # Ouvrir Prisma Studio
npm run db:seed       # Peupler les référentiels + compte admin bootstrap
```

> Toutes les commandes `db:*` passent par `nvm run 20` — Node 18 est incompatible avec Prisma 7.8 (conflit ESM/CJS dans `@prisma/dev`). Sur un serveur, appeler `npx prisma …` directement.

> ⚠️ Ne jamais utiliser `db:push` sur la base de dev : le schéma y est suivi par des migrations, et un push crée une divergence silencieuse qui casse `migrate deploy` sur une base neuve. Toute modif de schéma passe par `db:migrate`.

Déploiement serveur, création et peuplement de la base : voir [documentation/deploiement.md](documentation/deploiement.md).

## Vérification TypeScript

```bash
npm run tsc           # Vérifie les types (copie routes.d.ts avant tsc --noEmit)
```

> Le script synchronise `.next/types/routes.d.ts` → `.next/dev/types/routes.d.ts` avant chaque check pour éviter les erreurs du validator auto-généré hors serveur de dev.

## Bonnes pratiques — appliquées systématiquement

### DRY
- Tout bloc de logique ou JSX dupliqué (≥ 2 occurrences) → fonction utilitaire, hook ou composant mutualisé
- Constantes magiques (strings, nombres, couleurs) centralisées

### Réutilisabilité
- Les composants UI reçoivent leurs données via props — pas d'appels fetch ou accès Prisma dedans
- Logique métier dans les services ou hooks, jamais dans les composants
- Props affinées : passer uniquement les champs nécessaires, pas un objet entier

### Scalabilité
- Zéro `any` TypeScript — typer strictement, utiliser les types Prisma re-exportés depuis `lib/types.ts`
- Pas de `fetch` direct dans les composants — passer par un service ou hook dédié
- Gestion d'erreurs systématique sur chaque appel async
- Schémas Zod comme source de vérité — ne pas dupliquer la validation déjà présente côté API

### Mobile first
- Classes Tailwind partent du plus petit breakpoint, puis `sm:` / `md:` / `lg:` en surcharge
  - ✅ `flex-col sm:flex-row` — ❌ `flex-row sm:flex-col`
- Touch targets : boutons et liens ≥ 44px (`min-h-11` ou `py-3`)
- Pas de largeurs fixes en px sur des conteneurs (`w-full max-w-*` à la place)
- Overflow horizontal interdit — ajouter `overflow-x-auto` sur les tableaux/grilles larges
- Taille de texte minimum `text-sm` pour le contenu principal

## Conventions

- Chaque route handler importe son service et son schéma, appelle `handleError()` pour les erreurs
- Les services accèdent à la BDD via `prisma` (singleton de `lib/prisma.ts`, driver `PrismaPg`)
- Les schémas Zod définissent les types d'entrée (`CreateXInput`, `UpdateXInput`)
- Les types DB Prisma sont re-exportés depuis `lib/types.ts` pour un import centralisé
- La configuration Prisma (datasource, schéma, migrations) est dans `prisma.config.ts` — ne pas ajouter `url = env("DATABASE_URL")` dans `schema.prisma` (incompatible Prisma 7)
- Les routes Next.js 16 doivent `await params` avant d'accéder à ses propriétés (`const { id } = await params`)
- Classes Tailwind CSS 4 : utiliser la syntaxe `bg-(--color-primary)` et non `bg-[var(--color-primary)]`

## Modèle SuiviMaraude

Le suivi est le dossier de fond lié à une ou plusieurs personnes. Structure :
- `SuiviMaraude` — dossier principal (date_debut, date_sortie, notes, maraude_id?)
- `SuiviMaraudePersonne` — personne liée au suivi (sexe, tranche_age, origine, ressources[])
- `SuiviMaraudeSituationInitiale` — snapshot à l'ouverture (mesures, habitat, zones, composition familiale…)
- `SuiviMaraudeSituationFinale` — snapshot à la clôture (ressources, santé, logement ASLL, médiation, budget, insertion…)

Conflit actif : `createSuivi` lève une `AppError 409` si la personne a déjà un suivi sans `date_sortie`.

## Processus de migration (mock → BDD réelle)

Pages encore sur mock data :
- `app/suivis/page.tsx` — fallback `MOCK_SUIVIS` si API vide
- `app/suivis/[id]/page.tsx` — fallback `MOCK_SUIVIS[id]` si API échoue

Pour connecter une page :
1. Supprimer le fallback mock et le bloc `MOCK_SUIVIS`
2. S'assurer que l'API route correspondante est fonctionnelle
3. Vérifier que les relations Prisma incluent bien les champs attendus par le type TS

Ordre suggéré pour finaliser :
1. `/suivis` — brancher sur la vraie BDD, supprimer mock
2. `/personnes` → `PersonService`
3. `/maraudes` → `MaraudeService`
4. `/accueil` → `CenterVisitService`
5. `/statistiques` → `StatsService`
