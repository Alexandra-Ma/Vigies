/*
  Warnings:

  - You are about to drop the `SuiviMaraudeSituationFinale` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SuiviMaraudeSituationInitiale` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_LogementToPersonneSituation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_PersonneSituationToRessourceFinanciere` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "SuiviMaraudeSituationFinale" DROP CONSTRAINT "SuiviMaraudeSituationFinale_suivi_id_fkey";

-- DropForeignKey
ALTER TABLE "SuiviMaraudeSituationInitiale" DROP CONSTRAINT "SuiviMaraudeSituationInitiale_suivi_id_fkey";

-- DropForeignKey
ALTER TABLE "_LogementToPersonneSituation" DROP CONSTRAINT "_LogementToPersonneSituation_A_fkey";

-- DropForeignKey
ALTER TABLE "_LogementToPersonneSituation" DROP CONSTRAINT "_LogementToPersonneSituation_B_fkey";

-- DropForeignKey
ALTER TABLE "_PersonneSituationToRessourceFinanciere" DROP CONSTRAINT "_PersonneSituationToRessourceFinanciere_A_fkey";

-- DropForeignKey
ALTER TABLE "_PersonneSituationToRessourceFinanciere" DROP CONSTRAINT "_PersonneSituationToRessourceFinanciere_B_fkey";

-- AlterTable
ALTER TABLE "Maraude" ADD COLUMN     "zone" TEXT;

-- AlterTable
ALTER TABLE "SuiviMaraude" ADD COLUMN     "mesures" "MesureType"[];

-- DropTable
DROP TABLE "SuiviMaraudeSituationFinale";

-- DropTable
DROP TABLE "SuiviMaraudeSituationInitiale";

-- DropTable
DROP TABLE "_LogementToPersonneSituation";

-- DropTable
DROP TABLE "_PersonneSituationToRessourceFinanciere";

-- CreateTable
CREATE TABLE "SuiviPersonneSituationInitiale" (
    "id" TEXT NOT NULL,
    "suivi_id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "situation_familiale" "SituationFamiliale",
    "zones_stationnement" "ZoneStationnement"[],
    "notes" TEXT,

    CONSTRAINT "SuiviPersonneSituationInitiale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuiviPersonneSituationFinale" (
    "id" TEXT NOT NULL,
    "suivi_id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "sante_acces_droits" "AccesDroits"[],
    "sante_acces_soins" "AccesSoins"[],
    "sante_prevention" "PreventionSante"[],
    "mesure_enfance_placement" BOOLEAN NOT NULL DEFAULT false,
    "mesure_enfance_educative" BOOLEAN NOT NULL DEFAULT false,
    "logement_asll_projet" "AsllProjet"[],
    "logement_asll_acces" "AsllAcces"[],
    "logement_asll_maintien" "AsllMaintien"[],
    "mediation_tiers" "MediationTiers"[],
    "mediation_finalite" "MediationFinalite"[],
    "budget_mesures" "MesureBudget"[],
    "insertion_orientation" "InsertionOrientation"[],
    "insertion_aides" "InsertionAide"[],
    "situation_finale_logement" "LogementFinal",
    "notes" TEXT,

    CONSTRAINT "SuiviPersonneSituationFinale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_LogementPersonneSituation" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_LogementPersonneSituation_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_LogementSituationInitiale" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_LogementSituationInitiale_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_RessourceFinanciereSituationFinale" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_RessourceFinanciereSituationFinale_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_RessourceFinancierePersonneSituation" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_RessourceFinancierePersonneSituation_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuiviPersonneSituationInitiale_suivi_id_person_id_key" ON "SuiviPersonneSituationInitiale"("suivi_id", "person_id");

-- CreateIndex
CREATE UNIQUE INDEX "SuiviPersonneSituationFinale_suivi_id_person_id_key" ON "SuiviPersonneSituationFinale"("suivi_id", "person_id");

-- CreateIndex
CREATE INDEX "_LogementPersonneSituation_B_index" ON "_LogementPersonneSituation"("B");

-- CreateIndex
CREATE INDEX "_LogementSituationInitiale_B_index" ON "_LogementSituationInitiale"("B");

-- CreateIndex
CREATE INDEX "_RessourceFinanciereSituationFinale_B_index" ON "_RessourceFinanciereSituationFinale"("B");

-- CreateIndex
CREATE INDEX "_RessourceFinancierePersonneSituation_B_index" ON "_RessourceFinancierePersonneSituation"("B");

-- AddForeignKey
ALTER TABLE "SuiviPersonneSituationInitiale" ADD CONSTRAINT "SuiviPersonneSituationInitiale_suivi_id_person_id_fkey" FOREIGN KEY ("suivi_id", "person_id") REFERENCES "SuiviMaraudePersonne"("suivi_id", "person_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviPersonneSituationFinale" ADD CONSTRAINT "SuiviPersonneSituationFinale_suivi_id_person_id_fkey" FOREIGN KEY ("suivi_id", "person_id") REFERENCES "SuiviMaraudePersonne"("suivi_id", "person_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LogementPersonneSituation" ADD CONSTRAINT "_LogementPersonneSituation_A_fkey" FOREIGN KEY ("A") REFERENCES "Logement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LogementPersonneSituation" ADD CONSTRAINT "_LogementPersonneSituation_B_fkey" FOREIGN KEY ("B") REFERENCES "PersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LogementSituationInitiale" ADD CONSTRAINT "_LogementSituationInitiale_A_fkey" FOREIGN KEY ("A") REFERENCES "Logement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LogementSituationInitiale" ADD CONSTRAINT "_LogementSituationInitiale_B_fkey" FOREIGN KEY ("B") REFERENCES "SuiviPersonneSituationInitiale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RessourceFinanciereSituationFinale" ADD CONSTRAINT "_RessourceFinanciereSituationFinale_A_fkey" FOREIGN KEY ("A") REFERENCES "RessourceFinanciere"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RessourceFinanciereSituationFinale" ADD CONSTRAINT "_RessourceFinanciereSituationFinale_B_fkey" FOREIGN KEY ("B") REFERENCES "SuiviPersonneSituationFinale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RessourceFinancierePersonneSituation" ADD CONSTRAINT "_RessourceFinancierePersonneSituation_A_fkey" FOREIGN KEY ("A") REFERENCES "PersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RessourceFinancierePersonneSituation" ADD CONSTRAINT "_RessourceFinancierePersonneSituation_B_fkey" FOREIGN KEY ("B") REFERENCES "RessourceFinanciere"("id") ON DELETE CASCADE ON UPDATE CASCADE;
