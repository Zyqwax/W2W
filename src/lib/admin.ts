import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { adminAuditLogs, user } from "@/lib/db/schema";
import { isAdminEmail } from "@/lib/admin-emails";

export { isAdminEmail };

/** Extract client IP address from proxy headers, capped to 100 chars. */
export function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  const candidate = forwarded ? forwarded.split(",")[0] : request.headers.get("x-real-ip");
  const trimmed = candidate?.trim();
  return trimmed ? trimmed.slice(0, 100) : null;
}

/** Verify the caller is an authenticated, non-banned admin user. */
export async function requireAdmin(headers: Headers) {
  const session = await auth.api.getSession({ headers });
  if (!session?.user?.id || !isAdminEmail(session.user.email)) return null;
  const [dbUser] = await db
    .select()
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);
  if (!dbUser || !isAdminEmail(dbUser.email) || dbUser.banType === "full") return null;
  return { session, user: dbUser };
}

export interface AdminAuditInput {
  adminUserId: string | null;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  reason?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}

/** Append an immutable admin audit log entry. */
export async function logAdminAction(input: AdminAuditInput) {
  await db.insert(adminAuditLogs).values({
    id: crypto.randomUUID(),
    adminUserId: input.adminUserId,
    adminEmail: input.adminEmail,
    action: input.action,
    targetType: input.targetType,
    targetId: input.targetId,
    reason: input.reason ?? null,
    metadata: input.metadata ?? {},
    ipAddress: input.ipAddress ?? null,
  });
}
