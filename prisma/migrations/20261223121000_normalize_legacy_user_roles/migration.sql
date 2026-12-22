-- Keep the legacy enum value for compatibility, but move existing accounts to player.
UPDATE "user"
SET "role" = 'player'
WHERE "role" = 'user';

ALTER TABLE "user" ALTER COLUMN "role" SET DEFAULT 'player';
