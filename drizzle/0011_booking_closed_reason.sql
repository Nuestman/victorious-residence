DO $$ BEGIN
 CREATE TYPE "public"."booking_closed_reason" AS ENUM('CANCELLED', 'EXPIRED', 'REJECTED');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "closed_reason" "booking_closed_reason";--> statement-breakpoint
UPDATE "bookings"
SET "closed_reason" = 'EXPIRED'
WHERE "payment_status" = 'FAILED'
  AND "closed_reason" IS NULL
  AND "review_note" = 'Application closed before a reservation deposit was submitted.';--> statement-breakpoint
UPDATE "bookings"
SET "closed_reason" = 'CANCELLED'
WHERE "payment_status" = 'FAILED'
  AND "closed_reason" IS NULL
  AND (
    "review_note" ILIKE 'Cancelled by resident%'
    OR "review_note" ILIKE 'Application withdrawn by resident%'
    OR "review_note" ILIKE '%cancelled%'
    OR "review_note" ILIKE '%withdrawn%'
  );--> statement-breakpoint
UPDATE "bookings"
SET "closed_reason" = 'REJECTED'
WHERE "payment_status" = 'FAILED'
  AND "closed_reason" IS NULL
  AND "reviewed_by_id" IS NOT NULL;
