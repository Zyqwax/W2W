import { and, desc, eq, isNotNull, ne, or, sql } from "drizzle-orm";
import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { rejectIfBanned } from "@/lib/ban";
import { db } from "@/lib/db";
import { friends, user, watchLogs } from "@/lib/db/schema";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const banned = await rejectIfBanned(session.user.id, "any");
  if (banned) return banned;

  const { id } = await context.params;
  if (!/^\d{1,12}$/.test(id)) return Response.json({ error: "Invalid movie ID" }, { status: 400 });

  const rows = await db
    .select({
      userId: user.id,
      userName: user.name,
      userImage: user.image,
      rating: watchLogs.rating,
      review: watchLogs.review,
      reviewSpoiler: watchLogs.reviewSpoiler,
      watchedAt: watchLogs.watchedAt,
      updatedAt: watchLogs.updatedAt,
    })
    .from(friends)
    .innerJoin(user, eq(user.id, friends.friendUserId))
    .innerJoin(
      watchLogs,
      and(
        eq(watchLogs.userId, user.id),
        eq(watchLogs.movieId, id),
        eq(watchLogs.isWatched, true),
      ),
    )
    .where(
      and(
        eq(friends.userId, session.user.id),
        or(
          isNotNull(watchLogs.rating),
          and(isNotNull(watchLogs.review), ne(sql`btrim(${watchLogs.review})`, "")),
        ),
      ),
    )
    .orderBy(desc(sql`coalesce(${watchLogs.watchedAt}, ${watchLogs.updatedAt})`))
    .limit(30);

  return Response.json({ items: rows });
}
