ALTER TABLE "Booking" ADD COLUMN "courtSlotId" TEXT;

CREATE INDEX "Booking_courtSlotId_idx" ON "Booking"("courtSlotId");

CREATE UNIQUE INDEX "one_active_booking_per_court_slot"
ON "Booking"("courtSlotId")
WHERE "courtSlotId" IS NOT NULL AND "status" NOT IN ('CANCELLED', 'EXPIRED');

ALTER TABLE "Booking" ADD CONSTRAINT "Booking_courtSlotId_fkey"
FOREIGN KEY ("courtSlotId") REFERENCES "CourtSlot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
