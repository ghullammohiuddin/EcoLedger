-- CreateEnum
CREATE TYPE "InquiryType" AS ENUM ('BUSINESS_INQUIRY', 'CONTACT', 'SUSTAINABILITY_ASSESSMENT');

-- AlterTable
ALTER TABLE "inquiries" ADD COLUMN "type" "InquiryType" NOT NULL DEFAULT 'CONTACT',
ADD COLUMN "phone" TEXT,
ADD COLUMN "details" JSONB;

-- CreateIndex
CREATE INDEX "inquiries_type_idx" ON "inquiries"("type");
