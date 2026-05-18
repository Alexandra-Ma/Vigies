-- CreateEnum
CREATE TYPE "AccompagnementTheme" AS ENUM ('SANTE', 'ENFANCE', 'LOGEMENT', 'MEDIATION', 'BUDGET', 'INSERTION');

-- CreateEnum
CREATE TYPE "AccompagnementStatut" AS ENUM ('ENGAGEE', 'EN_COURS', 'TERMINEE', 'ECHEC', 'SUSPENDUE');

-- CreateEnum
CREATE TYPE "JournalKind" AS ENUM ('CREATION', 'EDIT', 'MESURE', 'STATUS', 'NOTE');

-- CreateTable
CREATE TABLE "SuiviJournalEntry" (
    "id" TEXT NOT NULL,
    "suivi_id" TEXT NOT NULL,
    "kind" "JournalKind" NOT NULL,
    "text" TEXT NOT NULL,
    "icon" TEXT,
    "theme_color" TEXT,
    "person_label" TEXT,
    "agent" TEXT NOT NULL DEFAULT '?',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuiviJournalEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuiviPersonneAccompagnement" (
    "id" TEXT NOT NULL,
    "suivi_id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "theme" "AccompagnementTheme" NOT NULL,
    "groupe" TEXT NOT NULL,
    "mesure" TEXT NOT NULL,
    "statut" "AccompagnementStatut" NOT NULL DEFAULT 'ENGAGEE',
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuiviPersonneAccompagnement_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "SuiviJournalEntry" ADD CONSTRAINT "SuiviJournalEntry_suivi_id_fkey" FOREIGN KEY ("suivi_id") REFERENCES "SuiviMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviPersonneAccompagnement" ADD CONSTRAINT "SuiviPersonneAccompagnement_suivi_id_person_id_fkey" FOREIGN KEY ("suivi_id", "person_id") REFERENCES "SuiviMaraudePersonne"("suivi_id", "person_id") ON DELETE CASCADE ON UPDATE CASCADE;
