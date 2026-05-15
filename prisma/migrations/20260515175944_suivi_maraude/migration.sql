-- CreateEnum
CREATE TYPE "Sexe" AS ENUM ('H', 'F');

-- CreateEnum
CREATE TYPE "TrancheAge" AS ENUM ('AGE_0_6', 'AGE_7_15', 'AGE_16_24', 'AGE_25_36', 'AGE_37_45', 'AGE_46_59', 'AGE_60_PLUS');

-- CreateEnum
CREATE TYPE "Origine" AS ENUM ('NATIONALITE_FRANCAISE', 'UE', 'HORS_UE', 'ORIGINE_DEPARTEMENT', 'AUTRE_DEPARTEMENT');

-- CreateEnum
CREATE TYPE "MesureType" AS ENUM ('JEUNES_MARAUDE_MIXTE', 'FAMILLE_MARAUDE_MIXTE', 'EMR');

-- CreateEnum
CREATE TYPE "SituationFamiliale" AS ENUM ('PERSONNE_SEULE', 'FAMILLE_MONOPARENTALE', 'COUPLE_SANS_ENFANT', 'COUPLE_AVEC_ENFANT');

-- CreateEnum
CREATE TYPE "MesureEnfant" AS ENUM ('PLACEMENT_EN_COURS', 'EDUCATIVE_EN_COURS', 'PLACEMENT_A_PREVOIR', 'EDUCATIVE_A_PREVOIR');

-- CreateEnum
CREATE TYPE "HabitatInitial" AS ENUM ('LOGEMENT_PUBLIC', 'LOGEMENT_ADOMA', 'LOGEMENT_PRIVE', 'HEBERGEMENT_TIERS', 'URGENCE', 'CHRS', 'CARAVANE', 'SQUAT', 'TENTE', 'BIDONVILLE', 'RUE');

-- CreateEnum
CREATE TYPE "ZoneStationnement" AS ENUM ('PERPIGNAN', 'PIA', 'RIVESALTES', 'BOMPAS', 'CABESTANY', 'ARGELES_SUR_MER', 'CANET', 'SAINTE_MARIE', 'CORNEILLA_DEL_VERCOL', 'ELNE', 'ILLE_SUR_TET', 'LE_SOLER', 'SALSES_LE_CHATEAU', 'SAINT_LAURENT_SALANQUE', 'HORS_DEPARTEMENT');

-- CreateEnum
CREATE TYPE "RessourceType" AS ENUM ('SANS_RESSOURCES', 'RSA_SOCLE', 'RSA_ACTIVITE', 'RSA_MAJORE', 'AAH', 'POLE_EMPLOI', 'GARANTIE_JEUNE', 'FORMATION_TRAVAIL', 'RETRAITE');

-- CreateEnum
CREATE TYPE "AccesDroits" AS ENUM ('CPAM', 'RSI', 'MSA', 'CMUB', 'ACS', 'AME');

-- CreateEnum
CREATE TYPE "AccesSoins" AS ENUM ('VACCINATION', 'ADDICTION', 'SECOURS_EXCEPTIONNELS', 'BIEN_ETRE');

-- CreateEnum
CREATE TYPE "PreventionSante" AS ENUM ('CLAT', 'MDPH', 'SESSAD', 'PA_PH', 'PMI', 'HYGIENE_SALUBRITE_SECURITE', 'ARS', 'GESTION_PHARMACIE');

-- CreateEnum
CREATE TYPE "AsllProjet" AS ENUM ('MEDIATION', 'HABITAT_ADAPTE_PDALPD', 'BAILLEURS_PUBLICS', 'BAILLEURS_PRIVES', 'RESIDENCE_PREFECTORALE', 'DALO', 'DAHO', 'SIAO', 'PSA');

-- CreateEnum
CREATE TYPE "AsllAcces" AS ENUM ('MEDIATION', 'CLAFI', 'CHANTIER_ECOLE', 'AIDE_SOCIALE', 'PIE', 'ASSURANCE', 'ADL_BAIL', 'ERDF_EAU');

-- CreateEnum
CREATE TYPE "AsllMaintien" AS ENUM ('MEDIATION', 'APUREMENT_LOYER', 'APUREMENT_ENERGIES', 'APPROPRIATION_LOGEMENT', 'APPROPRIATION_QUARTIER');

-- CreateEnum
CREATE TYPE "MediationTiers" AS ENUM ('CA', 'CG', 'CPAM_RSI_RSA', 'MDPH', 'CAISSE_RETRAITE', 'POLE_EMPLOI', 'BANQUE', 'ASSURANCE', 'CENTRE_IMPOTS', 'AIDE_JURIDICTIONNELLE', 'NATURALISATION', 'PREFECTURE', 'AUTORITE_GESTIONNAIRE', 'COMMUNE');

-- CreateEnum
CREATE TYPE "MediationFinalite" AS ENUM ('REGULARISATION_DROITS', 'ACCES_DROITS', 'RAPPELS_DEVOIRS');

-- CreateEnum
CREATE TYPE "MesureBudget" AS ENUM ('NORMALISATION_BANCAIRE', 'EPARGNE', 'SUCCESSION', 'APPROPRIATION_DOCUMENTS_ADMINISTRATIFS', 'AIDE_CREDIT', 'RECOURS_OMP_PV', 'RESORPTION_DETTES', 'AIDES_FINANCIERES');

