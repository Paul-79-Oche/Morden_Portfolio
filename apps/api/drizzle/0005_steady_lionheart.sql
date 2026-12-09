CREATE TABLE "menu_items" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"menuId" varchar(191) NOT NULL,
	"label" varchar(100) NOT NULL,
	"url" text NOT NULL,
	"target" varchar(20) DEFAULT '_self' NOT NULL,
	"order_index" integer DEFAULT 0 NOT NULL,
	"parent_id" varchar(191),
	"is_visible" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE "menus" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"location" varchar(50) NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "menus_location_unique" UNIQUE("location")
);
--> statement-breakpoint
CREATE TABLE "site_profiles" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"full_name" varchar(200) DEFAULT 'Paul Augustine Owoicho' NOT NULL,
	"professional_title" varchar(200) DEFAULT 'Senior Software Engineer' NOT NULL,
	"short_bio" text,
	"long_bio" text,
	"profile_image" text,
	"location" varchar(200) DEFAULT 'Lagos, Nigeria',
	"email" varchar(255) DEFAULT 'paul@example.com',
	"phone" varchar(100),
	"availability_status" varchar(100) DEFAULT 'Available for select opportunities',
	"resume_url" text,
	"primary_cta_label" varchar(100) DEFAULT 'Explore Projects',
	"primary_cta_url" varchar(255) DEFAULT '#projects',
	"secondary_cta_label" varchar(100) DEFAULT 'Contact Me',
	"secondary_cta_url" varchar(255) DEFAULT '#contact',
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"site_name" varchar(200) DEFAULT 'Paul Augustine Owoicho Portfolio' NOT NULL,
	"tagline" varchar(300) DEFAULT 'Senior Software Engineer & Full-Stack Architect',
	"logo_url" text,
	"favicon_url" text,
	"footer_text" text DEFAULT '© 2026 Paul Augustine Owoicho. All rights reserved.',
	"maintenance_mode" boolean DEFAULT false NOT NULL,
	"contact_email" varchar(255) DEFAULT 'paul@example.com',
	"contact_phone" varchar(100),
	"contact_location" varchar(200) DEFAULT 'Lagos, Nigeria',
	"resume_url" text,
	"social_links" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE "theme_settings" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"primary_color" varchar(50) DEFAULT '#4F46E5' NOT NULL,
	"primary_dark_color" varchar(50) DEFAULT '#3730A3' NOT NULL,
	"accent_color" varchar(50) DEFAULT '#E07A6F' NOT NULL,
	"highlight_color" varchar(50) DEFAULT '#F59E0B' NOT NULL,
	"light_bg" varchar(50) DEFAULT '#F8FAFC' NOT NULL,
	"light_surface" varchar(50) DEFAULT '#FFFFFF' NOT NULL,
	"light_text" varchar(50) DEFAULT '#0F172A' NOT NULL,
	"light_muted" varchar(50) DEFAULT '#475569' NOT NULL,
	"light_border" varchar(50) DEFAULT '#E2E8F0' NOT NULL,
	"dark_bg" varchar(50) DEFAULT '#0B1020' NOT NULL,
	"dark_surface" varchar(50) DEFAULT '#121A2F' NOT NULL,
	"dark_text" varchar(50) DEFAULT '#E2E8F0' NOT NULL,
	"dark_muted" varchar(50) DEFAULT '#94A3B8' NOT NULL,
	"dark_border" varchar(50) DEFAULT '#24304A' NOT NULL,
	"border_radius" varchar(20) DEFAULT '0.75rem' NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
ALTER TABLE "menu_items" ADD CONSTRAINT "menu_items_menuId_menus_id_fk" FOREIGN KEY ("menuId") REFERENCES "public"."menus"("id") ON DELETE cascade ON UPDATE no action;