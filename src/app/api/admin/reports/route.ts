import { and, count, desc, eq, inArray } from "drizzle-orm";
import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { lists, movieLocalizations, movies, reports, user, watchLogs } from "@/lib/db/schema";

const VALID_STATUSES = new Set(["open", "resolved", "dismissed", "all"]);

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request.headers);
  if (!admin) return Response.json({ error: "Not found" }, { status: 404 });

  const params = request.nextUrl.searchParams;
  const statusParam = params.get("status") || "open";
  const status = VALID_STATUSES.has(statusParam) ? statusParam : "open";
  const limit = Math.min(Math.max(Number(params.get("limit")) || 25, 1), 100);
  const offset = Math.max(Number(params.get("offset")) || 0, 0);

  const whereClause = status === "all" ? undefined : eq(reports.status, status);
  const [totalRow] = await db.select({ total: count() }).from(reports).where(whereClause);
  const rows = await db
    .select()
    .from(reports)
    .where(whereClause)
    .orderBy(desc(reports.createdAt))
    .limit(limit)
    .offset(offset);

  const userIds = Array.from(
    new Set(
      rows.flatMap((row) => [row.reporterId, row.targetUserId].filter((id): id is string => Boolean(id))),
    ),
  );

  const usersRows = userIds.length
    ? await db
        .select({ id: user.id, name: user.name, email: user.email, banType: user.banType })
        .from(user)
        .where(inArray(user.id, userIds))
    : [];
  const usersMap = new Map(usersRows.map((u) => [u.id, u]));

  const enriched = await Promise.all(
    rows.map(async (row) => {
      let preview: Record<string, unknown> | null = null;
      const sep = row.targetId.indexOf(":");
      if (sep > 0 && sep < row.targetId.length - 1) {
        const ownerId = row.targetId.slice(0, sep);
        const itemId = row.targetId.slice(sep + 1);
        if (row.targetType === "list") {
          const [listRow] = await db
            .select({ id: lists.id, name: lists.name, visibility: lists.visibility })
            .from(lists)
            .where(and(eq(lists.userId, ownerId), eq(lists.id, itemId)))
            .limit(1);
          preview = listRow ? { kind: "list", ...listRow } : { kind: "list", missing: true };
        } else if (row.targetType === "review") {
          const [reviewRow] = await db
            .select({
              review: watchLogs.review,
              rating: watchLogs.rating,
              title: movieLocalizations.title,
              originalTitle: movies.originalTitle,
            })
            .from(watchLogs)
            .leftJoin(movies, eq(movies.id, watchLogs.movieId))
            .leftJoin(movieLocalizations, and(eq(movieLocalizations.movieId, movies.id), eq(movieLocalizations.locale, "tr-TR")))
            .where(and(eq(watchLogs.userId, ownerId), eq(watchLogs.movieId, itemId)))
            .limit(1);
          preview = reviewRow
            ? {
                kind: "review",
                movieId: itemId,
                movieTitle: reviewRow.title || reviewRow.originalTitle || itemId,
                rating: reviewRow.rating,
                review: reviewRow.review,
              }
            : { kind: "review", missing: true };
        }
      }

      return {
        ...row,
        reporter: usersMap.get(row.reporterId) ?? null,
        targetUser: row.targetUserId ? (usersMap.get(row.targetUserId) ?? null) : null,
        preview,
      };
    }),
  );

  return Response.json({
    total: totalRow?.total ?? 0,
    items: enriched,
  });
}
