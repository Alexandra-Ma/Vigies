-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Sexe" AS ENUM ('H', 'F');

-- CreateEnum
CREATE TYPE "Origine" AS ENUM ('NATIONALITE_FRANCAISE', 'UE', 'HORS_UE', 'ORIGINE_DEPARTEMENT', 'AUTRE_DEPARTEMENT');

-- CreateEnum
CREATE TYPE "SituationMoment" AS ENUM ('INITIALE', 'FINALE');

-- CreateEnum
CREATE TYPE "JournalKind" AS ENUM ('CREATION', 'MESURE', 'STATUS', 'NOTE', 'RENCONTRE');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('CREATE', 'UPDATE', 'DELETE');

-- CreateEnum
CREATE TYPE "UtilisateurStatut" AS ENUM ('PENDING', 'ACTIVE', 'DISABLED');

-- CreateEnum
CREATE TYPE "InvitationKind" AS ENUM ('INVITE', 'PASSWORD_RESET');

-- CreateEnum
CREATE TYPE "PrestationContexte" AS ENUM ('MARAUDE', 'CENTRE');

-- CreateTable
CREATE TABLE "Utilisateur" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT,
    "role_id" TEXT NOT NULL,
    "statut" "UtilisateurStatut" NOT NULL DEFAULT 'PENDING',
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Permission" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "category" TEXT NOT NULL,

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RolePermission" (
    "role_id" TEXT NOT NULL,
    "permission_id" TEXT NOT NULL,

    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("role_id","permission_id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "utilisateur_id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "user_agent" TEXT,
    "ip_address" TEXT,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invitation" (
    "id" TEXT NOT NULL,
    "utilisateur_id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "kind" "InvitationKind" NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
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
CREATE TABLE "Zone" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Zone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TypeMaraude" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TypeMaraude_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MesureTheme" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "color" TEXT,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "MesureTheme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MesureCategorie" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "theme_id" TEXT NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "situation_finale" BOOLEAN NOT NULL DEFAULT false,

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
    "color" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "is_terminal" BOOLEAN NOT NULL DEFAULT false,
    "is_published" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "MesureStatut_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrestationCategorie" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PrestationCategorie_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Prestation" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "contexts" "PrestationContexte"[],
    "categorie_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Prestation_pkey" PRIMARY KEY ("id")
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
CREATE TABLE "Person" (
    "id" TEXT NOT NULL,
    "first_name" TEXT,
    "last_name" TEXT,
    "alias" TEXT,
    "description" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "sexe" "Sexe",
    "tranche_age_id" TEXT,
    "origine" "Origine",
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Person_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuiviMaraude" (
    "id" TEXT NOT NULL,
    "maraude_id" TEXT,
    "rencontre_id" TEXT,
    "date_debut" TIMESTAMP(3) NOT NULL,
    "date_sortie" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuiviMaraude_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuiviMaraudePersonne" (
    "suivi_id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "sexe" "Sexe",
    "tranche_age_id" TEXT,
    "origine" "Origine",
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuiviMaraudePersonne_pkey" PRIMARY KEY ("suivi_id","person_id")
);

-- CreateTable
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

-- CreateTable
CREATE TABLE "SuiviJournalEntry" (
    "id" TEXT NOT NULL,
    "suivi_id" TEXT NOT NULL,
    "kind" "JournalKind" NOT NULL,
    "text" TEXT NOT NULL,
    "icon" TEXT,
    "theme_color" TEXT,
    "person_label" TEXT,
    "utilisateur_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuiviJournalEntry_pkey" PRIMARY KEY ("id")
);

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
CREATE TABLE "SuiviPersonneAccompagnement" (
    "id" TEXT NOT NULL,
    "suivi_id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "note" TEXT,
    "mesure_id" TEXT,
    "statut_entite_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuiviPersonneAccompagnement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Maraude" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "start_time" TIMESTAMP(3),
    "end_time" TIMESTAMP(3),
    "zone_id" TEXT,
    "team_members" TEXT[],
    "vehicle_id" TEXT,
    "planned_route" TEXT,
    "general_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Maraude_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CenterVisit" (
    "id" SERIAL NOT NULL,
    "visit_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "utilisateur_id" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CenterVisit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CenterVisitPerson" (
    "center_visit_id" INTEGER NOT NULL,
    "person_id" TEXT NOT NULL,

    CONSTRAINT "CenterVisitPerson_pkey" PRIMARY KEY ("center_visit_id","person_id")
);

-- CreateTable
CREATE TABLE "Rencontre" (
    "id" TEXT NOT NULL,
    "maraude_id" TEXT NOT NULL,
    "zone_id" TEXT,
    "observations" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Rencontre_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RencontrePersonne" (
    "rencontre_id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,

    CONSTRAINT "RencontrePersonne_pkey" PRIMARY KEY ("rencontre_id","person_id")
);

-- CreateTable
CREATE TABLE "SocialAction" (
    "id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "action_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT NOT NULL,
    "outcome" TEXT,
    "next_step" TEXT,
    "rencontre_id" TEXT,
    "center_visit_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SocialAction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_LogementSituation" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_LogementSituation_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_RessourceFinanciereSituation" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_RessourceFinanciereSituation_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_MesureSituation" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_MesureSituation_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_PrestationRencontre" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_PrestationRencontre_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_PrestationSuiviRencontreEvent" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_PrestationSuiviRencontreEvent_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_SuiviMaraudeTypeMaraude" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_SuiviMaraudeTypeMaraude_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_ZoneSituation" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ZoneSituation_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_PrestationCenterVisit" (
    "A" INTEGER NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_PrestationCenterVisit_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_email_key" ON "Utilisateur"("email");

-- CreateIndex
CREATE INDEX "Utilisateur_role_id_idx" ON "Utilisateur"("role_id");

-- CreateIndex
CREATE UNIQUE INDEX "Role_key_key" ON "Role"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Permission_key_key" ON "Permission"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Session_token_hash_key" ON "Session"("token_hash");

-- CreateIndex
CREATE INDEX "Session_utilisateur_id_idx" ON "Session"("utilisateur_id");

-- CreateIndex
CREATE INDEX "Session_expires_at_idx" ON "Session"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_token_hash_key" ON "Invitation"("token_hash");

-- CreateIndex
CREATE INDEX "Invitation_utilisateur_id_idx" ON "Invitation"("utilisateur_id");

-- CreateIndex
CREATE INDEX "Logement_label_idx" ON "Logement"("label");

-- CreateIndex
CREATE INDEX "RessourceFinanciere_label_idx" ON "RessourceFinanciere"("label");

-- CreateIndex
CREATE INDEX "TrancheAge_label_idx" ON "TrancheAge"("label");

-- CreateIndex
CREATE INDEX "SituationFamiliale_label_idx" ON "SituationFamiliale"("label");

-- CreateIndex
CREATE INDEX "Zone_label_idx" ON "Zone"("label");

-- CreateIndex
CREATE INDEX "TypeMaraude_label_idx" ON "TypeMaraude"("label");

-- CreateIndex
CREATE UNIQUE INDEX "MesureTheme_label_key" ON "MesureTheme"("label");

-- CreateIndex
CREATE UNIQUE INDEX "MesureStatut_label_key" ON "MesureStatut"("label");

-- CreateIndex
CREATE UNIQUE INDEX "PrestationCategorie_label_key" ON "PrestationCategorie"("label");

-- CreateIndex
CREATE INDEX "Prestation_categorie_id_idx" ON "Prestation"("categorie_id");

-- CreateIndex
CREATE INDEX "AuditLog_entity_type_entity_id_idx" ON "AuditLog"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "AuditLog_utilisateur_id_idx" ON "AuditLog"("utilisateur_id");

-- CreateIndex
CREATE INDEX "SuiviPersonneSituation_suivi_id_person_id_idx" ON "SuiviPersonneSituation"("suivi_id", "person_id");

-- CreateIndex
CREATE INDEX "SuiviPersonneSituation_person_id_captured_at_idx" ON "SuiviPersonneSituation"("person_id", "captured_at");

-- CreateIndex
CREATE UNIQUE INDEX "SuiviPersonneSituation_suivi_id_person_id_moment_key" ON "SuiviPersonneSituation"("suivi_id", "person_id", "moment");

-- CreateIndex
CREATE INDEX "SuiviRencontreEvent_suivi_id_idx" ON "SuiviRencontreEvent"("suivi_id");

-- CreateIndex
CREATE INDEX "SuiviRencontreEvent_maraude_id_idx" ON "SuiviRencontreEvent"("maraude_id");

-- CreateIndex
CREATE INDEX "SuiviRencontreEvent_rencontre_id_idx" ON "SuiviRencontreEvent"("rencontre_id");

-- CreateIndex
CREATE UNIQUE INDEX "SuiviRencontreEvent_suivi_id_rencontre_id_key" ON "SuiviRencontreEvent"("suivi_id", "rencontre_id");

-- CreateIndex
CREATE INDEX "CenterVisit_utilisateur_id_idx" ON "CenterVisit"("utilisateur_id");

-- CreateIndex
CREATE INDEX "_LogementSituation_B_index" ON "_LogementSituation"("B");

-- CreateIndex
CREATE INDEX "_RessourceFinanciereSituation_B_index" ON "_RessourceFinanciereSituation"("B");

-- CreateIndex
CREATE INDEX "_MesureSituation_B_index" ON "_MesureSituation"("B");

-- CreateIndex
CREATE INDEX "_PrestationRencontre_B_index" ON "_PrestationRencontre"("B");

-- CreateIndex
CREATE INDEX "_PrestationSuiviRencontreEvent_B_index" ON "_PrestationSuiviRencontreEvent"("B");

-- CreateIndex
CREATE INDEX "_SuiviMaraudeTypeMaraude_B_index" ON "_SuiviMaraudeTypeMaraude"("B");

-- CreateIndex
CREATE INDEX "_ZoneSituation_B_index" ON "_ZoneSituation"("B");

-- CreateIndex
CREATE INDEX "_PrestationCenterVisit_B_index" ON "_PrestationCenterVisit"("B");

-- AddForeignKey
ALTER TABLE "Utilisateur" ADD CONSTRAINT "Utilisateur_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "Role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "Permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "Utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "Utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MesureCategorie" ADD CONSTRAINT "MesureCategorie_theme_id_fkey" FOREIGN KEY ("theme_id") REFERENCES "MesureTheme"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mesure" ADD CONSTRAINT "Mesure_categorie_id_fkey" FOREIGN KEY ("categorie_id") REFERENCES "MesureCategorie"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Prestation" ADD CONSTRAINT "Prestation_categorie_id_fkey" FOREIGN KEY ("categorie_id") REFERENCES "PrestationCategorie"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "Utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Person" ADD CONSTRAINT "Person_tranche_age_id_fkey" FOREIGN KEY ("tranche_age_id") REFERENCES "TrancheAge"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviMaraude" ADD CONSTRAINT "SuiviMaraude_maraude_id_fkey" FOREIGN KEY ("maraude_id") REFERENCES "Maraude"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviMaraude" ADD CONSTRAINT "SuiviMaraude_rencontre_id_fkey" FOREIGN KEY ("rencontre_id") REFERENCES "Rencontre"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviMaraudePersonne" ADD CONSTRAINT "SuiviMaraudePersonne_suivi_id_fkey" FOREIGN KEY ("suivi_id") REFERENCES "SuiviMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviMaraudePersonne" ADD CONSTRAINT "SuiviMaraudePersonne_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviMaraudePersonne" ADD CONSTRAINT "SuiviMaraudePersonne_tranche_age_id_fkey" FOREIGN KEY ("tranche_age_id") REFERENCES "TrancheAge"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviPersonneSituation" ADD CONSTRAINT "SuiviPersonneSituation_suivi_id_person_id_fkey" FOREIGN KEY ("suivi_id", "person_id") REFERENCES "SuiviMaraudePersonne"("suivi_id", "person_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviPersonneSituation" ADD CONSTRAINT "SuiviPersonneSituation_situation_familiale_id_fkey" FOREIGN KEY ("situation_familiale_id") REFERENCES "SituationFamiliale"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviJournalEntry" ADD CONSTRAINT "SuiviJournalEntry_suivi_id_fkey" FOREIGN KEY ("suivi_id") REFERENCES "SuiviMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviJournalEntry" ADD CONSTRAINT "SuiviJournalEntry_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "Utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviRencontreEvent" ADD CONSTRAINT "SuiviRencontreEvent_suivi_id_fkey" FOREIGN KEY ("suivi_id") REFERENCES "SuiviMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviRencontreEvent" ADD CONSTRAINT "SuiviRencontreEvent_maraude_id_fkey" FOREIGN KEY ("maraude_id") REFERENCES "Maraude"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviRencontreEvent" ADD CONSTRAINT "SuiviRencontreEvent_rencontre_id_fkey" FOREIGN KEY ("rencontre_id") REFERENCES "Rencontre"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviRencontreEvent" ADD CONSTRAINT "SuiviRencontreEvent_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "Utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviPersonneAccompagnement" ADD CONSTRAINT "SuiviPersonneAccompagnement_suivi_id_person_id_fkey" FOREIGN KEY ("suivi_id", "person_id") REFERENCES "SuiviMaraudePersonne"("suivi_id", "person_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviPersonneAccompagnement" ADD CONSTRAINT "SuiviPersonneAccompagnement_mesure_id_fkey" FOREIGN KEY ("mesure_id") REFERENCES "Mesure"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviPersonneAccompagnement" ADD CONSTRAINT "SuiviPersonneAccompagnement_statut_entite_id_fkey" FOREIGN KEY ("statut_entite_id") REFERENCES "MesureStatut"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Maraude" ADD CONSTRAINT "Maraude_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "Zone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CenterVisit" ADD CONSTRAINT "CenterVisit_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "Utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CenterVisitPerson" ADD CONSTRAINT "CenterVisitPerson_center_visit_id_fkey" FOREIGN KEY ("center_visit_id") REFERENCES "CenterVisit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CenterVisitPerson" ADD CONSTRAINT "CenterVisitPerson_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rencontre" ADD CONSTRAINT "Rencontre_maraude_id_fkey" FOREIGN KEY ("maraude_id") REFERENCES "Maraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rencontre" ADD CONSTRAINT "Rencontre_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "Zone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RencontrePersonne" ADD CONSTRAINT "RencontrePersonne_rencontre_id_fkey" FOREIGN KEY ("rencontre_id") REFERENCES "Rencontre"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RencontrePersonne" ADD CONSTRAINT "RencontrePersonne_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SocialAction" ADD CONSTRAINT "SocialAction_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SocialAction" ADD CONSTRAINT "SocialAction_rencontre_id_fkey" FOREIGN KEY ("rencontre_id") REFERENCES "Rencontre"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SocialAction" ADD CONSTRAINT "SocialAction_center_visit_id_fkey" FOREIGN KEY ("center_visit_id") REFERENCES "CenterVisit"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LogementSituation" ADD CONSTRAINT "_LogementSituation_A_fkey" FOREIGN KEY ("A") REFERENCES "Logement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LogementSituation" ADD CONSTRAINT "_LogementSituation_B_fkey" FOREIGN KEY ("B") REFERENCES "SuiviPersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RessourceFinanciereSituation" ADD CONSTRAINT "_RessourceFinanciereSituation_A_fkey" FOREIGN KEY ("A") REFERENCES "RessourceFinanciere"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RessourceFinanciereSituation" ADD CONSTRAINT "_RessourceFinanciereSituation_B_fkey" FOREIGN KEY ("B") REFERENCES "SuiviPersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MesureSituation" ADD CONSTRAINT "_MesureSituation_A_fkey" FOREIGN KEY ("A") REFERENCES "Mesure"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MesureSituation" ADD CONSTRAINT "_MesureSituation_B_fkey" FOREIGN KEY ("B") REFERENCES "SuiviPersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PrestationRencontre" ADD CONSTRAINT "_PrestationRencontre_A_fkey" FOREIGN KEY ("A") REFERENCES "Prestation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PrestationRencontre" ADD CONSTRAINT "_PrestationRencontre_B_fkey" FOREIGN KEY ("B") REFERENCES "Rencontre"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PrestationSuiviRencontreEvent" ADD CONSTRAINT "_PrestationSuiviRencontreEvent_A_fkey" FOREIGN KEY ("A") REFERENCES "Prestation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PrestationSuiviRencontreEvent" ADD CONSTRAINT "_PrestationSuiviRencontreEvent_B_fkey" FOREIGN KEY ("B") REFERENCES "SuiviRencontreEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SuiviMaraudeTypeMaraude" ADD CONSTRAINT "_SuiviMaraudeTypeMaraude_A_fkey" FOREIGN KEY ("A") REFERENCES "SuiviMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_SuiviMaraudeTypeMaraude" ADD CONSTRAINT "_SuiviMaraudeTypeMaraude_B_fkey" FOREIGN KEY ("B") REFERENCES "TypeMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ZoneSituation" ADD CONSTRAINT "_ZoneSituation_A_fkey" FOREIGN KEY ("A") REFERENCES "SuiviPersonneSituation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ZoneSituation" ADD CONSTRAINT "_ZoneSituation_B_fkey" FOREIGN KEY ("B") REFERENCES "Zone"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PrestationCenterVisit" ADD CONSTRAINT "_PrestationCenterVisit_A_fkey" FOREIGN KEY ("A") REFERENCES "CenterVisit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PrestationCenterVisit" ADD CONSTRAINT "_PrestationCenterVisit_B_fkey" FOREIGN KEY ("B") REFERENCES "Prestation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

