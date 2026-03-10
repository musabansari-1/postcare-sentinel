-- AlterTable
ALTER TABLE "CallRecord" ADD COLUMN "confidenceScore" INTEGER;
ALTER TABLE "CallRecord" ADD COLUMN "recoveryTrendScore" INTEGER;
ALTER TABLE "CallRecord" ADD COLUMN "riskDrivers" TEXT;
ALTER TABLE "CallRecord" ADD COLUMN "summary" TEXT;
