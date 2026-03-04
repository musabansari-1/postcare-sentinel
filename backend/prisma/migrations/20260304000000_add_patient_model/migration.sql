-- CreateTable
CREATE TABLE "Patient" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "dischargeDate" DATETIME NOT NULL,
    "callStatus" TEXT NOT NULL DEFAULT 'Pending',
    "riskScore" INTEGER,
    "riskCategory" TEXT,
    "transcript" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);