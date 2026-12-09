CREATE TABLE "media_assets" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"folder_id" varchar(191),
	"cloudinary_public_id" text NOT NULL,
	"cloudinary_url" text NOT NULL,
	"format" varchar(50) NOT NULL,
	"resource_type" varchar(20) DEFAULT 'image' NOT NULL,
	"original_filename" varchar(300) NOT NULL,
	"display_name" varchar(300),
	"alt_text" text,
	"caption" text,
	"description" text,
	"width" integer,
	"height" integer,
	"bytes" integer NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "media_assets_cloudinary_public_id_unique" UNIQUE("cloudinary_public_id")
);
--> statement-breakpoint
CREATE TABLE "media_folders" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"slug" varchar(200) NOT NULL,
	"parent_id" varchar(191),
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "media_folders_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_folder_id_media_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."media_folders"("id") ON DELETE set null ON UPDATE no action;