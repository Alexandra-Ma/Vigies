-- Detach columns from their enum type (cast to TEXT) so the enum types "TrancheAge" and
-- "SituationFamiliale" can be dropped and their names reused for the new referentiel tables.
ALTER TABLE "Person" ALTER COLUMN "tranche_age" TYPE TEXT USING "tranche_age"::text;
ALTER TABLE "SuiviMaraudePersonne" ALTER COLUMN "tranche_age" TYPE TEXT USING "tranche_age"::text;
ALTER TABLE "SuiviPersonneSituationInitiale" ALTER COLUMN "situation_familiale" TYPE TEXT USING "situation_familiale"::text;

-- DropEnum (now unreferenced by any column)
DROP TYPE "TrancheAge";
DROP TYPE "SituationFamiliale";

-- CreateTable
CREATE TABLE "TrancheAge" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TrancheAge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SituationFamiliale" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "SituationFamiliale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TypeMaraude" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TypeMaraude_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_SuiviMaraudeTypeMaraude" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_SuiviMaraudeTypeMaraude_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "TrancheAge_label_idx" ON "TrancheAge"("label");

-- CreateIndex
CREATE INDEX "SituationFamiliale_label_idx" ON "SituationFamiliale"("label");

-- CreateIndex
CREATE INDEX "TypeMaraude_label_idx" ON "TypeMaraude"("label");

-- CreateIndex
CREATE INDEX "_SuiviMaraudeTypeMaraude_B_index" ON "_SuiviMaraudeTypeMaraude"("B");

-- Seed one row per former enum value (deterministic uuids so the backfill below can reference them)
INSERT INTO "TrancheAge" ("id", "label") VALUES
  ('7048c85b-8e98-47e6-8304-f788b595fa29', '0-6 ans'),
  ('966faa9c-5334-4cb6-8777-a383b2dfe99c', '7-15 ans'),
  ('4311c364-9a28-490e-a37b-77115f3d930a', '16-24 ans'),
  ('06159519-fddc-4283-af26-c4ebb708876b', '25-36 ans'),
  ('0267318c-3104-4c16-b5f1-4bec821daba0', '37-45 ans'),
  ('7a577944-54f0-4d98-8bb8-3d871649f1bc', '46-59 ans'),
  ('4bde58d6-6331-4111-920b-96f4bc424c8a', '60 ans et +');

INSERT INTO "SituationFamiliale" ("id", "label") VALUES
  ('4d65fe7c-bde4-4838-b350-6426559c5fcd', 'Personne seule'),
  ('29866774-b713-48b6-b7df-3b93b8c050a9', 'Famille monoparentale'),
  ('f21fc1fd-b170-4834-8ccb-f75b2a8bab7a', 'Couple sans enfant'),
  ('02346bb2-37c2-49aa-93a0-a0ba5d81e0e1', 'Couple avec enfant');

INSERT INTO "TypeMaraude" ("id", "label") VALUES
  ('0996edf0-1ba6-425e-a644-eb912839934f', 'Jeunes maraude mixte'),
  ('0ade8735-7a8f-4c34-96c0-6ee0e9f2d1a2', 'Famille maraude mixte'),
  ('7e6afe4d-710b-425c-b783-7d037b5ee55f', 'EMR');

-- Backfill Person.tranche_age -> tranche_age_id
ALTER TABLE "Person" ADD COLUMN "tranche_age_id" TEXT;

UPDATE "Person" SET "tranche_age_id" = CASE "tranche_age"
  WHEN 'AGE_0_6' THEN '7048c85b-8e98-47e6-8304-f788b595fa29'
  WHEN 'AGE_7_15' THEN '966faa9c-5334-4cb6-8777-a383b2dfe99c'
  WHEN 'AGE_16_24' THEN '4311c364-9a28-490e-a37b-77115f3d930a'
  WHEN 'AGE_25_36' THEN '06159519-fddc-4283-af26-c4ebb708876b'
  WHEN 'AGE_37_45' THEN '0267318c-3104-4c16-b5f1-4bec821daba0'
  WHEN 'AGE_46_59' THEN '7a577944-54f0-4d98-8bb8-3d871649f1bc'
  WHEN 'AGE_60_PLUS' THEN '4bde58d6-6331-4111-920b-96f4bc424c8a'
END
WHERE "tranche_age" IS NOT NULL;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "Person" WHERE "tranche_age" IS NOT NULL AND "tranche_age_id" IS NULL) THEN
    RAISE EXCEPTION 'Person.tranche_age backfill incomplete — unmatched enum value remains';
  END IF;
END $$;

