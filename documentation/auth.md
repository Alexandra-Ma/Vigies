# Authentification, rôles & permissions

## Contexte

Avant cette itération, l'app n'avait aucune authentification : pas de login, pas de session, pas de hash de mot de passe. Le `TopBar` affichait un faux utilisateur en dur, et les pages `/admin/utilisateurs` et `/admin/roles` étaient 100% mock (`lib/admin-data.ts`), sans appel réseau ni persistance.

Objectif : permettre de mettre l'app en prod pour la faire tester à une première utilisatrice, avec une authentification réelle, deux rôles (Administrateur/Utilisateur), une gestion des utilisateurs fonctionnelle, et une base RBAC (Role/Permission) prête pour des permissions plus fines à l'avenir.

## Découverte importante — Proxy plutôt que Middleware

Cette version de Next.js (16.2.5) a renommé `middleware.ts` en **`proxy.ts`** (fichier à la racine du projet, export d'une fonction `proxy()` + `config.matcher`). Il tourne par défaut sur le runtime **Node.js** (et non Edge). Voir `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md`.

`next.config.ts` avait déjà `experimental.authInterrupts: true`, et `app/forbidden.tsx` / `app/unauthorized.tsx` existaient déjà — réutilisés ici avec `forbidden()` / `unauthorized()` de `next/navigation`.

## Modèle de données

Migration : `prisma/migrations/20260708130000_add_auth_rbac/`.

- **`Utilisateur`** (existant, modifié) : `roles String[]` remplacé par `role_id` (FK vers `Role`), ajout de `statut` (`PENDING` | `ACTIVE` | `DISABLED`) et `last_login_at`.
- **`Role`** : `id, key (unique : 'ADMINISTRATEUR' | 'UTILISATEUR'), label, description`.
- **`Permission`** : `id, key (unique, ex. 'maraude.read', 'admin.users' — repris du catalogue `lib/admin-data.ts`), label, category`.
- **`RolePermission`** : table de jointure explicite (`@@id([role_id, permission_id])`), cohérente avec le style déjà utilisé dans ce schéma pour les m2m.
- **`Session`** : sessions serveur révocables. `token_hash` (SHA-256 du token brut — le token brut n'est jamais stocké), `expires_at`. "Forcer la déconnexion" = suppression des lignes de cet utilisateur.
- **`Invitation`** : invitation ET reset mot de passe (même mécanisme, champ `kind`). `token_hash` (SHA-256), `expires_at`, `used_at`.

**Important** : la migration a été créée via `prisma db push` + `prisma migrate diff` (schéma-à-schéma) + `prisma migrate resolve --applied`, car `prisma migrate dev` échoue sur ce projet à cause d'un historique de migrations déjà cassé (voir section "Problème pré-existant découvert" plus bas) — non lié à l'auth, mais qui bloque `migrate dev`/`migrate deploy` pour n'importe quel changement de schéma.

### Rôles et permissions seedées

- **Administrateur** : toutes les permissions du catalogue `PERMISSIONS`.
- **Utilisateur** : tout sauf `admin.*`, `people.delete`, `stats.export` (lecture/écriture terrain, sans administration ni actions sensibles RGPD).

Seule la distinction "est administrateur ?" est appliquée pour l'instant (gate de `/admin/*`). La vérification fine par permission individuelle est un chantier futur — les tables existent déjà pour ça.

`/admin/roles` reste volontairement un mock visuel (bandeau "en construction" ajouté) : les 5 rôles/11 permissions y sont fictifs et non connectés à une vraie gestion des permissions.

## Sessions

- Cookie `vigies_session` : token opaque aléatoire (32 octets, `crypto.randomBytes`, base64url) — pas de JWT. `httpOnly`, `secure` en prod, `sameSite: 'lax'`, durée 30 jours.
- Seul `sha256(token)` est stocké en base (table `Session`), jamais le token brut.
- **`proxy.ts`** : vérification "optimiste" — vérifie uniquement la **présence** du cookie (aucun appel BDD, recommandation Next pour un fichier qui tourne sur chaque requête). Si absent et route non publique (`/login`, `/invite/*`) → redirection `/login`.
- **DAL** (`lib/auth/dal.ts`) : vérification "sûre" avec lookup BDD, wrappée dans `cache()` de React.
  - `getCurrentUser()` / `requireUser()` (→ `redirect('/login')` si session invalide/révoquée) / `requireAdmin()` (→ `forbidden()` si rôle ≠ Administrateur) — pour Server Components/layouts.
  - `requireUserApi()` / `requireAdminApi()` (→ `throw AppError(401/403)`) — pour les Route Handlers, qui ne peuvent pas appeler `redirect()`/`forbidden()`.

Un cookie encore présent après une déconnexion forcée ("Forcer la déconnexion") repasse le contrôle optimiste de `proxy.ts` mais échoue au lookup BDD dans `requireUser()`, qui redirige alors vers `/login` — vérifié en test.

## Flux d'invitation (création d'utilisateur)

Pas de mot de passe défini par l'admin : la création d'un utilisateur envoie une invitation par email.

1. Admin renseigne nom/prénom/email/rôle sur `/admin/utilisateurs` → `POST /api/users`.
2. `UserService.createUser` crée l'utilisateur en statut `PENDING` (sans mot de passe), génère un token d'invitation (`AuthService.createInvitation`, kind `INVITE`, expire 24h) et envoie un email via `lib/email.ts` (nodemailer/SMTP).
3. Si l'envoi d'email échoue (ex. SMTP non configuré), l'erreur est logguée mais l'utilisateur est quand même créé — l'admin peut renvoyer un lien via "Envoyer un lien de réinitialisation".
4. L'invité ouvre `/invite/[token]`, définit son mot de passe → `POST /api/auth/invitations/[token]` → `statut` passe à `ACTIVE`.
5. "Envoyer un lien de réinitialisation" (compte déjà actif) réutilise le même mécanisme avec `kind: PASSWORD_RESET`.

Le compte Administrateur bootstrap (vous) est le seul créé sans passer par ce flux — directement par `prisma/seed.ts`, avec un mot de passe fourni via variable d'environnement.

## Restructuration des routes (route group)

Pour que **toute l'application** (hors `/login` et `/invite/[token]`) exige une connexion, les routes qui affichent le `TopBar` ont été déplacées sous `app/(app)/` : `page.tsx`, `accueil/`, `admin/`, `maraude/`, `maraudes/`, `personnes/`, `statistiques/`, `suivis/`. Les parenthèses n'ajoutent pas de segment d'URL.

- `app/layout.tsx` (racine) : ne garde que `<html>/<body>` + script anti-flash thème.
- `app/(app)/layout.tsx` (Server Component) : appelle `requireUser()`, rend `<TopBar>` + le contenu.
- `app/(app)/admin/layout.tsx` : petit Server Component qui appelle `requireAdmin()` puis rend `app/(app)/admin/AdminShell.tsx` (l'ancien layout client, renommé, avec le rail de navigation).

## Fichiers clés

| Fichier | Rôle |
|---|---|
| `prisma/schema.prisma` | Modèles `Utilisateur`, `Role`, `Permission`, `RolePermission`, `Session`, `Invitation` |
| `proxy.ts` | Vérification optimiste (présence cookie) + redirection `/login` |
| `lib/auth/constants.ts` | Nom du cookie de session (partagé proxy/DAL/routes) |
| `lib/auth/dal.ts` | Vérification sûre (lookup BDD) — pages et routes API |
| `lib/services/auth.service.ts` | Authentification, sessions, invitations (hash bcryptjs, tokens SHA-256) |
| `lib/services/user.service.ts` | CRUD utilisateurs (DTO sans `password_hash`) |
| `lib/services/role.service.ts` | Liste des rôles |
| `lib/email.ts` | Envoi d'email d'invitation/reset via nodemailer (SMTP Infomaniak) |
| `app/login/page.tsx` | Formulaire de connexion |
| `app/invite/[token]/page.tsx` | Définition du mot de passe suite à invitation |
| `app/(app)/admin/utilisateurs/page.tsx` | Liste + création + édition + reset + déconnexion forcée |
| `app/(app)/admin/roles/page.tsx` | Mock avec bandeau "en construction" |
| `components/layout/TopBar.tsx` | Utilisateur réel, lien admin conditionnel, déconnexion fonctionnelle |
| `prisma/seed.ts` | Seed rôles/permissions + compte Administrateur bootstrap |

## Variables d'environnement (`.env`)

```env
# SMTP (Infomaniak) — mail.infomaniak.com:587 (STARTTLS) est la config standard Infomaniak.
SMTP_HOST="mail.infomaniak.com"
SMTP_PORT="587"
SMTP_USER=""            # à remplir : identifiant du compte email Infomaniak
SMTP_PASSWORD=""        # à remplir : mot de passe du compte email Infomaniak
SMTP_FROM="vigies@noreply.fr"

APP_URL="http://localhost:3000"   # base des liens d'invitation dans les emails — à mettre à jour en prod

ADMIN_EMAIL="alexandra@vigies.fr"
ADMIN_PASSWORD=""       # à remplir avant `npm run db:seed` — mot de passe du compte admin bootstrap
```

`.env.example` documente les mêmes clés (vides) et est commité (exception ajoutée dans `.gitignore` : `!.env.example`).

**Important sur `ADMIN_PASSWORD`** : le seed ne touche jamais le mot de passe d'un compte admin déjà existant (`upsert` avec `update: {}`), pour ne pas écraser un changement de mot de passe lors d'un re-seed. Pour changer le mot de passe admin après coup, utiliser le flux "Envoyer un lien de réinitialisation" (sur soi-même) depuis `/admin/utilisateurs` une fois le SMTP configuré, plutôt que de modifier `.env` et de relancer le seed.

## Problème pré-existant découvert (hors périmètre auth, à traiter séparément)

`prisma migrate dev` échoue sur ce projet avec une erreur `P3006`/`P3018` lors de la relecture de l'historique complet des migrations sur la base "shadow" : la migration `20260707210000_add_referentiels_tranche_age_situation_familiale_type_maraude` tente d'altérer une colonne `Person.tranche_age` qui n'a en réalité jamais été créée par aucune migration précédente (elle a dû être ajoutée à la base de dev réelle via `db push` à un moment, sans migration correspondante). La base de développement actuelle est saine, mais **cet historique cassé bloquera aussi `prisma migrate deploy` sur une base de production vierge**. À corriger avant un vrai déploiement en production (migration corrective à insérer, ou re-baseline de l'historique).

Pour cette itération, la migration `add_auth_rbac` a donc été appliquée via `prisma db push` (diff direct contre la base réelle), puis un fichier de migration a été généré a posteriori avec `prisma migrate diff --from-schema --to-schema --script` et marqué comme déjà appliqué via `prisma migrate resolve --applied` — le contenu du fichier est identique à ce qu'aurait produit un `migrate dev` fonctionnel.

## Procédure de vérification (déjà exécutée)

1. `npx prisma db push` + `npx prisma generate` — schéma appliqué, client régénéré.
2. `ADMIN_EMAIL`/`ADMIN_PASSWORD` renseignés dans `.env`, `npm run db:seed` — rôles, permissions et compte admin créés ; relancé une 2e fois pour confirmer l'idempotence.
3. `npx next build` — build complet réussi, toutes les routes résolues (confirme la restructuration en route group et que `proxy.ts` est bien détecté).
4. `npm run tsc` — aucune erreur.
5. Tests manuels via `curl` sur un serveur de dev local :
   - Accès à `/` sans cookie → redirection `/login` (proxy).
   - Login avec le compte bootstrap → cookie `vigies_session` posé, accès à `/`, `/admin`, `/admin/utilisateurs`, `/api/users`, `/api/roles`.
   - Création d'un utilisateur (rôle Utilisateur) → statut `PENDING`, email d'invitation tenté (échoue proprement en l'absence de SMTP configuré, sans bloquer la création).
   - Acceptation de l'invitation (preview + définition du mot de passe) → statut passe à `ACTIVE`, connexion possible.
   - Cet utilisateur : accès `/` OK, accès `/admin` → 403 (`forbidden()`).
   - Déconnexion forcée par l'admin → l'utilisateur, cookie toujours présent, est redirigé vers `/login` au prochain accès (revocation prise en compte côté DAL malgré le cookie).
   - Désactivation d'un compte (`DISABLED`) → connexion refusée (message générique).
   - Déconnexion (logout) → session supprimée, accès de nouveau bloqué.
   - Utilisateur de test nettoyé après vérification.

## Ce qu'il reste à faire (hors périmètre de cette itération)

- Renseigner `SMTP_USER`/`SMTP_PASSWORD` (Infomaniak) et `ADMIN_PASSWORD` dans `.env` avant la mise en prod.
- Mettre à jour `APP_URL` avec l'URL réelle de production (utilisée dans les liens d'invitation).
- Corriger l'historique de migrations cassé (voir plus haut) avant tout déploiement via `prisma migrate deploy`.
- Vérification fine des permissions par fonctionnalité (au-delà du simple gate admin/non-admin) — actuellement seules les tables existent, aucune UI de gestion des permissions n'est branchée (`/admin/roles` reste mock).
