# Déploiement & base de données

## Rôle

Créer la base PostgreSQL sur un serveur vierge, la peupler avec les référentiels et le compte administrateur, puis déployer les mises à jour de schéma.

## Prérequis serveur

| Élément | Contrainte |
|---|---|
| Node | **20 ou plus** — Prisma 7.8 est incompatible avec Node 18 (conflit ESM/CJS dans `@prisma/dev`) |
| PostgreSQL | Une base **vide** + un rôle propriétaire pouvant créer tables, types et schémas |
| Réseau | Accès au registre npm au moment du `npm ci` uniquement — plus rien à télécharger ensuite |

Les scripts `npm run db:*` du `package.json` passent par `nvm run 20` : ils sont **destinés au poste de dev**. Sur le serveur, appeler `npx prisma …` directement.

## Variables d'environnement

Modèle complet dans `.env.example`.

| Variable | Obligatoire | Usage |
|---|---|---|
| `DATABASE_URL` | ✅ | `postgresql://user:pass@host:5432/vigies?schema=public` |
| `ADMIN_EMAIL` | ✅ au premier seed | Compte administrateur bootstrap créé par `prisma/seed.ts` |
| `ADMIN_PASSWORD` | ✅ au premier seed | Hashé en bcrypt (12 rounds). Si l'une des deux manque, le seed saute la création du compte avec un avertissement |
| `APP_URL` | ✅ | URL publique, sert à construire les liens d'invitation dans les emails |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` / `SMTP_FROM` | ✅ pour les invitations | Envoi des emails (config Infomaniak par défaut : `mail.infomaniak.com:587`, STARTTLS) |

Il n'y a **pas** de secret de session à fournir : les sessions sont des tokens stockés en base (table `Session`, cookie `vigies_session`), pas des JWT signés.

## Première installation (base vierge)

```bash
npm ci                      # installe les devDependencies → ne pas utiliser --omit=dev avant le seed
npx prisma generate         # génère le client dans node_modules/.prisma/client — indispensable avant le seed
npx prisma migrate deploy   # crée toutes les tables à partir de prisma/migrations
npx prisma db seed          # référentiels + rôles + permissions + compte admin
npm run build               # relance prisma generate puis next build
npm start
```

L'ordre compte, et le `prisma generate` en deuxième position n'est pas facultatif :

- `@prisma/client` tel qu'installé par npm est une **coquille vide** qui redirige vers `node_modules/.prisma/client`, un dossier qui n'existe pas tant que `prisma generate` n'a pas tourné. **Prisma 7 n'a plus de hook `postinstall`** : rien ne le génère automatiquement.
- `prisma migrate deploy` n'en a pas besoin (c'est la CLI, elle parle à PostgreSQL directement) — mais `prisma db seed` exécute `prisma/seed.ts`, qui importe `@prisma/client`. Sans génération préalable, le seed échoue sur `Cannot find module '.prisma/client/default'`.
- `npm run build` relance `prisma generate` de son côté, mais il arrive trop tard dans la séquence pour dépanner le seed.
- `migrate deploy` doit précéder `db seed`, qui écrit dans les tables.

Une fois le seed passé, retirer `ADMIN_PASSWORD` de l'environnement du serveur, ou changer le mot de passe depuis l'application.

## Mise à jour d'une instance existante

```bash
git pull
npm ci
npx prisma generate         # node_modules a été reconstruit → le client généré a disparu avec
npx prisma migrate deploy   # applique uniquement les migrations non encore jouées
npx prisma db seed          # optionnel — uniquement si les référentiels ont changé
npm run build
# redémarrer le process
```

`migrate deploy` ne crée jamais de migration et ne réinitialise jamais la base : il applique les fichiers manquants, dans l'ordre. Ne **jamais** utiliser `migrate dev` ni `db push` en production.

## Déploiement continu (GitLab CI)

Cette séquence manuelle est automatisée par un pipeline GitLab. Deux fichiers, une cible chacun :

| Fichier | Cible | Transport |
|---|---|---|
| `.gitlab.local.test.yaml` | Serveur local | GitLab Runner installé sur la machine, exécuteur `shell` |
| `.gitlab.test.yaml` | Infomaniak | SSH + rsync depuis un runner GitLab |

GitLab ne lit qu'**un seul** fichier à la fois : celui désigné dans Settings → CI/CD → *CI/CD configuration file*. On y pointe le fichier local aujourd'hui, on bascule sur l'autre le jour de la migration.

Les deux exécutent la même séquence sur le serveur — `npm ci`, `prisma generate`, `migrate deploy`, `npm run build`, `systemctl restart` — déclenchée sur `main` uniquement.

### Le build se fait sur le serveur, jamais en CI

