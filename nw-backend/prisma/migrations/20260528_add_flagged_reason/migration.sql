-- Migration: add flaggedReason to contents table
-- Run: npx prisma migrate deploy  OR npx prisma migrate dev --name add-flagged-reason

ALTER TABLE "contents"
ADD COLUMN IF NOT EXISTS "flagged_reason" TEXT;
