import { and, count, desc, eq, gte, isNotNull, ne, sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { lists, messages, movies, reports, tvSeries, user, watchLogs } from "@/lib/db/schema";

export async function GET(request: Request) {
  const admin = await requireAdmin(request.headers);
  if (!admin) return Response.json({ error: "Not found" }, { status: 404 });

  const now = Date.now();
  const since24h = new Date(now - 24 * 60 * 60 * 1000);
  const since7d = new Date(now - 7 * 24 * 60 * 60 * 1000);

  const [
    [usersTotal],
    [usersActive24h],
    [usersActive7d],
    [usersNew7d],
    [usersBannedFull],
    [usersRestricted],
    [moviesCached],
    [tvSeriesCached],
    [watchLogsTotal],
    [reviewsTotal],
    [listsTotal],
    [publicListsTotal],
    [messagesTotal],
    [openReportsCount],
    recentUsers,
  ] = await Promise.all([
    db.select({ total: count() }).from(user),
    db.select({ total: count() }).from(user).where(gte(user.lastSeenAt, since24h)),
    db.select({ total: count() }).from(user).where(gte(user.lastSeenAt, since7d)),
    db.select({ total: count() }).from(user).where(gte(user.createdAt, since7d)),
    db.select({ total: count() }).from(user).where(eq(user.banType, "full")),
    db.select({ total: count() }).from(user).where(eq(user.banType, "restricted")),
    db.select({ total: count() }).from(movies),
    db.select({ total: count() }).from(tvSeries),
    db.select({ total: count() }).from(watchLogs),
    db.select({ total: count() }).from(watchLogs).where(and(isNotNull(watchLogs.review), ne(sql`btrim(${watchLogs.review})`, ""))),
    db.select({ total: count() }).from(lists),
    db.select({ total: count() }).from(lists).where(eq(lists.visibility, "public")),
    db.select({ total: count() }).from(messages),
    db.select({ total: count() }).from(reports).where(eq(reports.status, "open")),
    db.select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      banType: user.banType,
      createdAt: user.createdAt,
      lastSeenAt: user.lastSeenAt,
    }).from(user).orderBy(desc(user.createdAt)).limit(6),
  ]);

  return Response.json({
    usersTotal: usersTotal?.total ?? 0,
    usersActive24h: usersActive24h?.total ?? 0,
    usersActive7d: usersActive7d?.total ?? 0,
    usersNew7d: usersNew7d?.total ?? 0,
    usersBannedFull: usersBannedFull?.total ?? 0,
    usersRestricted: usersRestricted?.total ?? 0,
    moviesCached: moviesCached?.total ?? 0,
    tvSeriesCached: tvSeriesCached?.total ?? 0,
    watchLogsTotal: watchLogsTotal?.total ?? 0,
    reviewsTotal: reviewsTotal?.total ?? 0,
    listsTotal: listsTotal?.total ?? 0,
    publicListsTotal: publicListsTotal?.total ?? 0,
    messagesTotal: messagesTotal?.total ?? 0,
    openReportsCount: openReportsCount?.total ?? 0,
    recentUsers,
  });
}
