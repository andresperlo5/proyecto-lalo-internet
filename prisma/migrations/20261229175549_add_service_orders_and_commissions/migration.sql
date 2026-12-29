/*
  Warnings:

  - A unique constraint covering the columns `[cuil]` on the table `Customer` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[email]` on the table `Customer` will be added. If there are existing duplicate values, this will fail.
  - Made the column `email` on table `Customer` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "ContractType" AS ENUM ('NEW', 'REACTIVATION');

-- CreateEnum
CREATE TYPE "ServiceOrderStatus" AS ENUM ('PENDING_INSTALLATION', 'ASSIGNED', 'INSTALLATION_SCHEDULED', 'REQUIRES_NEW_VISIT', 'INSTALLED', 'NOT_INSTALLED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "InstallationVisitResult" AS ENUM ('INSTALLED', 'REQUIRES_NEW_VISIT', 'NOT_INSTALLED');

-- CreateEnum
CREATE TYPE "CommissionStatus" AS ENUM ('PENDING', 'APPROVED', 'PAID');

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "createdById" TEXT,
ADD COLUMN     "createdByRole" TEXT,
ADD COLUMN     "cuil" TEXT,
ADD COLUMN     "dni" TEXT,
ADD COLUMN     "phoneCountryCode" TEXT,
ADD COLUMN     "phoneNumber" TEXT,
ALTER COLUMN "email" SET NOT NULL;

-- AlterTable
ALTER TABLE "Passkey" ALTER COLUMN "createdAt" DROP NOT NULL,
ALTER COLUMN "createdAt" DROP DEFAULT;

-- CreateTable
CREATE TABLE "ServiceOrder" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,
    "assignedTechnicianId" TEXT,
    "contractType" "ContractType" NOT NULL DEFAULT 'NEW',
    "status" "ServiceOrderStatus" NOT NULL DEFAULT 'PENDING_INSTALLATION',
    "commissionEligible" BOOLEAN NOT NULL DEFAULT true,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "scheduledAt" TIMESTAMP(3),
    "installedAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "cancellationReason" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstallationVisit" (
    "id" TEXT NOT NULL,
    "serviceOrderId" TEXT NOT NULL,
    "technicianId" TEXT NOT NULL,
    "scheduledAt" TIMESTAMP(3),
    "visitedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "result" "InstallationVisitResult" NOT NULL,
    "reason" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InstallationVisit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Commission" (
    "id" TEXT NOT NULL,
    "serviceOrderId" TEXT NOT NULL,
    "recipientId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'ARS',
    "status" "CommissionStatus" NOT NULL DEFAULT 'PENDING',
    "activatedAt" TIMESTAMP(3) NOT NULL,
    "approvedAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Commission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ServiceOrder_customerId_createdAt_idx" ON "ServiceOrder"("customerId", "createdAt");

-- CreateIndex
CREATE INDEX "ServiceOrder_sellerId_status_idx" ON "ServiceOrder"("sellerId", "status");

-- CreateIndex
CREATE INDEX "ServiceOrder_assignedTechnicianId_status_idx" ON "ServiceOrder"("assignedTechnicianId", "status");

-- CreateIndex
CREATE INDEX "ServiceOrder_status_requestedAt_idx" ON "ServiceOrder"("status", "requestedAt");

-- CreateIndex
CREATE INDEX "InstallationVisit_serviceOrderId_visitedAt_idx" ON "InstallationVisit"("serviceOrderId", "visitedAt");

-- CreateIndex
CREATE INDEX "InstallationVisit_technicianId_visitedAt_idx" ON "InstallationVisit"("technicianId", "visitedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Commission_serviceOrderId_key" ON "Commission"("serviceOrderId");

-- CreateIndex
CREATE INDEX "Commission_recipientId_status_idx" ON "Commission"("recipientId", "status");

-- CreateIndex
CREATE INDEX "Commission_status_activatedAt_idx" ON "Commission"("status", "activatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_cuil_key" ON "Customer"("cuil");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_email_key" ON "Customer"("email");

-- CreateIndex
CREATE INDEX "Customer_lastName_firstName_idx" ON "Customer"("lastName", "firstName");

-- CreateIndex
CREATE INDEX "Customer_status_idx" ON "Customer"("status");

-- AddForeignKey
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceOrder" ADD CONSTRAINT "ServiceOrder_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceOrder" ADD CONSTRAINT "ServiceOrder_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceOrder" ADD CONSTRAINT "ServiceOrder_assignedTechnicianId_fkey" FOREIGN KEY ("assignedTechnicianId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstallationVisit" ADD CONSTRAINT "InstallationVisit_serviceOrderId_fkey" FOREIGN KEY ("serviceOrderId") REFERENCES "ServiceOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstallationVisit" ADD CONSTRAINT "InstallationVisit_technicianId_fkey" FOREIGN KEY ("technicianId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Commission" ADD CONSTRAINT "Commission_serviceOrderId_fkey" FOREIGN KEY ("serviceOrderId") REFERENCES "ServiceOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Commission" ADD CONSTRAINT "Commission_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
