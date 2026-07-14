-- Finalise la migration de SuiviPersonneAccompagnement :
--   • mesure : champs legacy (theme/groupe/mesure) supprimés au profit de mesure_id
--   • statut : bascule de l'enum AccompagnementStatut vers le référentiel MesureStatut
-- Périmètre volontairement limité à l'accompagnement (ne touche pas SocialAction).

-- 1. MesureStatut : flags sémantiques + couleur + ordre d'affichage
ALTER TABLE "MesureStatut"
  ADD COLUMN "color" TEXT,
  ADD COLUMN "sort_order" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "is_default" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "is_terminal" BOOLEAN NOT NULL DEFAULT false;

-- 2. Référentiel des statuts (upsert par label) — reprend l'enum AccompagnementStatut
INSERT INTO "MesureStatut" ("id", "label", "color", "sort_order", "is_default", "is_terminal", "is_published") VALUES
  (gen_random_uuid()::text, 'En cours',  '#D97706', 0, false, false, true),
  (gen_random_uuid()::text, 'Engagée',   '#4F46E5', 1, true,  false, true),
  (gen_random_uuid()::text, 'Terminée',  '#059669', 2, false, true,  true),
  (gen_random_uuid()::text, 'Échec',     '#DC2626', 3, false, false, true),
  (gen_random_uuid()::text, 'Suspendue', '#6B7280', 4, false, false, true)
ON CONFLICT ("label") DO UPDATE SET
  "color"       = EXCLUDED."color",
  "sort_order"  = EXCLUDED."sort_order",
  "is_default"  = EXCLUDED."is_default",
  "is_terminal" = EXCLUDED."is_terminal";

-- 3. Backfill : enum statut → ligne MesureStatut correspondante
UPDATE "SuiviPersonneAccompagnement" a
SET "statut_entite_id" = s."id"
FROM "MesureStatut" s
WHERE a."statut_entite_id" IS NULL
  AND s."label" = CASE a."statut"::text
    WHEN 'ENGAGEE'   THEN 'Engagée'
    WHEN 'EN_COURS'  THEN 'En cours'
    WHEN 'TERMINEE'  THEN 'Terminée'
    WHEN 'ECHEC'     THEN 'Échec'
    WHEN 'SUSPENDUE' THEN 'Suspendue'
  END;

-- 4. Filet de sécurité : toute ligne encore orpheline → statut par défaut
UPDATE "SuiviPersonneAccompagnement"
SET "statut_entite_id" = (SELECT "id" FROM "MesureStatut" WHERE "is_default" = true ORDER BY "sort_order" ASC LIMIT 1)
WHERE "statut_entite_id" IS NULL;

-- 5. FK requise + onDelete Restrict
ALTER TABLE "SuiviPersonneAccompagnement" DROP CONSTRAINT "SuiviPersonneAccompagnement_statut_entite_id_fkey";
ALTER TABLE "SuiviPersonneAccompagnement" ALTER COLUMN "statut_entite_id" SET NOT NULL;
ALTER TABLE "SuiviPersonneAccompagnement" ADD CONSTRAINT "SuiviPersonneAccompagnement_statut_entite_id_fkey"
  FOREIGN KEY ("statut_entite_id") REFERENCES "MesureStatut"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 6. Suppression des champs legacy
ALTER TABLE "SuiviPersonneAccompagnement"
  DROP COLUMN "theme",
  DROP COLUMN "groupe",
  DROP COLUMN "mesure",
  DROP COLUMN "statut";

-- 7. Enums désormais inutilisés
DROP TYPE "AccompagnementStatut";
DROP TYPE "AccompagnementTheme";