-- CreateEnum
CREATE TYPE "InsertionOrientation" AS ENUM ('CG_CER', 'MLJ', 'POLE_EMPLOI', 'CHAMBRE_COMMERCE_AGRI', 'MDE');

-- CreateEnum
CREATE TYPE "InsertionAide" AS ENUM ('AIDE_CV_LETTRE_MOTIVATION', 'AIDES_DECLARATIONS');

-- CreateEnum
CREATE TYPE "LogementFinal" AS ENUM ('LOGEMENT_PRIVE', 'LOGEMENT_PUBLIC', 'IML', 'MAISON_RETRAITE', 'ACT', 'HEBERGEMENT_TIERS', 'MAISON_RELAIS', 'LHSS', 'RUE', 'CHRS', 'CARAVANE', 'SQUAT', 'BIDONVILLE');

-- CreateEnum
CREATE TYPE "ActionType" AS ENUM ('AIDE_CV', 'MEDIATION_BAILLEUR', 'APPEL_115', 'ORIENTATION_SIAO', 'DEMANDE_DALO', 'AIDE_ADMINISTRATIVE', 'MEDIATION_MEDICALE', 'MISE_EN_RELATION', 'SUIVI_TELEPHONIQUE', 'VISITE', 'AUTRE');

-- CreateTable
CREATE TABLE "Person" (
    "id" TEXT NOT NULL,
    "first_name" TEXT,
    "last_name" TEXT,
    "alias" TEXT,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Person_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuiviMaraude" (
    "id" TEXT NOT NULL,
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
    "tranche_age" "TrancheAge",
    "origine" "Origine",
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuiviMaraudePersonne_pkey" PRIMARY KEY ("suivi_id","person_id")
);

-- CreateTable
CREATE TABLE "SuiviMaraudeSituationInitiale" (
    "id" TEXT NOT NULL,
    "suivi_id" TEXT NOT NULL,
    "mesures" "MesureType"[],
    "situation_familiale" "SituationFamiliale",
    "mesures_enfants" "MesureEnfant"[],
    "types_habitat" "HabitatInitial"[],
    "zones_stationnement" "ZoneStationnement"[],
    "ressources" "RessourceType"[],
    "notes" TEXT,

    CONSTRAINT "SuiviMaraudeSituationInitiale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuiviMaraudeSituationFinale" (
    "id" TEXT NOT NULL,
    "suivi_id" TEXT NOT NULL,
    "ressources" "RessourceType"[],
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

    CONSTRAINT "SuiviMaraudeSituationFinale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Maraude" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "start_time" TIMESTAMP(3),
    "end_time" TIMESTAMP(3),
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
    "person_id" TEXT NOT NULL,
    "visit_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "request_object" TEXT NOT NULL,
    "action_taken" TEXT,
    "items_delivered" TEXT[],
    "staff_member" TEXT NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CenterVisit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaraudePresence" (
    "id" TEXT NOT NULL,
    "maraude_id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "location_specific" TEXT,
    "needs_identified" TEXT[],
    "services_provided" TEXT[],
    "referrals" TEXT,
    "observations" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaraudePresence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SocialAction" (
    "id" TEXT NOT NULL,
    "person_id" TEXT NOT NULL,
    "action_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "action_type" "ActionType" NOT NULL,
    "description" TEXT NOT NULL,
    "outcome" TEXT,
    "next_step" TEXT,
    "maraude_presence_id" TEXT,
    "center_visit_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SocialAction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuiviMaraudeSituationInitiale_suivi_id_key" ON "SuiviMaraudeSituationInitiale"("suivi_id");

-- CreateIndex
CREATE UNIQUE INDEX "SuiviMaraudeSituationFinale_suivi_id_key" ON "SuiviMaraudeSituationFinale"("suivi_id");

-- CreateIndex
CREATE UNIQUE INDEX "MaraudePresence_maraude_id_person_id_key" ON "MaraudePresence"("maraude_id", "person_id");

-- AddForeignKey
ALTER TABLE "SuiviMaraudePersonne" ADD CONSTRAINT "SuiviMaraudePersonne_suivi_id_fkey" FOREIGN KEY ("suivi_id") REFERENCES "SuiviMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviMaraudePersonne" ADD CONSTRAINT "SuiviMaraudePersonne_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviMaraudeSituationInitiale" ADD CONSTRAINT "SuiviMaraudeSituationInitiale_suivi_id_fkey" FOREIGN KEY ("suivi_id") REFERENCES "SuiviMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuiviMaraudeSituationFinale" ADD CONSTRAINT "SuiviMaraudeSituationFinale_suivi_id_fkey" FOREIGN KEY ("suivi_id") REFERENCES "SuiviMaraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CenterVisit" ADD CONSTRAINT "CenterVisit_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaraudePresence" ADD CONSTRAINT "MaraudePresence_maraude_id_fkey" FOREIGN KEY ("maraude_id") REFERENCES "Maraude"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaraudePresence" ADD CONSTRAINT "MaraudePresence_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SocialAction" ADD CONSTRAINT "SocialAction_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SocialAction" ADD CONSTRAINT "SocialAction_maraude_presence_id_fkey" FOREIGN KEY ("maraude_presence_id") REFERENCES "MaraudePresence"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SocialAction" ADD CONSTRAINT "SocialAction_center_visit_id_fkey" FOREIGN KEY ("center_visit_id") REFERENCES "CenterVisit"("id") ON DELETE SET NULL ON UPDATE CASCADE;
