CREATE TABLE IF NOT EXISTS "app_settings" (
	"id" text PRIMARY KEY DEFAULT 'global' NOT NULL,
	"date_format" text DEFAULT 'DD/MM/YYYY' NOT NULL,
	"time_format" text DEFAULT '12h' NOT NULL,
	"min_deposit_ghs" numeric(10, 2) DEFAULT '1000' NOT NULL,
	"deposit_window_days" integer DEFAULT 14 NOT NULL,
	"billing_period" text DEFAULT 'ACADEMIC_YEAR' NOT NULL,
	"academic_year_label" text,
	"bank_account_name" text DEFAULT 'Nkunim Enterprise' NOT NULL,
	"bank_account_number" text DEFAULT '6042000165319701' NOT NULL,
	"bank_branch" text DEFAULT 'ADB, Obuasi' NOT NULL,
	"momo_mtn_number" text DEFAULT '0248623408' NOT NULL,
	"momo_telecel_number" text DEFAULT '0500389203' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by_id" uuid
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "app_settings" ADD CONSTRAINT "app_settings_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
INSERT INTO "app_settings" ("id") VALUES ('global') ON CONFLICT ("id") DO NOTHING;
