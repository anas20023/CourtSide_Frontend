CREATE TABLE "ProviderInterest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "descriptionMarkdown" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProviderInterest_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProviderInterest_userId_key" ON "ProviderInterest"("userId");
CREATE INDEX "ProviderInterest_createdAt_idx" ON "ProviderInterest"("createdAt");

ALTER TABLE "ProviderInterest" ADD CONSTRAINT "ProviderInterest_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