Transférer le `node_modules` construit en CI ne fonctionne pas : il contient des binaires natifs liés à la libc (`@next/swc-linux-x64-*`, `@tailwindcss/oxide-*`, `lightningcss-*`, `@esbuild/linux-x64`). Une image `node:20-alpine` (musl) produit des `.node` illisibles par un serveur Debian/Ubuntu (glibc) — symptôme : `invalid ELF header`. Le client Prisma, lui, est portable (compilé en WASM, `query_compiler_fast_bg.wasm`) et n'est pas en cause.

Accessoirement, ce `node_modules` pèse ~880 Mo, très au-delà de la limite d'artefact GitLab par défaut.

Le pipeline Infomaniak conserve malgré tout un job `verify` qui rejoue `npm ci` + `prisma generate` + `npm run build` dans le conteneur CI : il ne produit aucun artefact, il sert uniquement à **empêcher le déploiement d'un commit qui ne compile pas**.

### Le seed est un job manuel

`prisma db seed` est déclaré `when: manual` dans les deux pipelines. Le seed est pourtant idempotent — la raison est ailleurs : `syncRolePermissions()` recrée les `RolePermission` à chaque exécution, donc un seed automatique écraserait à chaque déploiement les réglages de permissions faits depuis `/admin/roles`.

À jouer une fois au premier déploiement, puis uniquement après l'ajout de nouveaux référentiels.

### Prérequis — serveur local

1. **GitLab Runner** en exécuteur `shell`, tag `vigies-local`, tournant sous l'utilisateur `vigies` (`gitlab-runner install --user vigies`) — sinon il faut gérer les droits d'écriture sur `/home/vigies/vigies`.
2. **Redémarrage du service sans mot de passe** — c'est ce qui bloque au premier essai. Vérifier le chemin réel (`command -v systemctl`) puis, via `visudo -f /etc/sudoers.d/vigies-deploy` :
   ```
   vigies ALL=(root) NOPASSWD: /usr/bin/systemctl restart vigies
   ```
   Seul `restart` a besoin de sudo ; `systemctl is-active` est une lecture accessible à tout utilisateur. Variante : passer le service en unité **utilisateur** (`systemctl --user` + `loginctl enable-linger vigies`) et retirer les `sudo` du pipeline.
3. `.env` présent dans `/home/vigies/vigies` — il est exclu du rsync, donc jamais écrasé.
4. Node 20+ accessible à l'utilisateur du runner.

### Prérequis — Infomaniak

Variables CI/CD (Settings → CI/CD → Variables), toutes en *protected* : `SSH_PRIVATE_KEY` (masquée), `INFOMANIAK_HOST`, `INFOMANIAK_USER`, `INFOMANIAK_PORT`, `INFOMANIAK_TARGET_DIR`, `SERVICE_NAME`, `APP_URL`. La clé publique correspondante doit être dans le `~/.ssh/authorized_keys` de l'utilisateur de déploiement, et la même règle sudoers que ci-dessus s'applique.

### Détails d'implémentation qui comptent

- **`rsync --delete` avec quatre exclusions** : `.env` (configuration du serveur), `node_modules` et `.next` (générés sur place, absents du dépôt), `.git`. Sans ces exclusions, `--delete` détruirait l'installation.
- **`bash -l -s`** côté serveur : un `ssh host "npx prisma …"` n'ouvre pas de shell de login, donc nvm n'est pas chargé et `node` est introuvable. Le script distant est passé sur stdin, les chemins par variables d'environnement.
- **`resource_group`** sur le job de déploiement : deux pipelines simultanés ne peuvent pas rsyncer et builder en même temps.
- **Fenêtre de build** : `npm run build` écrit dans `.next` pendant que l'ancien process sert encore les requêtes. Acceptable à faible trafic ; le redémarrage suit immédiatement.

## Ce que fait le seed

`prisma/seed.ts` ne crée **aucune donnée métier** (aucune personne, maraude ou venue de démo) : la base arrive vide côté production, remplie côté paramétrage.

| Bloc | Contenu |
|---|---|
| Référentiels simples | 16 logements, 9 ressources financières, 15 zones, 7 tranches d'âge, 4 situations familiales, 3 types de maraude |
| Mesures | 5 statuts, 6 thèmes, 12 catégories, 74 mesures |
| Prestations | 7 catégories, 20 prestations |
| RBAC | Rôles `ADMINISTRATEUR` et `UTILISATEUR`, 11 permissions, association rôle → permissions |
| Compte bootstrap | Un `Utilisateur` `ACTIVE` avec le rôle Administrateur, à partir de `ADMIN_EMAIL` / `ADMIN_PASSWORD` |

