ALTER TABLE "Booking"
  ALTER COLUMN "slotId" DROP NOT NULL,
  ADD CONSTRAINT "Booking_one_slot" CHECK (num_nonnulls("slotId", "courtSlotId") = 1);
