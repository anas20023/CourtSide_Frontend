BEGIN;
LOCK TABLE "CourtSlot", "Booking" IN ACCESS EXCLUSIVE MODE;
ALTER TABLE "Booking" ADD COLUMN "bookingDate" DATE;
UPDATE "Booking" b SET "bookingDate" = (s."startsAt" + interval '6 hours')::date
FROM "CourtSlot" s WHERE b."courtSlotId" = s.id;
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_court_date" CHECK (("courtSlotId" IS NULL) = ("bookingDate" IS NULL));
DROP INDEX "one_active_booking_per_court_slot";
CREATE UNIQUE INDEX "one_active_booking_per_court_slot" ON "Booking"("courtSlotId", "bookingDate")
WHERE "courtSlotId" IS NOT NULL AND "status" NOT IN ('CANCELLED','EXPIRED');
-- Previous timestamps were stored in UTC. Daily schedules use Dhaka wall time.
ALTER TABLE "CourtSlot"
 ALTER COLUMN "startsAt" TYPE VARCHAR(5) USING to_char("startsAt" + interval '6 hours','HH24:MI'),
 ALTER COLUMN "endsAt" TYPE VARCHAR(5) USING to_char("endsAt" + interval '6 hours','HH24:MI');
ALTER TABLE "CourtSlot" ADD CONSTRAINT "CourtSlot_time_range" CHECK ("startsAt" < "endsAt");
COMMIT;
