ALTER TABLE "rooms" ADD COLUMN IF NOT EXISTS "sort_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY residence_id
      ORDER BY label
    ) AS rn
  FROM "rooms"
)
UPDATE "rooms" AS r
SET "sort_order" = ranked.rn
FROM ranked
WHERE r.id = ranked.id;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "rooms_residence_sort_idx" ON "rooms" USING btree ("residence_id","sort_order");
