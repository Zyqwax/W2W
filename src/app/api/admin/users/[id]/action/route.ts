import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { getClientIp, isAdminEmail, logAdminAction, requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { session as sessionTable, user } from "@/lib/db/schema";
import { rejectUnsafeWrite } from "@/lib/request-security";

const VALID_ACTIONS = new Set([
  "ban",
  "restrict",
  "unban",
  "revoke_sessions",
  "reset_profile",
  "delete",
]);

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const rejected = rejectUnsafeWrite(request);
  if (rejected) return rejected;

  const admin = await requireAdmin(request.headers);
  if (!admin) return Response.json({ error: "Not found" }, { status: 404 });

  const { id } = await context.params;
  if (!id || id.length > 200) return Response.json({ error: "Invalid user" }, { status: 400 });

  try {
    const body = await request.json();
    const action = typeof body?.action === "string" ? body.action : "";
    const reason = typeof body?.reason === "string" ? body.reason.trim().slice(0, 300) : "";

    if (!VALID_ACTIONS.has(action)) {
      return Response.json({ error: "Invalid action" }, { status: 400 });
    }

    const [target] = await db.select().from(user).where(eq(user.id, id)).limit(1);
    if (!target) return Response.json({ error: "User not found" }, { status: 404 });

    const targetIsProtected = target.id === admin.user.id || isAdminEmail(target.email);
    if (targetIsProtected && (action === "ban" || action === "restrict" || action === "delete")) {
      return Response.json({ error: "Cannot moderate an admin account" }, { status: 400 });
    }

    const ipAddress = getClientIp(request);
    const beforeSnapshot = {
      name: target.name,
      image: target.image,
      banType: target.banType,
      banReason: target.banReason,
    };

    if (action === "ban") {
      const now = new Date();
      await db.transaction(async (tx) => {
        await tx.update(user).set({
          banType: "full",
          banReason: reason || null,
          bannedAt: now,
          updatedAt: now,
        }).where(eq(user.id, id));
        await tx.delete(sessionTable).where(eq(sessionTable.userId, id));
      });
      await logAdminAction({
        adminUserId: admin.user.id,
        adminEmail: admin.user.email,
        action: "user.ban",
        targetType: "user",
        targetId: id,
        reason: reason || null,
        metadata: { targetEmail: target.email, before: beforeSnapshot, after: { banType: "full", banReason: reason || null } },
        ipAddress,
      });
      return Response.json({ ok: true, banType: "full" });
    }

    if (action === "restrict") {
      const now = new Date();
      await db.update(user).set({
        banType: "restricted",
        banReason: reason || null,
        bannedAt: now,
        updatedAt: now,
      }).where(eq(user.id, id));
      await logAdminAction({
        adminUserId: admin.user.id,
        adminEmail: admin.user.email,
        action: "user.restrict",
        targetType: "user",
        targetId: id,
        reason: reason || null,
        metadata: { targetEmail: target.email, before: beforeSnapshot, after: { banType: "restricted", banReason: reason || null } },
        ipAddress,
      });
      return Response.json({ ok: true, banType: "restricted" });
    }

    if (action === "unban") {
      await db.update(user).set({
        banType: null,
        banReason: null,
        bannedAt: null,
        updatedAt: new Date(),
      }).where(eq(user.id, id));
      await logAdminAction({
        adminUserId: admin.user.id,
        adminEmail: admin.user.email,
        action: "user.unban",
        targetType: "user",
        targetId: id,
        reason: reason || null,
        metadata: { targetEmail: target.email, before: beforeSnapshot, after: { banType: null } },
        ipAddress,
      });
      return Response.json({ ok: true, banType: null });
    }

    if (action === "revoke_sessions") {
      const deleted = await db.delete(sessionTable).where(eq(sessionTable.userId, id)).returning({ id: sessionTable.id });
      await logAdminAction({
        adminUserId: admin.user.id,
        adminEmail: admin.user.email,
        action: "user.revoke_sessions",
        targetType: "user",
        targetId: id,
        reason: reason || null,
        metadata: { targetEmail: target.email, revokedCount: deleted.length },
        ipAddress,
      });
      return Response.json({ ok: true, revokedCount: deleted.length });
    }

    if (action === "reset_profile") {
      await db.update(user).set({
        name: "User",
        image: null,
        updatedAt: new Date(),
      }).where(eq(user.id, id));
      await logAdminAction({
        adminUserId: admin.user.id,
        adminEmail: admin.user.email,
        action: "user.reset_profile",
        targetType: "user",
        targetId: id,
        reason: reason || null,
        metadata: { targetEmail: target.email, before: beforeSnapshot, after: { name: "User", image: null } },
        ipAddress,
      });
      return Response.json({ ok: true });
    }

    if (action === "delete") {
      const confirmEmail = typeof body?.confirmEmail === "string" ? body.confirmEmail.trim().toLowerCase() : "";
      if (!confirmEmail || confirmEmail !== target.email.toLowerCase()) {
        return Response.json({ error: "Confirmation email does not match" }, { status: 400 });
      }
      await db.delete(user).where(eq(user.id, id));
      await logAdminAction({
        adminUserId: admin.user.id,
        adminEmail: admin.user.email,
        action: "user.delete",
        targetType: "user",
        targetId: id,
        reason: reason || null,
        metadata: { targetEmail: target.email, before: beforeSnapshot },
        ipAddress,
      });
      return Response.json({ ok: true, deleted: true });
    }

    return Response.json({ error: "Unsupported action" }, { status: 400 });
  } catch (error) {
    console.error("Admin user action failed:", error);
    return Response.json({ error: "Action failed" }, { status: 500 });
  }
}
