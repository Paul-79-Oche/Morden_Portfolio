CREATE TABLE "redirects" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"source_path" varchar(255) NOT NULL,
	"target_url" text NOT NULL,
	"status_code" integer DEFAULT 301 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"hit_count" integer DEFAULT 0 NOT NULL,
	"last_accessed" timestamp,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "redirects_source_path_unique" UNIQUE("source_path")
);
--> statement-breakpoint
CREATE TABLE "seo_settings" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"meta_title_template" varchar(200) DEFAULT '%s | Paul Augustine Owoicho' NOT NULL,
	"default_meta_description" text DEFAULT 'Professional Personal Portfolio & Engineering Architecture by Paul Augustine Owoicho.',
	"canonical_base_url" varchar(255) DEFAULT 'https://paulowoicho.dev',
	"og_image_url" text,
	"twitter_handle" varchar(100) DEFAULT '@paulowoicho',
	"twitter_card_type" varchar(50) DEFAULT 'summary_large_image' NOT NULL,
	"robots_index" boolean DEFAULT true NOT NULL,
	"robots_follow" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
);
