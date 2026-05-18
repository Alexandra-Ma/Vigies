/*
  Warnings:

  - You are about to drop the column `mesures_enfants` on the `SuiviMaraudeSituationInitiale` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "SuiviMaraudeSituationInitiale" DROP COLUMN "mesures_enfants";

-- DropEnum
DROP TYPE "MesureEnfant";
