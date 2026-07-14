-- Branche Rencontre.services_provided et CenterVisit.items_delivered (labels libres)
-- sur le référentiel Prestation via des relations m2m. Supprime les champs morts.

-- 1. Jonctions implicites
CREATE TABLE "_PrestationRencontre" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_PrestationRencontre_AB_pkey" PRIMARY KEY ("A","B")
);
CREATE TABLE "_PrestationCenterVisit" (
    "A" INTEGER NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_PrestationCenterVisit_AB_pkey" PRIMARY KEY ("A","B")
);
CREATE INDEX "_PrestationRencontre_B_index" ON "_PrestationRencontre"("B");
CREATE INDEX "_PrestationCenterVisit_B_index" ON "_PrestationCenterVisit"("B");
ALTER TABLE "_PrestationRencontre" ADD CONSTRAINT "_PrestationRencontre_A_fkey" FOREIGN KEY ("A") REFERENCES "Prestation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_PrestationRencontre" ADD CONSTRAINT "_PrestationRencontre_B_fkey" FOREIGN KEY ("B") REFERENCES "Rencontre"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_PrestationCenterVisit" ADD CONSTRAINT "_PrestationCenterVisit_A_fkey" FOREIGN KEY ("A") REFERENCES "CenterVisit"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_PrestationCenterVisit" ADD CONSTRAINT "_PrestationCenterVisit_B_fkey" FOREIGN KEY ("B") REFERENCES "Prestation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- 2. Backfill par label + contexte (labels stale non mappables → abandonnés)
--    _PrestationRencontre : A=Prestation.id, B=Rencontre.id
INSERT INTO "_PrestationRencontre"("A","B")
SELECT DISTINCT p.id, r.id
FROM "Rencontre" r
CROSS JOIN LATERAL unnest(r.services_provided) AS lbl
JOIN "Prestation" p ON p.label = lbl AND 'MARAUDE' = ANY(p.contexts);

--    _PrestationCenterVisit : A=CenterVisit.id, B=Prestation.id
INSERT INTO "_PrestationCenterVisit"("A","B")
SELECT DISTINCT v.id, p.id
FROM "CenterVisit" v
CROSS JOIN LATERAL unnest(v.items_delivered) AS lbl
JOIN "Prestation" p ON p.label = lbl AND 'CENTRE' = ANY(p.contexts);

-- 3. Suppression des champs morts
ALTER TABLE "Rencontre"
  DROP COLUMN "needs_identified",
  DROP COLUMN "services_provided",
  DROP COLUMN "referrals";

ALTER TABLE "CenterVisit"
  DROP COLUMN "request_object",
  DROP COLUMN "action_taken",
  DROP COLUMN "items_delivered";
