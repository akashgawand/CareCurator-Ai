CREATE TABLE "uploads" (
	"id" varchar PRIMARY KEY NOT NULL,
	"image_url" text NOT NULL,
	"analysis_result" text NOT NULL,
	"user_goals" text,
	"budget" varchar(50),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
