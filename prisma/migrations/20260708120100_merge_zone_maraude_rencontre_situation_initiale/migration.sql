-- Unify three previously-separate "zone" concepts (zones de stationnement enum,
-- zone de maraude free text, zone de rencontre free text) onto the shared Zone
-- referential table introduced in the previous migration.

-- ── SuiviPersonneSituationInitiale.zones_stationnement (enum[]) -> Zone[] (M2M) ──

CREATE TABLE "_ZoneSituationInitiale" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ZoneSituationInitiale_AB_pkey" PRIMARY KEY ("A","B")
);
CREATE INDEX "_ZoneSituationInitiale_B_index" ON "_ZoneSituationInitiale"("B");

INSERT INTO "_ZoneSituationInitiale" ("A", "B")
SELECT spsi.id, z.id
FROM "SuiviPersonneSituationInitiale" spsi
CROSS JOIN LATERAL unnest(spsi."zones_stationnement") AS m(value)
JOIN "Zone" z ON z.label = CASE m.value
  WHEN 'PERPIGNAN' THEN 'Perpignan'
  WHEN 'PIA' THEN 'Pia'
  WHEN 'RIVESALTES' THEN 'Rivesaltes'
  WHEN 'BOMPAS' THEN 'Bompas'
  WHEN 'CABESTANY' THEN 'Cabestany'
  WHEN 'ARGELES_SUR_MER' THEN 'Argelès-sur-Mer'
  WHEN 'CANET' THEN 'Canet'
  WHEN 'SAINTE_MARIE' THEN 'Sainte-Marie'
  WHEN 'CORNEILLA_DEL_VERCOL' THEN 'Corneilla-del-Vercol'
  WHEN 'ELNE' THEN 'Elne'
  WHEN 'ILLE_SUR_TET' THEN 'Ille-sur-Têt'
  WHEN 'LE_SOLER' THEN 'Le Soler'
  WHEN 'SALSES_LE_CHATEAU' THEN 'Salses-le-Château'
  WHEN 'SAINT_LAURENT_SALANQUE' THEN 'Saint-Laurent-de-la-Salanque'
  WHEN 'HORS_DEPARTEMENT' THEN 'Hors département'
END;

DO $$ BEGIN
  IF (
    SELECT COALESCE(SUM(array_length("zones_stationnement", 1)), 0) FROM "SuiviPersonneSituationInitiale"
  ) != (
    SELECT COUNT(*) FROM "_ZoneSituationInitiale"
  ) THEN
    RAISE EXCEPTION 'zones_stationnement backfill incomplete — row count mismatch';
  END IF;
END $$;

ALTER TABLE "SuiviPersonneSituationInitiale" DROP COLUMN "zones_stationnement";
DROP TYPE "ZoneStationnement";

-- ── Maraude.zone (free text) -> zone_id (FK) ──

-- Auto-create a Zone row for any existing free-text value with no matching entry yet
-- (consistent with the "type a new zone, it becomes a real entry" philosophy).
INSERT INTO "Zone" ("id", "label")
SELECT gen_random_uuid()::text, v.zone
FROM (SELECT DISTINCT btrim("zone") AS zone FROM "Maraude" WHERE "zone" IS NOT NULL) v
WHERE NOT EXISTS (SELECT 1 FROM "Zone" z WHERE z.label = v.zone);

ALTER TABLE "Maraude" ADD COLUMN "zone_id" TEXT;

UPDATE "Maraude" m
SET "zone_id" = z.id
FROM "Zone" z
WHERE m."zone" IS NOT NULL AND z.label = btrim(m."zone");

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "Maraude" WHERE "zone" IS NOT NULL AND "zone_id" IS NULL) THEN
    RAISE EXCEPTION 'Maraude.zone backfill incomplete — unmatched value remains';
  END IF;
END $$;

ALTER TABLE "Maraude" DROP COLUMN "zone";
ALTER TABLE "Maraude" ADD CONSTRAINT "Maraude_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "Zone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ── Rencontre.location_specific (free text) -> zone_id (FK) ──

INSERT INTO "Zone" ("id", "label")
SELECT gen_random_uuid()::text, v.loc
FROM (SELECT DISTINCT btrim("location_specific") AS loc FROM "Rencontre" WHERE "location_specific" IS NOT NULL) v
WHERE NOT EXISTS (SELECT 1 FROM "Zone" z WHERE z.label = v.loc);

ALTER TABLE "Rencontre" ADD COLUMN "zone_id" TEXT;

UPDATE "Rencontre" r
SET "zone_id" = z.id
FROM "Zone" z
WHERE r."location_specific" IS NOT NULL AND z.label = btrim(r."location_specific");

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "Rencontre" WHERE "location_specific" IS NOT NULL AND "zone_id" IS NULL) THEN
    RAISE EXCEPTION 'Rencontre.location_specific backfill incomplete — unmatched value remains';
  END IF;
END $$;

ALTER TABLE "Rencontre" DROP COLUMN "location_specific";
ALTER TABLE "Rencontre" ADD CONSTRAINT "Rencontre_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "Zone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ── AddForeignKey (M2M join table) ──

ALTER TABLE "_ZoneSituationInitiale" ADD CONSTRAINT "_ZoneSituationInitiale_A_fkey" FOREIGN KEY ("A") REFERENCES "SuiviPersonneSituationInitiale"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_ZoneSituationInitiale" ADD CONSTRAINT "_ZoneSituationInitiale_B_fkey" FOREIGN KEY ("B") REFERENCES "Zone"("id") ON DELETE CASCADE ON UPDATE CASCADE;
