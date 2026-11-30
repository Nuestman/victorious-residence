DROP INDEX IF EXISTS "rooms_residence_sort_idx";--> statement-breakpoint
ALTER TABLE "rooms" DROP COLUMN IF EXISTS "sort_order";
