-- Retrait de l'enum figé ActionType sur SocialAction (référentiel non conservé).
ALTER TABLE "SocialAction" DROP COLUMN "action_type";

DROP TYPE "ActionType";
