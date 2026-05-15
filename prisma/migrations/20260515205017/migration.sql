/*
  Warnings:

  - You are about to drop the column `ressources` on the `SuiviMaraudeSituationInitiale` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "SuiviMaraude" ADD COLUMN     "maraude_id" TEXT;

-- AlterTable
ALTER TABLE "SuiviMaraudePersonne" ADD COLUMN     "ressources" "RessourceType"[];

-- AlterTable
ALTER TABLE "SuiviMaraudeSituationInitiale" DROP COLUMN "ressources";

-- AddForeignKey
ALTER TABLE "SuiviMaraude" ADD CONSTRAINT "SuiviMaraude_maraude_id_fkey" FOREIGN KEY ("maraude_id") REFERENCES "Maraude"("id") ON DELETE SET NULL ON UPDATE CASCADE;
