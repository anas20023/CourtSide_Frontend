-- Add the application's default player role while preserving existing accounts.
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'player';
ALTER TABLE "user" ALTER COLUMN "role" SET DEFAULT 'player';
