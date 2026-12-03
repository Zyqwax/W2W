import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { loginLogs } from "@/lib/db/schema";

const VALID_EVENTS = new Set(["login_success", "login_blocked", "signup"]);

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request.headers);
  if (!admin) return Response.json({ error: "Not found" }, { status: 404 });

  const params = request.nextUrl.searchParams;
  const event = (params.get("event") || "").trim();
  const q = (params.get("q") || "").trim();
  const limit = Math.min(Math.max(Number(params.get("limit")) || 50, 1), 100);
  const offset = Math.max(Number(params.get("offset")) || 0, 0);

  const conditions: SQL[] = [];
  if (VALID_EVENTS.has(event)) conditions.push(eq(loginLogs.event, event));
  if (q) {
    const pattern = `%${q}%`;
    conditions.push(or(
      ilike(loginLogs.email, pattern),
      ilike(loginLogs.userId, pattern),
      ilike(loginLogs.ipAddress, pattern),
      ilike(loginLogs.userAgent, pattern),
    )!);
  }

  const whereClause = conditions.length ? and(...conditions) : undefined;
  const [totalRow] = await db.select({ total: count() }).from(loginLogs).where(whereClause);
  const items = await db
    .select()
    .from(loginLogs)
    .where(whereClause)
    .orderBy(desc(loginLogs.createdAt))
    .limit(limit)
    .offset(offset);

  return Response.json({
    total: totalRow?.total ?? 0,
    items,
  });
}
