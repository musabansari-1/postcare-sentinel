/*
  Warnings:

  - You are about to drop the column `callStatus` on the `Patient` table. All the data in the column will be lost.
  - You are about to drop the column `dischargeDate` on the `Patient` table. All the data in the column will be lost.
  - You are about to drop the column `riskCategory` on the `Patient` table. All the data in the column will be lost.
  - You are about to drop the column `riskScore` on the `Patient` table. All the data in the column will be lost.
  - You are about to drop the column `transcript` on the `Patient` table. All the data in the column will be lost.

*/
-- CreateTable
CREATE TABLE "CallRecord" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "patientId" INTEGER NOT NULL,
    "riskScore" INTEGER NOT NULL,
    "readmissionRiskProbability" INTEGER NOT NULL,
    "sentiment" TEXT,
    "trajectoryFlag" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CallRecord_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CallSchedule" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "patientId" INTEGER NOT NULL,
    "scheduledFor" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Scheduled',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CallSchedule_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Patient" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "primaryDiagnosis" TEXT,
    "age" INTEGER,
    "vulnerabilityIndex" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Patient" ("createdAt", "id", "name", "phone") SELECT "createdAt", "id", "name", "phone" FROM "Patient";
DROP TABLE "Patient";
ALTER TABLE "new_Patient" RENAME TO "Patient";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
