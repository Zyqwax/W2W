CREATE TABLE "recommendations" (
	"sender_id" text NOT NULL,
	"recipient_id" text NOT NULL,
	"movie_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "recommendations_sender_id_recipient_id_movie_id_pk" PRIMARY KEY("sender_id","recipient_id","movie_id")
);
--> statement-breakpoint
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_sender_id_user_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_recipient_id_user_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "recommendations_recipient_created_idx" ON "recommendations" USING btree ("recipient_id","created_at");--> statement-breakpoint
INSERT INTO "recommendations" ("sender_id", "recipient_id", "movie_id", "created_at")
SELECT msg.sender_id, recipient.id, msg.movie_id, MIN(msg.created_at)
FROM "messages" msg
JOIN "chats" chat ON chat.id = msg.chat_id
CROSS JOIN LATERAL jsonb_array_elements_text(CASE WHEN jsonb_typeof(chat.participants) = 'array' THEN chat.participants ELSE '[]'::jsonb END) AS recipient(id)
JOIN "user" recipient_user ON recipient_user.id = recipient.id
JOIN "movies" movie ON movie.id = msg.movie_id
WHERE msg.type = 'movie_recommendation'
  AND jsonb_typeof(chat.participants) = 'array'
  AND jsonb_array_length(CASE WHEN jsonb_typeof(chat.participants) = 'array' THEN chat.participants ELSE '[]'::jsonb END) = 2
  AND chat.participants @> jsonb_build_array(msg.sender_id)
  AND recipient.id <> msg.sender_id
GROUP BY msg.sender_id, recipient.id, msg.movie_id
ON CONFLICT DO NOTHING;
