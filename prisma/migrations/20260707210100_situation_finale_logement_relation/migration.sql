-- Insert the Logement rows that only existed as LogementFinal enum values and had no
-- equivalent row yet in the shared "Logement" referentiel (used for logement à l'entrée).
INSERT INTO "Logement" ("id", "label") VALUES
  ('5355d8fc-614d-43ca-b8f8-422449546cff', 'IML'),
  ('73a271f2-6fcd-497f-91dc-a2cc773bfe60', 'Maison de retraite'),
  ('66071bd4-3d16-4e7a-8f03-c7c31c95f9ce', 'ACT'),
  ('bd3cb6fc-555f-434a-b851-ff9f00287c1f', 'Maison relais'),
  ('614a1555-21fc-4a40-8f26-af710401ed41', 'LHSS');

-- Backfill SuiviPersonneSituationFinale.situation_finale_logement -> situation_finale_logement_id
-- by matching against Logement.label (existing Logement rows have non-deterministic uuids from
-- the application seed script, so id-literal matching isn't possible for the pre-existing values).
ALTER TABLE "SuiviPersonneSituationFinale" ADD COLUMN "situation_finale_logement_id" TEXT;

UPDATE "SuiviPersonneSituationFinale" f
SET "situation_finale_logement_id" = l.id
FROM "Logement" l
WHERE f."situation_finale_logement" IS NOT NULL
  AND l.label = CASE f."situation_finale_logement"
    WHEN 'LOGEMENT_PRIVE' THEN 'Logement privé'
    WHEN 'LOGEMENT_PUBLIC' THEN 'Logement public'
    WHEN 'IML' THEN 'IML'
    WHEN 'MAISON_RETRAITE' THEN 'Maison de retraite'
    WHEN 'ACT' THEN 'ACT'
    WHEN 'HEBERGEMENT_TIERS' THEN 'Hébergement tiers'
    WHEN 'MAISON_RELAIS' THEN 'Maison relais'
    WHEN 'LHSS' THEN 'LHSS'
    WHEN 'RUE' THEN 'Rue'
    WHEN 'CHRS' THEN 'CHRS'
    WHEN 'CARAVANE' THEN 'Caravane'
    WHEN 'SQUAT' THEN 'Squat'
    WHEN 'BIDONVILLE' THEN 'Bidonville'
  END;

DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM "SuiviPersonneSituationFinale"
    WHERE "situation_finale_logement" IS NOT NULL AND "situation_finale_logement_id" IS NULL
  ) THEN
    RAISE EXCEPTION 'SuiviPersonneSituationFinale.situation_finale_logement backfill incomplete — unmatched value remains';
  END IF;
END $$;

ALTER TABLE "SuiviPersonneSituationFinale" DROP COLUMN "situation_finale_logement";
DROP TYPE "LogementFinal";

ALTER TABLE "SuiviPersonneSituationFinale" ADD CONSTRAINT "SuiviPersonneSituationFinale_situation_finale_logement_id_fkey" FOREIGN KEY ("situation_finale_logement_id") REFERENCES "Logement"("id") ON DELETE SET NULL ON UPDATE CASCADE;
