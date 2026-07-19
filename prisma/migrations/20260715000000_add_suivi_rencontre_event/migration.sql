-- AlterEnum
ALTER TYPE "JournalKind" ADD VALUE 'RENCONTRE';

-- CreateTable
CREATE TABLE "SuiviRencontreEvent" (
    "id" TEXT NOT NULL,
    "suivi_id" TEXT NOT NULL,
    "maraude_id" TEXT,
    "rencontre_id" TEXT,
    "observations" TEXT,
    "utilisateur_id" TEXT,
    "is_origin" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuiviRencontreEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_PrestationSuiviRencontreEvent" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_PrestationSuiviRencontreEvent_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "SuiviRencontreEvent_suivi_id_idx" ON "SuiviRencontreEvent"("suivi_id");

-- CreateIndex
CREATE INDEX "SuiviRencontreEvent_maraude_id_idx" ON "SuiviRencontreEvent"("maraude_id");

-- CreateIndex
CREATE INDEX "SuiviRencontreEvent_rencontre_id_idx" ON "SuiviRencontreEvent"("rencontre_id");

-- CreateIndex
CREATE UNIQUE INDEX "SuiviRencontreEvent_suivi_id_rencontre_id_key" ON "SuiviRencontreEvent"("suivi_id", "rencontre_id");

-- CreateIndex
CREATE INDEX "_PrestationSuiviRencontreEvent_B_index" ON "_PrestationSuiviRencontreEvent"("B");

-- AddForeignKey
ALTER TABLE "SuiviRencontreEvent" ADD CONSTRAINT "SuiviRencontreEvent_suivi_id_fkey" FOREIGN KEY ("suivi_id") REFERENCES "SuiviMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviRencontreEvent" ADD CONSTRAINT "SuiviRencontreEvent_maraude_id_fkey" FOREIGN KEY ("maraude_id") REFERENCES "Maraude"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviRencontreEvent" ADD CONSTRAINT "SuiviRencontreEvent_rencontre_id_fkey" FOREIGN KEY ("rencontre_id") REFERENCES "Rencontre"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviRencontreEvent" ADD CONSTRAINT "SuiviRencontreEvent_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "Utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PrestationSuiviRencontreEvent" ADD CONSTRAINT "_PrestationSuiviRencontreEvent_A_fkey" FOREIGN KEY ("A") REFERENCES "Prestation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PrestationSuiviRencontreEvent" ADD CONSTRAINT "_PrestationSuiviRencontreEvent_B_fkey" FOREIGN KEY ("B") REFERENCES "SuiviRencontreEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
