import { rejectUnsafeWrite } from "@/lib/request-security";
import { and, desc, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { rejectIfBanned } from "@/lib/ban";
import { db } from "@/lib/db";
import { friends, movieLocalizations, movies, recommendations, user, watchLogs, wishlist } from "@/lib/db/schema";

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const banned = await rejectIfBanned(session.user.id, "any");
  if (banned) return banned;
  const locale = new URL(request.url).searchParams.get("lang") === "en" ? "en-US" : "tr-TR";
  const rows = await db.select({ senderId: recommendations.senderId, movieId: recommendations.movieId, createdAt: recommendations.createdAt, senderName: user.name, senderImage: user.image, title: movieLocalizations.title, originalTitle: movies.originalTitle, posterPath: movies.posterPath, savedMovieId: wishlist.movieId, watched: watchLogs.isWatched })
    .from(recommendations)
    .innerJoin(user, eq(user.id, recommendations.senderId))
    .innerJoin(movies, eq(movies.id, recommendations.movieId))
    .leftJoin(movieLocalizations, and(eq(movieLocalizations.movieId, movies.id), eq(movieLocalizations.locale, locale)))
    .leftJoin(wishlist, and(eq(wishlist.userId, session.user.id), eq(wishlist.movieId, movies.id)))
    .leftJoin(watchLogs, and(eq(watchLogs.userId, session.user.id), eq(watchLogs.movieId, movies.id)))
    .where(eq(recommendations.recipientId, session.user.id)).orderBy(desc(recommendations.createdAt)).limit(100);
  return Response.json(rows);
}

export async function POST(request: Request) {
  const rejected = rejectUnsafeWrite(request); if (rejected) return rejected;
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const banned = await rejectIfBanned(session.user.id, "write");
  if (banned) return banned;
  try {
    const body = await request.json();
    const movieId = typeof body.movieId === "string" ? body.movieId : "";
    if (!/^\d{1,12}$/.test(movieId)) return Response.json({ error: "Invalid movie" }, { status: 400 });
    if (body.action === "save") {
      const senderId = typeof body.senderId === "string" ? body.senderId : "";
      const [recommendation] = await db.select().from(recommendations).where(and(eq(recommendations.recipientId, session.user.id), eq(recommendations.senderId, senderId), eq(recommendations.movieId, movieId))).limit(1);
      if (!recommendation) return Response.json({ error: "Not found" }, { status: 404 });
      const [watched] = await db.select().from(watchLogs).where(and(eq(watchLogs.userId, session.user.id), eq(watchLogs.movieId, movieId), eq(watchLogs.isWatched, true))).limit(1);
      if (watched) return Response.json({ error: "Already watched" }, { status: 409 });
      await db.insert(wishlist).values({ userId: session.user.id, movieId }).onConflictDoNothing();
      return Response.json({ saved: true });
    }
    const recipientId = typeof body.recipientId === "string" ? body.recipientId : "";
    if (!recipientId || recipientId === session.user.id) return Response.json({ error: "Invalid recipient" }, { status: 400 });
    const [friend] = await db.select().from(friends).where(and(eq(friends.userId, session.user.id), eq(friends.friendUserId, recipientId))).limit(1);
    if (!friend) return Response.json({ error: "Friends only" }, { status: 403 });
    const [movie] = await db.select({ id: movies.id }).from(movies).where(eq(movies.id, movieId)).limit(1);
    if (!movie) return Response.json({ error: "Movie not found" }, { status: 404 });
    const inserted = await db.insert(recommendations).values({ senderId: session.user.id, recipientId, movieId }).onConflictDoNothing().returning();
    return Response.json({ sent: true, alreadySent: inserted.length === 0 });
  } catch (error) {
    console.error("Recommendation failed:", error);
    return Response.json({ error: "Could not save recommendation" }, { status: 500 });
  }
}
