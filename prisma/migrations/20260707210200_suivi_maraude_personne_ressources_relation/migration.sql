-- CreateTable
-- SuiviMaraudePersonne has a composite primary key (suivi_id, person_id), so it cannot use
-- Prisma's implicit many-to-many mechanism (which requires a single-column @id). This explicit
-- join table is the equivalent of the implicit M2M already used for RessourceFinanciere elsewhere.
CREATE TABLE "SuiviMaraudePersonneRessource" (
    "suivi_id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "ressource_id" TEXT NOT NULL,

    CONSTRAINT "SuiviMaraudePersonneRessource_pkey" PRIMARY KEY ("suivi_id","person_id","ressource_id")
);

-- Backfill SuiviMaraudePersonne.ressources (RessourceType[]) -> SuiviMaraudePersonneRessource rows,
-- matching against RessourceFinanciere.label (RessourceType maps 1:1 onto the existing seed).
INSERT INTO "SuiviMaraudePersonneRessource" ("suivi_id", "person_id", "ressource_id")
SELECT smp."suivi_id", smp."person_id", r.id
FROM "SuiviMaraudePersonne" smp
CROSS JOIN LATERAL unnest(smp."ressources") AS m(value)
JOIN "RessourceFinanciere" r ON r.label = CASE m.value
  WHEN 'SANS_RESSOURCES' THEN 'Sans ressources'
  WHEN 'RSA_SOCLE' THEN 'RSA socle'
  WHEN 'RSA_ACTIVITE' THEN 'RSA activité'
  WHEN 'RSA_MAJORE' THEN 'RSA majoré'
  WHEN 'AAH' THEN 'AAH'
  WHEN 'POLE_EMPLOI' THEN 'Pôle Emploi'
  WHEN 'GARANTIE_JEUNE' THEN 'Garantie Jeune'
  WHEN 'FORMATION_TRAVAIL' THEN 'Formation / travail'
  WHEN 'RETRAITE' THEN 'Retraite'
END;

DO $$ BEGIN
  IF (
    SELECT COALESCE(SUM(array_length("ressources", 1)), 0) FROM "SuiviMaraudePersonne"
  ) != (
    SELECT COUNT(*) FROM "SuiviMaraudePersonneRessource"
  ) THEN
    RAISE EXCEPTION 'SuiviMaraudePersonne.ressources backfill incomplete — row count mismatch';
  END IF;
END $$;

ALTER TABLE "SuiviMaraudePersonne" DROP COLUMN "ressources";
DROP TYPE "RessourceType";

-- AddForeignKey
ALTER TABLE "SuiviMaraudePersonneRessource" ADD CONSTRAINT "SuiviMaraudePersonneRessource_suivi_id_person_id_fkey" FOREIGN KEY ("suivi_id", "person_id") REFERENCES "SuiviMaraudePersonne"("suivi_id", "person_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SuiviMaraudePersonneRessource" ADD CONSTRAINT "SuiviMaraudePersonneRessource_ressource_id_fkey" FOREIGN KEY ("ressource_id") REFERENCES "RessourceFinanciere"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
