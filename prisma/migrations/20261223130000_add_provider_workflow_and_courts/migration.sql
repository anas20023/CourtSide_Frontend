CREATE TYPE "ProviderApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
ALTER TABLE "ProviderInterest" ADD COLUMN "status" "ProviderApplicationStatus" NOT NULL DEFAULT 'PENDING', ADD COLUMN "reviewedAt" TIMESTAMP(3), ADD COLUMN "rejectionReason" TEXT;
CREATE TABLE "Court" (
  "id" TEXT NOT NULL, "providerId" TEXT NOT NULL, "name" TEXT NOT NULL, "area" TEXT NOT NULL, "address" TEXT NOT NULL,
  "description" TEXT NOT NULL DEFAULT '', "surface" TEXT NOT NULL DEFAULT '', "priceMinor" INTEGER NOT NULL,
  "currency" CHAR(3) NOT NULL DEFAULT 'BDT', "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Court_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ProviderInterest_status_createdAt_idx" ON "ProviderInterest"("status", "createdAt");
CREATE INDEX "Court_providerId_isActive_idx" ON "Court"("providerId", "isActive");
CREATE INDEX "Court_area_idx" ON "Court"("area");
ALTER TABLE "Court" ADD CONSTRAINT "Court_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
