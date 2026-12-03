import { and, eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { getClientIp, isAdminEmail, logAdminAction, requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { lists, reports, session as sessionTable, user, watchLogs } from "@/lib/db/schema";
import { rejectUnsafeWrite } from "@/lib/request-security";

const VALID_MOD_ACTIONS = new Set([
  "none",
  "hide_list",
  "delete_list",
  "delete_review",
  "restrict_user",
  "ban_user",
]);

function splitCompositeTarget(targetId: string) {
  const sep = targetId.indexOf(":");
  if (sep <= 0 || sep === targetId.length - 1) return null;
  return { ownerId: targetId.slice(0, sep), itemId: targetId.slice(sep + 1) };
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const rejected = rejectUnsafeWrite(request);
  if (rejected) return rejected;

  const admin = await requireAdmin(request.headers);
  if (!admin) return Response.json({ error: "Not found" }, { status: 404 });

  const { id } = await context.params;
  if (!id || id.length > 200) return Response.json({ error: "Invalid report" }, { status: 400 });

  try {
    const body = await request.json();
    const action = typeof body?.action === "string" ? body.action : "";
    const moderationAction = typeof body?.moderationAction === "string" ? body.moderationAction : "none";
    const note = typeof body?.note === "string" ? body.note.trim().slice(0, 300) : "";

    if (action !== "dismiss" && action !== "resolve") {
      return Response.json({ error: "Invalid action" }, { status: 400 });
    }
    if (action === "resolve" && !VALID_MOD_ACTIONS.has(moderationAction)) {
      return Response.json({ error: "Invalid moderation action" }, { status: 400 });
    }

    const [report] = await db.select().from(reports).where(eq(reports.id, id)).limit(1);
    if (!report) return Response.json({ error: "Report not found" }, { status: 404 });

    const ipAddress = getClientIp(request);

    if (action === "resolve" && moderationAction !== "none") {
      if (moderationAction === "hide_list" || moderationAction === "delete_list") {
        const parts = report.targetType === "list" ? splitCompositeTarget(report.targetId) : null;
        if (!parts) return Response.json({ error: "Target is not a list" }, { status: 400 });
        if (parts.itemId === "watched" || parts.itemId === "wishlist") {
          return Response.json({ error: "Default lists cannot be deleted or hidden" }, { status: 400 });
        }
        if (moderationAction === "hide_list") {
          await db.update(lists).set({ visibility: "private", updatedAt: new Date() })
            .where(and(eq(lists.userId, parts.ownerId), eq(lists.id, parts.itemId)));
          await logAdminAction({
            adminUserId: admin.user.id,
            adminEmail: admin.user.email,
            action: "list.hide",
            targetType: "list",
            targetId: report.targetId,
            reason: note || report.reason,
            metadata: { reportId: report.id },
            ipAddress,
          });
        } else {
          await db.delete(lists).where(and(eq(lists.userId, parts.ownerId), eq(lists.id, parts.itemId)));
          await logAdminAction({
            adminUserId: admin.user.id,
            adminEmail: admin.user.email,
            action: "list.delete",
            targetType: "list",
            targetId: report.targetId,
            reason: note || report.reason,
            metadata: { reportId: report.id },
            ipAddress,
          });
        }
      } else if (moderationAction === "delete_review") {
        const parts = report.targetType === "review" ? splitCompositeTarget(report.targetId) : null;
        if (!parts) return Response.json({ error: "Target is not a review" }, { status: 400 });
        await db.update(watchLogs).set({ review: null, updatedAt: new Date() })
          .where(and(eq(watchLogs.userId, parts.ownerId), eq(watchLogs.movieId, parts.itemId)));
        await logAdminAction({
          adminUserId: admin.user.id,
          adminEmail: admin.user.email,
          action: "review.delete",
          targetType: "review",
          targetId: report.targetId,
          reason: note || report.reason,
          metadata: { reportId: report.id },
          ipAddress,
        });
      } else if (moderationAction === "restrict_user" || moderationAction === "ban_user") {
        if (!report.targetUserId) return Response.json({ error: "Target user missing" }, { status: 400 });
        const [targetUser] = await db.select().from(user).where(eq(user.id, report.targetUserId)).limit(1);
        if (!targetUser) return Response.json({ error: "Target user not found" }, { status: 404 });
        if (targetUser.id === admin.user.id || isAdminEmail(targetUser.email)) {
          return Response.json({ error: "Cannot moderate an admin account" }, { status: 400 });
        }
        const nextBan = moderationAction === "ban_user" ? "full" : "restricted";
        const now = new Date();
        await db.transaction(async (tx) => {
          await tx.update(user).set({
            banType: nextBan,
            banReason: note || report.reason,
            bannedAt: now,
            updatedAt: now,
          }).where(eq(user.id, targetUser.id));
          if (nextBan === "full") {
            await tx.delete(sessionTable).where(eq(sessionTable.userId, targetUser.id));
          }
        });
        await logAdminAction({
          adminUserId: admin.user.id,
          adminEmail: admin.user.email,
          action: nextBan === "full" ? "user.ban" : "user.restrict",
          targetType: "user",
          targetId: targetUser.id,
          reason: note || report.reason,
          metadata: { targetEmail: targetUser.email, reportId: report.id },
          ipAddress,
        });
      }
    }

    const nextStatus = action === "dismiss" ? "dismissed" : "resolved";
    await db.update(reports).set({
      status: nextStatus,
      resolvedBy: admin.user.id,
      resolutionNote: note || null,
      resolvedAt: new Date(),
    }).where(eq(reports.id, id));

    await logAdminAction({
      adminUserId: admin.user.id,
      adminEmail: admin.user.email,
      action: action === "dismiss" ? "report.dismiss" : "report.resolve",
      targetType: "report",
      targetId: id,
      reason: note || null,
      metadata: {
        reportTargetType: report.targetType,
        reportTargetId: report.targetId,
        moderationAction: action === "resolve" ? moderationAction : "none",
      },
      ipAddress,
    });

    return Response.json({ ok: true, status: nextStatus });
  } catch (error) {
    console.error("Report action failed:", error);
    return Response.json({ error: "Action failed" }, { status: 500 });
  }
}
