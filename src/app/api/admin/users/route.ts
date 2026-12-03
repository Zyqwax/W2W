import { and, count, desc, eq, ilike, inArray, isNull, or, type SQL } from "drizzle-orm";
import { NextRequest } from "next/server";
import { isAdminEmail, requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { lists, reports, session as sessionTable, user, watchLogs } from "@/lib/db/schema";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request.headers);
  if (!admin) return Response.json({ error: "Not found" }, { status: 404 });

  const params = request.nextUrl.searchParams;
  const q = (params.get("q") || "").trim();
  const filter = params.get("filter") || "all";
  const limit = Math.min(Math.max(Number(params.get("limit")) || 25, 1), 100);
  const offset = Math.max(Number(params.get("offset")) || 0, 0);

  const conditions: SQL[] = [];
  if (q) {
    const pattern = `%${q}%`;
    conditions.push(or(ilike(user.name, pattern), ilike(user.email, pattern), ilike(user.id, pattern))!);
  }
  if (filter === "active") conditions.push(isNull(user.banType));
  else if (filter === "restricted") conditions.push(eq(user.banType, "restricted"));
  else if (filter === "banned") conditions.push(eq(user.banType, "full"));

  const whereClause = conditions.length ? and(...conditions) : undefined;

  const [totalRow] = await db.select({ total: count() }).from(user).where(whereClause);
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      language: user.language,
      region: user.region,
      banType: user.banType,
      banReason: user.banReason,
      bannedAt: user.bannedAt,
      lastSeenAt: user.lastSeenAt,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(whereClause)
    .orderBy(desc(user.createdAt))
    .limit(limit)
    .offset(offset);

  const userIds = rows.map((row) => row.id);
  const [sessionCounts, watchCounts, listCounts, reportCounts] = userIds.length
    ? await Promise.all([
        db.select({ userId: sessionTable.userId, total: count() }).from(sessionTable).where(inArray(sessionTable.userId, userIds)).groupBy(sessionTable.userId),
        db.select({ userId: watchLogs.userId, total: count() }).from(watchLogs).where(inArray(watchLogs.userId, userIds)).groupBy(watchLogs.userId),
        db.select({ userId: lists.userId, total: count() }).from(lists).where(inArray(lists.userId, userIds)).groupBy(lists.userId),
        db.select({ userId: reports.targetUserId, total: count() }).from(reports).where(and(inArray(reports.targetUserId, userIds), eq(reports.status, "open"))).groupBy(reports.targetUserId),
      ])
    : [[], [], [], []];

  const toMap = (entries: { userId: string | null; total: number }[]) =>
    new Map(entries.filter((e) => e.userId).map((e) => [e.userId!, e.total]));

  const sessionsMap = toMap(sessionCounts);
  const watchMap = toMap(watchCounts);
  const listsMap = toMap(listCounts);
  const reportsMap = toMap(reportCounts);

  return Response.json({
    total: totalRow?.total ?? 0,
    items: rows.map((row) => ({
      ...row,
      isAdmin: isAdminEmail(row.email),
      sessionsCount: sessionsMap.get(row.id) ?? 0,
      watchLogsCount: watchMap.get(row.id) ?? 0,
      listsCount: listsMap.get(row.id) ?? 0,
      openReportsCount: reportsMap.get(row.id) ?? 0,
    })),
  });
}
