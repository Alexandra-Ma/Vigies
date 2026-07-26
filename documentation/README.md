# Documentation Vigies

Documentation fonctionnelle de l'application, **une page par section navigable**. Chaque fichier décrit le rôle de la section, ses écrans, les données et API consommées, les modèles Prisma impliqués, l'état (BDD réelle vs mock) et les règles métier notables.

Pour l'architecture technique globale (stack, thèmes, conventions, commandes), voir `CLAUDE.md` / `AGENTS.md` à la racine.

## Sections

| Section | Route(s) | Documentation |
|---|---|---|
| Tableau de bord | `/` | [tableau-de-bord.md](tableau-de-bord.md) |
| Maraudes | `/maraudes`, `/maraude/*` | [maraudes.md](maraudes.md) |
| Suivis | `/suivis` | [suivis.md](suivis.md) |
| Centre actif (accueil) | `/accueil` | [accueil.md](accueil.md) |
| Personnes | `/personnes` | [personnes.md](personnes.md) |
| Statistiques | `/statistiques` | [statistiques.md](statistiques.md) |
| Administration / Paramétrage | `/admin/*` | [admin.md](admin.md) |
| Authentification, rôles & permissions | `/login`, `/invite/*` | [auth.md](auth.md) |

## Exploitation

| Sujet | Documentation |
|---|---|
| Déploiement, création et peuplement de la base | [deploiement.md](deploiement.md) |

## État de branchement BDD (synthèse)

| Section | État |
|---|---|
| Tableau de bord | ✅ BDD réelle |
| Maraudes | ✅ BDD réelle (⚠️ étape « Suivi » de la maraude en cours non persistée) |
| Suivis | ✅ BDD réelle (fallback `MOCK_SUIVIS` si l'API échoue) |
| Centre actif | ✅ BDD réelle |
| Personnes | ✅ BDD réelle |
| Statistiques | ❌ entièrement mock — à brancher |
| Administration | ✅ BDD réelle (sauf `roles` = mock, `journal` = placeholder) |
| Auth | ✅ BDD réelle |
