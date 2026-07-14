-- Unifie SuiviPersonneSituationInitiale + SuiviPersonneSituationFinale en une table
-- snapshot unique SuiviPersonneSituation (discriminée par `moment`), axes symétriques.
-- Absorbe les ressources d'intake (SuiviMaraudePersonneRessource) dans le snapshot INITIALE.
-- Supprime PersonneSituation (morte).

-- 1. Enum
CREATE TYPE "SituationMoment" AS ENUM ('INITIALE', 'FINALE');

-- 2. Nouvelle table + jonctions implicites
CREATE TABLE "SuiviPersonneSituation" (
    "id" TEXT NOT NULL,
    "suivi_id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "moment" "SituationMoment" NOT NULL,
    "situation_familiale_id" TEXT,
    "notes" TEXT,
    "captured_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SuiviPersonneSituation_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "_LogementSituation" ("A" TEXT NOT NULL, "B" TEXT NOT NULL, CONSTRAINT "_LogementSituation_AB_pkey" PRIMARY KEY ("A","B"));
CREATE TABLE "_RessourceFinanciereSituation" ("A" TEXT NOT NULL, "B" TEXT NOT NULL, CONSTRAINT "_RessourceFinanciereSituation_AB_pkey" PRIMARY KEY ("A","B"));
CREATE TABLE "_MesureSituation" ("A" TEXT NOT NULL, "B" TEXT NOT NULL, CONSTRAINT "_MesureSituation_AB_pkey" PRIMARY KEY ("A","B"));
CREATE TABLE "_ZoneSituation" ("A" TEXT NOT NULL, "B" TEXT NOT NULL, CONSTRAINT "_ZoneSituation_AB_pkey" PRIMARY KEY ("A","B"));

CREATE INDEX "SuiviPersonneSituation_suivi_id_person_id_idx" ON "SuiviPersonneSituation"("suivi_id", "person_id");
CREATE INDEX "SuiviPersonneSituation_person_id_captured_at_idx" ON "SuiviPersonneSituation"("person_id", "captured_at");
CREATE UNIQUE INDEX "SuiviPersonneSituation_suivi_id_person_id_moment_key" ON "SuiviPersonneSituation"("suivi_id", "person_id", "moment");
CREATE INDEX "_LogementSituation_B_index" ON "_LogementSituation"("B");
CREATE INDEX "_RessourceFinanciereSituation_B_index" ON "_RessourceFinanciereSituation"("B");
CREATE INDEX "_MesureSituation_B_index" ON "_MesureSituation"("B");
CREATE INDEX "_ZoneSituation_B_index" ON "_ZoneSituation"("B");

ALTER TABLE "SuiviPersonneSituation" ADD CONSTRAINT "SuiviPersonneSituation_suivi_id_person_id_fkey" FOREIGN KEY ("suivi_id", "person_id") REFERENCES "SuiviMaraudePersonne"("suivi_id", "person_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SuiviPersonneSituation" ADD CONSTRAINT "SuiviPersonneSituation_situation_familiale_id_fkey" FOREIGN KEY ("situation_familiale_id") REFERENCES "SituationFamiliale"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "_LogementSituation" ADD CONSTRAINT "_LogementSituation_A_fkey" FOREIGN KEY ("A") REFERENCES "Logement"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_LogementSituation" ADD CONSTRAINT "_LogementSituation_B_fkey" FOREIGN KEY ("B") REFERENCES "SuiviPersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_RessourceFinanciereSituation" ADD CONSTRAINT "_RessourceFinanciereSituation_A_fkey" FOREIGN KEY ("A") REFERENCES "RessourceFinanciere"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_RessourceFinanciereSituation" ADD CONSTRAINT "_RessourceFinanciereSituation_B_fkey" FOREIGN KEY ("B") REFERENCES "SuiviPersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_MesureSituation" ADD CONSTRAINT "_MesureSituation_A_fkey" FOREIGN KEY ("A") REFERENCES "Mesure"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_MesureSituation" ADD CONSTRAINT "_MesureSituation_B_fkey" FOREIGN KEY ("B") REFERENCES "SuiviPersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_ZoneSituation" ADD CONSTRAINT "_ZoneSituation_A_fkey" FOREIGN KEY ("A") REFERENCES "SuiviPersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_ZoneSituation" ADD CONSTRAINT "_ZoneSituation_B_fkey" FOREIGN KEY ("B") REFERENCES "Zone"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- 3. Backfill (id des anciennes lignes réutilisé comme id de snapshot → jonctions copiées verbatim)
INSERT INTO "SuiviPersonneSituation"(id,suivi_id,person_id,moment,situation_familiale_id,notes,captured_at,updated_at)
SELECT id,suivi_id,person_id,'INITIALE',situation_familiale_id,notes,now(),now() FROM "SuiviPersonneSituationInitiale";

INSERT INTO "SuiviPersonneSituation"(id,suivi_id,person_id,moment,captured_at,updated_at)
SELECT gen_random_uuid()::text,r.suivi_id,r.person_id,'INITIALE',now(),now()
FROM (SELECT DISTINCT suivi_id,person_id FROM "SuiviMaraudePersonneRessource") r
WHERE NOT EXISTS (SELECT 1 FROM "SuiviPersonneSituation" s WHERE s.suivi_id=r.suivi_id AND s.person_id=r.person_id AND s.moment='INITIALE');

INSERT INTO "_LogementSituation"("A","B") SELECT "A","B" FROM "_LogementSituationInitiale";
INSERT INTO "_ZoneSituation"("A","B") SELECT "A","B" FROM "_ZoneSituationInitiale";

INSERT INTO "_RessourceFinanciereSituation"("A","B")
SELECT r.ressource_id, s.id FROM "SuiviMaraudePersonneRessource" r
JOIN "SuiviPersonneSituation" s ON s.suivi_id=r.suivi_id AND s.person_id=r.person_id AND s.moment='INITIALE';

INSERT INTO "SuiviPersonneSituation"(id,suivi_id,person_id,moment,notes,captured_at,updated_at)
SELECT id,suivi_id,person_id,'FINALE',notes,now(),now() FROM "SuiviPersonneSituationFinale";

INSERT INTO "_LogementSituation"("A","B")
SELECT situation_finale_logement_id, id FROM "SuiviPersonneSituationFinale" WHERE situation_finale_logement_id IS NOT NULL;
INSERT INTO "_RessourceFinanciereSituation"("A","B") SELECT "A","B" FROM "_RessourceFinanciereSituationFinale";
INSERT INTO "_MesureSituation"("A","B") SELECT "A","B" FROM "_MesureSituationFinale";

-- 4. Suppression des anciennes structures (CASCADE couvre leurs jonctions/FKs)
DROP TABLE IF EXISTS "SuiviPersonneSituationInitiale" CASCADE;
DROP TABLE IF EXISTS "SuiviPersonneSituationFinale" CASCADE;
DROP TABLE IF EXISTS "SuiviMaraudePersonneRessource" CASCADE;
DROP TABLE IF EXISTS "PersonneSituation" CASCADE;
DROP TABLE IF EXISTS "_LogementSituationInitiale" CASCADE;
DROP TABLE IF EXISTS "_ZoneSituationInitiale" CASCADE;
DROP TABLE IF EXISTS "_RessourceFinanciereSituationFinale" CASCADE;
DROP TABLE IF EXISTS "_MesureSituationFinale" CASCADE;
DROP TABLE IF EXISTS "_LogementPersonneSituation" CASCADE;
DROP TABLE IF EXISTS "_RessourceFinancierePersonneSituation" CASCADE;