ALTER TABLE "Person" DROP COLUMN "tranche_age";
ALTER TABLE "Person" ADD CONSTRAINT "Person_tranche_age_id_fkey" FOREIGN KEY ("tranche_age_id") REFERENCES "TrancheAge"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill SuiviMaraudePersonne.tranche_age -> tranche_age_id
ALTER TABLE "SuiviMaraudePersonne" ADD COLUMN "tranche_age_id" TEXT;

UPDATE "SuiviMaraudePersonne" SET "tranche_age_id" = CASE "tranche_age"
  WHEN 'AGE_0_6' THEN '7048c85b-8e98-47e6-8304-f788b595fa29'
  WHEN 'AGE_7_15' THEN '966faa9c-5334-4cb6-8777-a383b2dfe99c'
  WHEN 'AGE_16_24' THEN '4311c364-9a28-490e-a37b-77115f3d930a'
  WHEN 'AGE_25_36' THEN '06159519-fddc-4283-af26-c4ebb708876b'
  WHEN 'AGE_37_45' THEN '0267318c-3104-4c16-b5f1-4bec821daba0'
  WHEN 'AGE_46_59' THEN '7a577944-54f0-4d98-8bb8-3d871649f1bc'
  WHEN 'AGE_60_PLUS' THEN '4bde58d6-6331-4111-920b-96f4bc424c8a'
END
WHERE "tranche_age" IS NOT NULL;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "SuiviMaraudePersonne" WHERE "tranche_age" IS NOT NULL AND "tranche_age_id" IS NULL) THEN
    RAISE EXCEPTION 'SuiviMaraudePersonne.tranche_age backfill incomplete — unmatched enum value remains';
  END IF;
END $$;

ALTER TABLE "SuiviMaraudePersonne" DROP COLUMN "tranche_age";
ALTER TABLE "SuiviMaraudePersonne" ADD CONSTRAINT "SuiviMaraudePersonne_tranche_age_id_fkey" FOREIGN KEY ("tranche_age_id") REFERENCES "TrancheAge"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill SuiviPersonneSituationInitiale.situation_familiale -> situation_familiale_id
ALTER TABLE "SuiviPersonneSituationInitiale" ADD COLUMN "situation_familiale_id" TEXT;

UPDATE "SuiviPersonneSituationInitiale" SET "situation_familiale_id" = CASE "situation_familiale"
  WHEN 'PERSONNE_SEULE' THEN '4d65fe7c-bde4-4838-b350-6426559c5fcd'
  WHEN 'FAMILLE_MONOPARENTALE' THEN '29866774-b713-48b6-b7df-3b93b8c050a9'
  WHEN 'COUPLE_SANS_ENFANT' THEN 'f21fc1fd-b170-4834-8ccb-f75b2a8bab7a'
  WHEN 'COUPLE_AVEC_ENFANT' THEN '02346bb2-37c2-49aa-93a0-a0ba5d81e0e1'
END
WHERE "situation_familiale" IS NOT NULL;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "SuiviPersonneSituationInitiale" WHERE "situation_familiale" IS NOT NULL AND "situation_familiale_id" IS NULL) THEN
    RAISE EXCEPTION 'SuiviPersonneSituationInitiale.situation_familiale backfill incomplete — unmatched enum value remains';
  END IF;
END $$;

ALTER TABLE "SuiviPersonneSituationInitiale" DROP COLUMN "situation_familiale";
ALTER TABLE "SuiviPersonneSituationInitiale" ADD CONSTRAINT "SuiviPersonneSituationInitiale_situation_familiale_id_fkey" FOREIGN KEY ("situation_familiale_id") REFERENCES "SituationFamiliale"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill SuiviMaraude.mesures (MesureType[]) -> _SuiviMaraudeTypeMaraude join rows
INSERT INTO "_SuiviMaraudeTypeMaraude" ("A", "B")
SELECT sm."id", CASE m.value
  WHEN 'JEUNES_MARAUDE_MIXTE' THEN '0996edf0-1ba6-425e-a644-eb912839934f'
  WHEN 'FAMILLE_MARAUDE_MIXTE' THEN '0ade8735-7a8f-4c34-96c0-6ee0e9f2d1a2'
  WHEN 'EMR' THEN '7e6afe4d-710b-425c-b783-7d037b5ee55f'
END
FROM "SuiviMaraude" sm
CROSS JOIN LATERAL unnest(sm."mesures") AS m(value);

ALTER TABLE "SuiviMaraude" DROP COLUMN "mesures";
DROP TYPE "MesureType";

-- AddForeignKey
ALTER TABLE "_SuiviMaraudeTypeMaraude" ADD CONSTRAINT "_SuiviMaraudeTypeMaraude_A_fkey" FOREIGN KEY ("A") REFERENCES "SuiviMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_SuiviMaraudeTypeMaraude" ADD CONSTRAINT "_SuiviMaraudeTypeMaraude_B_fkey" FOREIGN KEY ("B") REFERENCES "TypeMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;
