-- Attribution utilisateur réelle : retire les placeholders (agent '?', staff_member 'LM')
-- et relie CenterVisit à Utilisateur. Anciennes lignes → utilisateur_id null (pas de
-- rétro-attribution fiable depuis les placeholders).

ALTER TABLE "SuiviJournalEntry" DROP COLUMN "agent";

ALTER TABLE "CenterVisit" DROP COLUMN "staff_member",
ADD COLUMN "utilisateur_id" TEXT;

CREATE INDEX "CenterVisit_utilisateur_id_idx" ON "CenterVisit"("utilisateur_id");
ALTER TABLE "CenterVisit" ADD CONSTRAINT "CenterVisit_utilisateur_id_fkey"
  FOREIGN KEY ("utilisateur_id") REFERENCES "Utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;
