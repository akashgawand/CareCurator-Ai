ALTER TABLE "routine_tips" ADD COLUMN "routine_data" jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "routine_tips" DROP COLUMN "tip";--> statement-breakpoint
ALTER TABLE "routine_tips" DROP COLUMN "order_index";