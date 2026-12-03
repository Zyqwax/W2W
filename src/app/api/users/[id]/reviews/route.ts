import { and, desc, eq, gt, isNotNull, ne, or, sql } from "drizzle-orm";
import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { rejectIfBanned } from "@/lib/ban";
import { db } from "@/lib/db";
import { lists, movieLocalizations, movies, watchLogs } from "@/lib/db/schema";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const banned = await rejectIfBanned(session.user.id, "any");
  if (banned) return banned;

  const { id } = await context.params;
  if (!id || id.length > 200) return Response.json({ error: "Invalid user" }, { status: 400 });

  if (id !== session.user.id) {
    const [watchedList] = await db
      .select({ visibility: lists.visibility })
      .from(lists)
      .where(and(eq(lists.userId, id), eq(lists.id, "watched")))
      .limit(1);
    if (watchedList && watchedList.visibility !== "public") {
      return Response.json({ items: [] });
    }
  }

  const locale = request.nextUrl.searchParams.get("lang") === "en" ? "en-US" : "tr-TR";

  const rows = await db
    .select({
      movieId: movies.id,
      title: movieLocalizations.title,
      originalTitle: movies.originalTitle,
      posterPath: movies.posterPath,
      rating: watchLogs.rating,
      review: watchLogs.review,
      reviewSpoiler: watchLogs.reviewSpoiler,
      watchedAt: watchLogs.watchedAt,
      updatedAt: watchLogs.updatedAt,
    })
    .from(watchLogs)
    .innerJoin(movies, eq(movies.id, watchLogs.movieId))
    .leftJoin(movieLocalizations, and(eq(movieLocalizations.movieId, movies.id), eq(movieLocalizations.locale, locale)))
    .where(
      and(
        eq(watchLogs.userId, id),
        eq(watchLogs.isWatched, true),
        or(
          gt(watchLogs.rating, 0),
          and(isNotNull(watchLogs.review), ne(sql`btrim(${watchLogs.review})`, "")),
        ),
      ),
    )
    .orderBy(desc(sql`coalesce(${watchLogs.watchedAt}, ${watchLogs.updatedAt})`))
    .limit(20);

  return Response.json({ items: rows });
}
