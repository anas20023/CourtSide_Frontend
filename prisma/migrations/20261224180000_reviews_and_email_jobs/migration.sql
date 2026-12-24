BEGIN;
CREATE TYPE "ReviewStatus" AS ENUM ('PENDING', 'PUBLISHED', 'HIDDEN');

CREATE TABLE "Review" (
    "bookingId" TEXT PRIMARY KEY REFERENCES "Booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "rating" INTEGER NOT NULL CHECK ("rating" BETWEEN 1 AND 5),
    "comment" VARCHAR(500) NOT NULL CHECK (length(trim("comment")) > 0),
    "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "Review_status_createdAt_idx" ON "Review"("status", "createdAt");

CREATE TABLE "EmailJob" (
    "id" TEXT PRIMARY KEY,
    "to" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "link" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextRun" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "EmailJob_nextRun_idx" ON "EmailJob"("nextRun");
COMMIT;
