import { and, desc, eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { rejectIfBanned } from "@/lib/ban";
import { db } from "@/lib/db";
import { friends, lists, movieLocalizations, movies, user, watchLogs } from "@/lib/db/schema";

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const banned = await rejectIfBanned(session.user.id, "any");
  if (banned) return banned;
  const locale = new URL(request.url).searchParams.get("lang") === "en" ? "en-US" : "tr-TR";
  const rows = await db.select({ userId: user.id, userName: user.name, userImage: user.image, movieId: movies.id, title: movieLocalizations.title, originalTitle: movies.originalTitle, posterPath: movies.posterPath, watchedAt: watchLogs.watchedAt })
    .from(friends)
    .innerJoin(user, eq(user.id, friends.friendUserId))
    .innerJoin(lists, and(eq(lists.userId, user.id), eq(lists.id, "watched"), eq(lists.visibility, "public")))
    .innerJoin(watchLogs, and(eq(watchLogs.userId, user.id), eq(watchLogs.isWatched, true)))
    .innerJoin(movies, eq(movies.id, watchLogs.movieId))
    .leftJoin(movieLocalizations, and(eq(movieLocalizations.movieId, movies.id), eq(movieLocalizations.locale, locale)))
    .where(eq(friends.userId, session.user.id)).orderBy(desc(sql`coalesce(${watchLogs.watchedAt}, ${watchLogs.updatedAt})`)).limit(30);
  return Response.json(rows);
}
