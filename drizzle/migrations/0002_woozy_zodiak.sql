ALTER TABLE "uploads" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "uploads" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "uploads" ALTER COLUMN "analysis_result" DROP NOT NULL;