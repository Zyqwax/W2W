import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { rejectIfBanned } from "@/lib/ban";
import { db } from "@/lib/db";
import { lists, reports, user, watchLogs } from "@/lib/db/schema";
import { allowReportRequest } from "@/lib/rate-limit";
import { rejectUnsafeWrite } from "@/lib/request-security";

const VALID_TYPES = new Set(["user", "list", "review"]);
const VALID_REASONS = new Set(["spam", "harassment", "inappropriate", "other"]);

async function resolveTarget(targetType: string, targetId: string) {
  if (targetType === "user") {
    const [row] = await db.select({ id: user.id }).from(user).where(eq(user.id, targetId)).limit(1);
    return row ? { targetUserId: row.id } : null;
  }
  const sep = targetId.indexOf(":");
  if (sep <= 0 || sep === targetId.length - 1) return null;
  const ownerId = targetId.slice(0, sep);
  const itemId = targetId.slice(sep + 1);

  if (targetType === "list") {
    const [row] = await db
      .select({ userId: lists.userId, visibility: lists.visibility })
      .from(lists)
      .where(and(eq(lists.userId, ownerId), eq(lists.id, itemId)))
      .limit(1);
    if (!row || (row.visibility !== "public" && itemId !== "watched" && itemId !== "wishlist")) return null;
    return { targetUserId: row.userId };
  }

  if (targetType === "review") {
    const [row] = await db
      .select({ userId: watchLogs.userId, review: watchLogs.review })
      .from(watchLogs)
      .where(and(eq(watchLogs.userId, ownerId), eq(watchLogs.movieId, itemId)))
      .limit(1);
    if (!row || !row.review?.trim()) return null;
    return { targetUserId: row.userId };
  }
  return null;
}

export async function POST(request: Request) {
  const rejected = rejectUnsafeWrite(request);
  if (rejected) return rejected;

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const banned = await rejectIfBanned(session.user.id, "write");
  if (banned) return banned;

  if (!await allowReportRequest(session.user.id)) {
    return Response.json({ error: "Too many reports" }, { status: 429, headers: { "Retry-After": "600" } });
  }

  try {
    const body = await request.json();
    const targetType = typeof body?.targetType === "string" ? body.targetType : "";
    const targetId = typeof body?.targetId === "string" ? body.targetId.trim() : "";
    const reason = typeof body?.reason === "string" ? body.reason : "";
    const details = typeof body?.details === "string" ? body.details.trim().slice(0, 500) : "";

    if (!VALID_TYPES.has(targetType) || !targetId || targetId.length > 200 || !VALID_REASONS.has(reason)) {
      return Response.json({ error: "Invalid report" }, { status: 400 });
    }

    const resolved = await resolveTarget(targetType, targetId);
    if (!resolved) return Response.json({ error: "Target not found" }, { status: 404 });
    if (resolved.targetUserId === session.user.id) {
      return Response.json({ error: "Cannot report yourself" }, { status: 400 });
    }

    const [existing] = await db
      .select({ id: reports.id })
      .from(reports)
      .where(and(
        eq(reports.reporterId, session.user.id),
        eq(reports.targetType, targetType),
        eq(reports.targetId, targetId),
        eq(reports.status, "open"),
      ))
      .limit(1);

    if (existing) return Response.json({ ok: true, alreadyReported: true });

    const id = crypto.randomUUID();
    await db.insert(reports).values({
      id,
      reporterId: session.user.id,
      targetType,
      targetId,
      targetUserId: resolved.targetUserId,
      reason,
      details: details || null,
    });

    return Response.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    console.error("Report submission failed:", error);
    return Response.json({ error: "Could not submit report" }, { status: 500 });
  }
}
