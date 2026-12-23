/*
  Warnings:

  - A unique constraint covering the columns `[slotId]` on the table `Booking` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[courtSlotId,bookingDate]` on the table `Booking` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "PaymentAttemptStatus" AS ENUM ('INITIALIZING', 'PENDING', 'PAID', 'FAILED', 'CANCELLED', 'REVIEW');

-- DropIndex
DROP INDEX "one_active_booking_per_court_slot";

-- DropIndex
DROP INDEX "one_active_booking_per_slot";

-- DropIndex
DROP INDEX "ProviderInterest_status_createdAt_idx";

-- AlterTable
ALTER TABLE "Payment" ALTER COLUMN "paidAt" SET DATA TYPE TIMESTAMP(3);

-- CreateTable
CREATE TABLE "PaymentAttempt" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "sessionKey" TEXT,
    "bankTranId" TEXT,
    "paymentUrl" TEXT,
    "status" "PaymentAttemptStatus" NOT NULL DEFAULT 'INITIALIZING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PaymentAttempt_sessionKey_key" ON "PaymentAttempt"("sessionKey");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentAttempt_bankTranId_key" ON "PaymentAttempt"("bankTranId");

-- CreateIndex
CREATE INDEX "PaymentAttempt_bookingId_idx" ON "PaymentAttempt"("bookingId");

-- CreateIndex
CREATE INDEX "PaymentAttempt_status_createdAt_idx" ON "PaymentAttempt"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "one_active_booking_per_slot" ON "Booking"("slotId") WHERE (status NOT IN ('CANCELLED', 'EXPIRED'));

-- CreateIndex
CREATE UNIQUE INDEX "one_active_booking_per_court_slot" ON "Booking"("courtSlotId", "bookingDate") WHERE ("courtSlotId" IS NOT NULL AND status NOT IN ('CANCELLED', 'EXPIRED'));

-- AddForeignKey
ALTER TABLE "PaymentAttempt" ADD CONSTRAINT "PaymentAttempt_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Payment"("bookingId") ON DELETE RESTRICT ON UPDATE CASCADE;
