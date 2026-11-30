ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "agreement_accepted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "agreement_version" text;
