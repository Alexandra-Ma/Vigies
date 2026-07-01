-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('CREATE', 'UPDATE', 'DELETE');

-- AlterTable
ALTER TABLE "Person" ADD COLUMN     "email" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "sexe" "Sexe";

-- AlterTable
ALTER TABLE "SuiviJournalEntry" ADD COLUMN     "utilisateur_id" TEXT;

-- AlterTable
ALTER TABLE "SuiviPersonneAccompagnement" ADD COLUMN     "mesure_id" TEXT,
ADD COLUMN     "statut_entite_id" TEXT;

-- CreateTable
CREATE TABLE "Utilisateur" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT,
    "roles" TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Logement" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Logement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RessourceFinanciere" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "RessourceFinanciere_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MesureTheme" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "color" TEXT,
    "is_published" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "MesureTheme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MesureCategorie" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "theme_id" TEXT NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "MesureCategorie_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Mesure" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "categorie_id" TEXT NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Mesure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MesureStatut" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "MesureStatut_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT NOT NULL,
    "action" "AuditAction" NOT NULL,
    "changes" JSONB,
    "utilisateur_id" TEXT,
    "utilisateur_nom" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PersonneSituation" (
    "id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PersonneSituation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_LogementToPersonneSituation" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_LogementToPersonneSituation_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_PersonneSituationToRessourceFinanciere" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_PersonneSituationToRessourceFinanciere_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_email_key" ON "Utilisateur"("email");

-- CreateIndex
CREATE INDEX "Logement_label_idx" ON "Logement"("label");

-- CreateIndex
CREATE INDEX "RessourceFinanciere_label_idx" ON "RessourceFinanciere"("label");

-- CreateIndex
CREATE UNIQUE INDEX "MesureTheme_label_key" ON "MesureTheme"("label");

-- CreateIndex
CREATE UNIQUE INDEX "MesureStatut_label_key" ON "MesureStatut"("label");

-- CreateIndex
CREATE INDEX "AuditLog_entity_type_entity_id_idx" ON "AuditLog"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "AuditLog_utilisateur_id_idx" ON "AuditLog"("utilisateur_id");

-- CreateIndex
CREATE UNIQUE INDEX "PersonneSituation_person_id_key" ON "PersonneSituation"("person_id");

-- CreateIndex
CREATE INDEX "_LogementToPersonneSituation_B_index" ON "_LogementToPersonneSituation"("B");

-- CreateIndex
CREATE INDEX "_PersonneSituationToRessourceFinanciere_B_index" ON "_PersonneSituationToRessourceFinanciere"("B");

-- AddForeignKey
ALTER TABLE "MesureCategorie" ADD CONSTRAINT "MesureCategorie_theme_id_fkey" FOREIGN KEY ("theme_id") REFERENCES "MesureTheme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mesure" ADD CONSTRAINT "Mesure_categorie_id_fkey" FOREIGN KEY ("categorie_id") REFERENCES "MesureCategorie"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "Utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PersonneSituation" ADD CONSTRAINT "PersonneSituation_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "Person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviJournalEntry" ADD CONSTRAINT "SuiviJournalEntry_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "Utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviPersonneAccompagnement" ADD CONSTRAINT "SuiviPersonneAccompagnement_mesure_id_fkey" FOREIGN KEY ("mesure_id") REFERENCES "Mesure"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviPersonneAccompagnement" ADD CONSTRAINT "SuiviPersonneAccompagnement_statut_entite_id_fkey" FOREIGN KEY ("statut_entite_id") REFERENCES "MesureStatut"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LogementToPersonneSituation" ADD CONSTRAINT "_LogementToPersonneSituation_A_fkey" FOREIGN KEY ("A") REFERENCES "Logement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LogementToPersonneSituation" ADD CONSTRAINT "_LogementToPersonneSituation_B_fkey" FOREIGN KEY ("B") REFERENCES "PersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PersonneSituationToRessourceFinanciere" ADD CONSTRAINT "_PersonneSituationToRessourceFinanciere_A_fkey" FOREIGN KEY ("A") REFERENCES "PersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PersonneSituationToRessourceFinanciere" ADD CONSTRAINT "_PersonneSituationToRessourceFinanciere_B_fkey" FOREIGN KEY ("B") REFERENCES "RessourceFinanciere"("id") ON DELETE CASCADE ON UPDATE CASCADE;
