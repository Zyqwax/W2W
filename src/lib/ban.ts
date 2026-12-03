import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { isBlockedByBan } from "@/lib/ban-policy";

/** Fetch current ban status and reason for a user. */
export async function getUserBanState(userId: string) {
  const [row] = await db
    .select({ banType: user.banType, banReason: user.banReason })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  return row ?? null;
}

/** Return a 403 JSON response if the user is blocked in the requested access mode. */
export async function rejectIfBanned(userId: string, mode: "any" | "write"): Promise<Response | null> {
  const state = await getUserBanState(userId);
  if (!isBlockedByBan(state?.banType, mode)) return null;
  const isFull = state?.banType === "full";
  return Response.json(
    {
      error: isFull ? "Account banned" : "Account write access restricted",
      code: isFull ? "BANNED_FULL" : "BANNED_RESTRICTED",
      reason: state?.banReason ?? null,
    },
    { status: 403 },
  );
}
