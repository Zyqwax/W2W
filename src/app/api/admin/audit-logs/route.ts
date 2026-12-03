import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { adminAuditLogs } from "@/lib/db/schema";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request.headers);
  if (!admin) return Response.json({ error: "Not found" }, { status: 404 });

  const params = request.nextUrl.searchParams;
  const action = (params.get("action") || "").trim();
  const q = (params.get("q") || "").trim();
  const limit = Math.min(Math.max(Number(params.get("limit")) || 50, 1), 100);
  const offset = Math.max(Number(params.get("offset")) || 0, 0);

  const conditions: SQL[] = [];
  if (action && action !== "all") conditions.push(eq(adminAuditLogs.action, action));
  if (q) {
    const pattern = `%${q}%`;
    conditions.push(or(
      ilike(adminAuditLogs.adminEmail, pattern),
      ilike(adminAuditLogs.targetId, pattern),
      ilike(adminAuditLogs.reason, pattern),
      ilike(adminAuditLogs.action, pattern),
    )!);
  }

  const whereClause = conditions.length ? and(...conditions) : undefined;
  const [totalRow] = await db.select({ total: count() }).from(adminAuditLogs).where(whereClause);
  const items = await db
    .select()
    .from(adminAuditLogs)
    .where(whereClause)
    .orderBy(desc(adminAuditLogs.createdAt))
    .limit(limit)
    .offset(offset);

  return Response.json({
    total: totalRow?.total ?? 0,
    items,
  });
}