Le seed est **idempotent** : les référentiels passent par `upsert` ou `findFirst` + `create`, et le compte admin par `upsert` sur l'email (un compte existant n'est pas modifié). Il peut donc être rejoué après l'ajout de nouveaux référentiels.

⚠️ **Une exception** : `syncRolePermissions()` fait un `deleteMany` puis recrée les `RolePermission`. Tout réglage fin des permissions effectué depuis `/admin/roles` est **écrasé** à chaque re-seed.

⚠️ Le compte bootstrap a ses nom et prénom en dur dans `prisma/seed.ts` (`Masvidal` / `Alexandra`).

## Tester la procédure en local depuis zéro

Pour rejouer exactement ce que fera le serveur, sur une base locale vidée :

```bash
# 1. vider entièrement la base (tables, types, historique de migration)
psql "postgresql://postgres:pass@127.0.0.1:5432/vigies" \
  -c 'DROP SCHEMA public CASCADE;' -c 'CREATE SCHEMA public;'

# 2. rejouer la procédure serveur
npm run db:generate         # à ne pas oublier si node_modules a été réinstallé entre-temps
npx prisma migrate deploy
npx prisma db seed

# 3. vérifier que la base obtenue correspond au schéma — doit afficher « No difference detected »
npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma
```

`DROP SCHEMA public CASCADE` supprime aussi la table `_prisma_migrations` et les types enum : c'est la seule façon de simuler une base réellement vierge.

Variante non destructive (garde la base de dev intacte) : créer une base jetable, y pointer `DATABASE_URL` le temps du test, puis la supprimer.

```bash
psql "postgresql://postgres:pass@127.0.0.1:5432/postgres" -c 'CREATE DATABASE vigies_test;'
DATABASE_URL="postgresql://postgres:pass@127.0.0.1:5432/vigies_test?schema=public" npx prisma migrate deploy
DATABASE_URL="postgresql://postgres:pass@127.0.0.1:5432/vigies_test?schema=public" npx prisma db seed
psql "postgresql://postgres:pass@127.0.0.1:5432/postgres" -c 'DROP DATABASE vigies_test;'
```

## Historique des migrations — baseline du 25/07/2026

L'historique a été **écrasé en une migration unique** `prisma/migrations/00000000000000_init/`.

**Pourquoi** : les 22 migrations précédentes ne rejouaient pas sur une base vide. `migrate deploy` échouait à la 8ᵉ (`20260707210000_add_referentiels_tranche_age_…`) avec `ERROR: column "tranche_age" does not exist` — la colonne `Person.tranche_age` avait été ajoutée en local par un `db push`, donc jamais créée par une migration. La base de dev fonctionnait, une base neuve non. Le déploiement serveur était impossible en l'état.

**Ce qui a été fait** :

1. Génération de la baseline depuis le schéma : `prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script`
2. Suppression des 22 dossiers de migration obsolètes
3. Base de dev réalignée sans perte de données : purge de `_prisma_migrations` puis `prisma migrate resolve --applied 00000000000000_init`
4. Vérification sur une base jetable : `migrate deploy` puis `db seed` passent de bout en bout, et `migrate diff` ne détecte aucun écart avec `prisma/schema.prisma`

**Conséquence** : toute instance déjà déployée sur l'ancien historique serait désynchronisée. Aucune n'existe à ce jour — la baseline est sans risque.

## Ajouter une migration par la suite

```bash
# poste de dev, après modification de prisma/schema.prisma
npm run db:migrate            # prisma migrate dev — crée le fichier SQL et l'applique en local
git add prisma/migrations/    # le dossier de migration se commite avec le schéma
```

Puis en production : `npx prisma migrate deploy`.

Ne pas utiliser `npm run db:push` sur une base dont le schéma est suivi par des migrations : c'est précisément ce qui a cassé l'historique précédent. `db push` reste réservé au prototypage sur une base jetable.

## Points de vigilance

| Point | Détail |
|---|---|
| `npm ci --omit=dev` | Casse le seed : `tsx` est une `devDependency`, `npx` tenterait alors de le télécharger à l'exécution. Installer les devDependencies, seeder, puis élaguer si besoin |
| `npm ci` supprime `node_modules` | Le client Prisma généré (`node_modules/.prisma/client`) part avec, et Prisma 7 ne le régénère pas tout seul. Symptôme au seed : `Cannot find module '.prisma/client/default'`. Remède : `npx prisma generate`, déjà intégré aux procédures ci-dessus |
| Scripts `db:*` | Dépendent de `nvm` ; inutilisables sur le serveur |
| `migrate deploy` interrompu | En cas d'échec, Prisma refuse les migrations suivantes tant que l'échec n'est pas résolu (`prisma migrate resolve --rolled-back <nom>`) |
