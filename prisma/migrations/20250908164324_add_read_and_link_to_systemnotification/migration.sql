-- AlterTable
ALTER TABLE "public"."SystemNotification" ADD COLUMN     "link" TEXT,
ADD COLUMN     "read" BOOLEAN NOT NULL DEFAULT false;
