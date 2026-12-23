CREATE TABLE "CourtImage" (
  "id" TEXT NOT NULL, "courtId" TEXT NOT NULL, "url" TEXT NOT NULL, "fileId" TEXT NOT NULL,
  "alt" TEXT NOT NULL DEFAULT '', "position" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CourtImage_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "CourtSlot" (
  "id" TEXT NOT NULL, "courtId" TEXT NOT NULL, "startsAt" TIMESTAMP(3) NOT NULL, "endsAt" TIMESTAMP(3) NOT NULL,
  "priceMinor" INTEGER NOT NULL, "isActive" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "CourtSlot_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CourtImage_courtId_position_idx" ON "CourtImage"("courtId", "position");
CREATE INDEX "CourtSlot_courtId_startsAt_idx" ON "CourtSlot"("courtId", "startsAt");
ALTER TABLE "CourtImage" ADD CONSTRAINT "CourtImage_courtId_fkey" FOREIGN KEY ("courtId") REFERENCES "Court"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CourtSlot" ADD CONSTRAINT "CourtSlot_courtId_fkey" FOREIGN KEY ("courtId") REFERENCES "Court"("id") ON DELETE CASCADE ON UPDATE CASCADE;
