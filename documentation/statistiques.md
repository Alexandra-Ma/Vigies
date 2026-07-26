# Statistiques

## Rôle

Page de reporting (route `/statistiques`) : indicateurs de saison, graphiques mensuels et classements zones/prestations.

> ⚠️ **État actuel : entièrement mock.** Contrairement au [tableau de bord](tableau-de-bord.md) qui est branché sur la BDD, cette page affiche des données **codées en dur**. C'est le principal écart de maturité entre les deux sections. À brancher sur `StatsService` / `/api/stats`.

## Route

| Route | Fichier | Type |
|---|---|---|
| `/statistiques` | `app/(app)/statistiques/page.tsx` | Client (synchrone) |

## Contenu

- En-tête « Statistiques · janvier – mai 2025 » (période **figée**, incohérente avec la date courante — typique d'un placeholder).
- 4 cartes KPI (maraudes, rencontres, personnes uniques, venues centre) — valeurs en dur.
- Graphique à barres « Activité mensuelle » (rencontres vs venues) construit en CSS depuis la constante `MONTHLY`.
- « Zones les plus fréquentées » — barres de progression depuis `TOP_ZONES`.
- « Prestations les plus demandées » — barres depuis `TOP_PRESTA`.
- Récap « Cette semaine » — 4 valeurs issues de `STATS_HEBDO` (importé de `lib/data.ts`).

## Données

Aucun Prisma, aucun `fetch`, aucun service. Toutes les valeurs sont des constantes locales (`MONTHLY`, `TOP_ZONES`, `TOP_PRESTA`) ou importées du mock `lib/data.ts` (`STATS_HEBDO`). Graphiques faits maison en divs/CSS (pas de librairie de charting).

**Modèles Prisma** : aucun (pour l'instant).

## Ressources back-end existantes (non branchées)

- `lib/services/stats.service.ts` et les routes `app/api/stats/route.ts` + `app/api/rencontres/stats/by-month/` fournissent déjà des agrégats réels côté serveur — non consommés par cette page.

## Fichiers clés

| Fichier | Rôle |
|---|---|
| `app/(app)/statistiques/page.tsx` | Page (mock) |
| `lib/data.ts` | Données fictives (`STATS_HEBDO`, …) |
| `lib/services/stats.service.ts` | Agrégats réels (à brancher) |

## À faire / limites connues

- Brancher la page sur les services/API de stats réels et rendre la période dynamique.
