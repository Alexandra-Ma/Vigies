@AGENTS.md

# Vigies — App Next.js

Application de gestion des maraudes sociales. Full-stack Next.js 16 (App Router) avec Prisma + PostgreSQL.

## Architecture

```
vigie/
├── prisma.config.ts            # Config Prisma 7 (schéma, migrations, datasource)
├── app/
│   ├── api/                    # Route Handlers Next.js
│   │   ├── persons/            # GET / POST — liste et création
│   │   │   ├── search/         # GET ?q=… — recherche
│   │   │   └── [id]/           # GET / PATCH / DELETE
│   │   ├── maraudes/           # GET / POST + [id] GET/PATCH/DELETE
│   │   ├── presences/          # POST + [id] GET/PATCH/DELETE
│   │   │   └── stats/by-month/ # GET ?year=YYYY
│   │   ├── center-visits/      # GET ?person_id / POST + [id] GET/PATCH/DELETE
│   │   ├── social-actions/     # GET ?person_id&action_type / POST + [id]
│   │   └── stats/              # GET ?year=YYYY
│   └── (pages UI)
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
│   │   └── social-action.schema.ts
│   ├── services/               # Logique métier (accès Prisma)
│   │   ├── person.service.ts
│   │   ├── maraude.service.ts
│   │   ├── maraude-presence.service.ts
│   │   ├── center-visit.service.ts
│   │   ├── social-action.service.ts
│   │   └── stats.service.ts
│   ├── types.ts                # Types UI (mock) + re-export types Prisma
│   └── data.ts                 # Données mock (à remplacer progressivement)
└── prisma/
    ├── schema.prisma           # Schéma unique — source de vérité BDD
    └── migrations/             # Migrations appliquées
```

## Stack

- **Next.js 16** App Router, React 19
- **Prisma 7** ORM → PostgreSQL (driver-based client via `PrismaPg`)
- **Zod 3** validation des entrées API
- **Tailwind CSS 4**, Radix UI, Lucide icons

## Variables d'environnement

```env
DATABASE_URL="postgresql://user:pass@localhost:5432/vigies"
```

## Commandes DB

```bash
npm run db:generate   # Générer le client Prisma après modif du schéma
npm run db:migrate    # Créer et appliquer une migration
npm run db:push       # Pousser le schéma sans migration (dev/proto)
npm run db:studio     # Ouvrir Prisma Studio
```

## Vérification TypeScript

```bash
npm run tsc           # Vérifie les types (copie routes.d.ts avant tsc --noEmit)
```

> Le script synchronise `.next/types/routes.d.ts` → `.next/dev/types/routes.d.ts` avant chaque check pour éviter les erreurs du validator auto-généré hors serveur de dev.

## Conventions

- Chaque route handler importe son service et son schéma, appelle `handleError()` pour les erreurs
- Les services accèdent à la BDD via `prisma` (singleton de `lib/prisma.ts`, driver `PrismaPg`)
- Les schémas Zod définissent les types d'entrée (`CreateXInput`, `UpdateXInput`)
- Les types DB Prisma sont re-exportés depuis `lib/types.ts` pour un import centralisé
- La configuration Prisma (datasource, schéma, migrations) est dans `prisma.config.ts` — ne pas ajouter `url = env("DATABASE_URL")` dans `schema.prisma` (incompatible Prisma 7)

## Processus de migration (mock → BDD réelle)

Pour connecter une page au vrai backend :

1. **Créer un Server Component** (supprimer `'use client'` si possible)
2. **Appeler directement le service** : `const data = await PersonService.listPersons()`
3. **Ou appeler l'API** depuis un Client Component : `fetch('/api/persons')`
4. **Remplacer les données mock** de `lib/data.ts` par les données réelles

Ordre suggéré :
1. `/personnes` — liste et détail → `PersonService`
2. `/maraudes` — liste → `MaraudeService`
3. `/accueil` — venues du jour → `CenterVisitService`
4. `/statistiques` — stats consolidées → `StatsService` via `/api/stats`
5. Pages avec mutations (maraude en cours, ajout venue) → `fetch()` depuis client
