/*
  Warnings:

  - You are about to drop the column `flagged_reason` on the `contents` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "users" DROP CONSTRAINT "users_candidateId_fkey";

-- AlterTable
-- Safely drop old column if it exists, then add new column
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'contents' AND column_name = 'flagged_reason'
  ) THEN
    EXECUTE 'ALTER TABLE "contents" DROP COLUMN "flagged_reason"';
  END IF;
  -- Add new camelCase column if it does not already exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'contents' AND column_name = 'flaggedReason'
  ) THEN
    EXECUTE 'ALTER TABLE "contents" ADD COLUMN "flaggedReason" TEXT';
  END IF;
END$$;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "candidateId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "candidates"("id") ON DELETE SET NULL ON UPDATE CASCADE;
