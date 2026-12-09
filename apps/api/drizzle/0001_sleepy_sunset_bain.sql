CREATE TABLE "certifications" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"issuing_organization" varchar(150) NOT NULL,
	"issue_date" varchar(50) NOT NULL,
	"expiration_date" varchar(50),
	"credential_id" varchar(100),
	"credential_url" text,
	"certificate_image" text,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE "education" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"institution" varchar(200) NOT NULL,
	"qualification" varchar(150) NOT NULL,
	"field" varchar(150) NOT NULL,
	"start_date" varchar(50) NOT NULL,
	"end_date" varchar(50),
	"description" text,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE "experiences" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"company" varchar(150) NOT NULL,
	"position" varchar(150) NOT NULL,
	"location" varchar(100),
	"start_date" varchar(50) NOT NULL,
	"end_date" varchar(50),
	"current_position" boolean DEFAULT false NOT NULL,
	"description" text NOT NULL,
	"achievements" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"technologies" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"company_logo" text,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE "project_categories" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"slug" varchar(200) NOT NULL,
	"description" text,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "project_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"title" varchar(200) NOT NULL,
	"slug" varchar(200) NOT NULL,
	"short_description" varchar(300) NOT NULL,
	"long_description" text,
	"category_id" varchar(191),
	"featured_image" text,
	"live_url" text,
	"repo_url" text,
	"role" varchar(100),
	"client" varchar(100),
	"start_date" varchar(50),
	"end_date" varchar(50),
	"technologies" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"challenge" text,
	"solution" text,
	"results" text,
	"status" varchar(50) DEFAULT 'draft' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "projects_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"title" varchar(150) NOT NULL,
	"slug" varchar(200) NOT NULL,
	"description" text NOT NULL,
	"icon" varchar(100),
	"featured" boolean DEFAULT false NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"status" varchar(50) DEFAULT 'published' NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "services_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "skill_categories" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"slug" varchar(200) NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "skill_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "skills" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"category_id" varchar(191),
	"icon" varchar(100),
	"proficiency" integer,
	"years_experience" integer,
	"status" varchar(50) DEFAULT 'published' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE "testimonials" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"person_name" varchar(100) NOT NULL,
	"position" varchar(100) NOT NULL,
	"company" varchar(100) NOT NULL,
	"testimonial" text NOT NULL,
	"photo" text,
	"source_url" text,
	"featured" boolean DEFAULT false NOT NULL,
	"status" varchar(50) DEFAULT 'published' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_category_id_project_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."project_categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skills" ADD CONSTRAINT "skills_category_id_skill_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."skill_categories"("id") ON DELETE set null ON UPDATE no action;