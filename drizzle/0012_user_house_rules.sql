ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "house_rules_accepted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "house_rules_version" text;--> statement-breakpoint
UPDATE "users" AS u
SET
  "house_rules_accepted_at" = b."agreement_accepted_at",
  "house_rules_version" = b."agreement_version"
FROM (
  SELECT DISTINCT ON ("resident_id")
    "resident_id",
    "agreement_accepted_at",
    "agreement_version"
  FROM "bookings"
  WHERE "agreement_accepted_at" IS NOT NULL
    AND "agreement_version" IS NOT NULL
  ORDER BY "resident_id", "agreement_accepted_at" DESC
) AS b
WHERE u."id" = b."resident_id"
  AND u."house_rules_accepted_at" IS NULL;
