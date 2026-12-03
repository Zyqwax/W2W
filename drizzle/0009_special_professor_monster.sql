ALTER TABLE "watch_logs" ADD COLUMN "review_spoiler" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
UPDATE "watch_logs" SET "rating" = ROUND((("rating" / 2.0)::numeric) * 2) / 2.0 WHERE "rating" > 5;