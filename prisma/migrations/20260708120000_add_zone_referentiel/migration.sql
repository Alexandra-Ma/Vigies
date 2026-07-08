-- CreateTable
-- Empty referentiel table, no relation wired yet — populated via prisma/seed.ts,
-- same pattern as Logement / RessourceFinanciere (not seeded inline in the migration
-- since nothing depends on this data existing before the app can boot).
CREATE TABLE "Zone" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Zone_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Zone_label_idx" ON "Zone"("label");
