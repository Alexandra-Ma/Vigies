-- AlterTable
ALTER TABLE "MesureCategorie" ADD COLUMN     "situation_finale" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "SuiviPersonneSituationFinale" DROP COLUMN "budget_mesures",
DROP COLUMN "insertion_aides",
DROP COLUMN "insertion_orientation",
DROP COLUMN "logement_asll_acces",
DROP COLUMN "logement_asll_maintien",
DROP COLUMN "logement_asll_projet",
DROP COLUMN "mediation_finalite",
DROP COLUMN "mediation_tiers",
DROP COLUMN "mesure_enfance_educative",
DROP COLUMN "mesure_enfance_placement",
DROP COLUMN "sante_acces_droits",
DROP COLUMN "sante_acces_soins",
DROP COLUMN "sante_prevention";

-- DropEnum
DROP TYPE "AccesDroits";

-- DropEnum
DROP TYPE "AccesSoins";

-- DropEnum
DROP TYPE "AsllAcces";

-- DropEnum
DROP TYPE "AsllMaintien";

-- DropEnum
DROP TYPE "AsllProjet";

-- DropEnum
DROP TYPE "InsertionAide";

-- DropEnum
DROP TYPE "InsertionOrientation";

-- DropEnum
DROP TYPE "MediationFinalite";

-- DropEnum
DROP TYPE "MediationTiers";

-- DropEnum
DROP TYPE "MesureBudget";

-- DropEnum
DROP TYPE "PreventionSante";

-- CreateTable
CREATE TABLE "_MesureSituationFinale" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_MesureSituationFinale_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_MesureSituationFinale_B_index" ON "_MesureSituationFinale"("B");

-- AddForeignKey
ALTER TABLE "_MesureSituationFinale" ADD CONSTRAINT "_MesureSituationFinale_A_fkey" FOREIGN KEY ("A") REFERENCES "Mesure"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MesureSituationFinale" ADD CONSTRAINT "_MesureSituationFinale_B_fkey" FOREIGN KEY ("B") REFERENCES "SuiviPersonneSituationFinale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

