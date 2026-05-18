-- Remove EDIT value from JournalKind enum
-- PostgreSQL doesn't support DROP VALUE, so we recreate the enum

CREATE TYPE "JournalKind_new" AS ENUM ('CREATION', 'MESURE', 'STATUS', 'NOTE');

ALTER TABLE "SuiviJournalEntry"
  ALTER COLUMN "kind" TYPE "JournalKind_new"
  USING "kind"::text::"JournalKind_new";

DROP TYPE "JournalKind";

ALTER TYPE "JournalKind_new" RENAME TO "JournalKind";
