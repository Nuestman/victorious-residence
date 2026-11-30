CREATE TABLE IF NOT EXISTS "universities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"short_name" text,
	"slug" text NOT NULL,
	"ownership" text DEFAULT 'public' NOT NULL,
	"region" text,
	"website" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "university_campuses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"university_id" uuid NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"town" text,
	"region" text,
	"is_main" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "university_id" uuid;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "university_campus_id" uuid;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "university_campuses" ADD CONSTRAINT "university_campuses_university_id_universities_id_fk" FOREIGN KEY ("university_id") REFERENCES "public"."universities"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "users" ADD CONSTRAINT "users_university_id_universities_id_fk" FOREIGN KEY ("university_id") REFERENCES "public"."universities"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "users" ADD CONSTRAINT "users_university_campus_id_university_campuses_id_fk" FOREIGN KEY ("university_campus_id") REFERENCES "public"."university_campuses"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "universities_slug_uidx" ON "universities" USING btree ("slug");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "universities_ownership_idx" ON "universities" USING btree ("ownership");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "university_campuses_uni_slug_uidx" ON "university_campuses" USING btree ("university_id","slug");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "university_campuses_university_id_idx" ON "university_campuses" USING btree ("university_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "users_university_id_idx" ON "users" USING btree ("university_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "users_university_campus_id_idx" ON "users" USING btree ("university_campus_id");
