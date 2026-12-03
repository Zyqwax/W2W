import { and, eq, or } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { rejectIfBanned } from "@/lib/ban";
import { db } from "@/lib/db";
import { friendRequests, friends, user } from "@/lib/db/schema";
import { rejectUnsafeWrite } from "@/lib/request-security";

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const banned = await rejectIfBanned(session.user.id, "any");
  if (banned) return banned;
  const uid = session.user.id;
  const rows = await db.select().from(friendRequests).where(or(eq(friendRequests.senderId, uid), eq(friendRequests.recipientId, uid)));
  const incoming = await Promise.all(rows.filter((row) => row.recipientId === uid).map(async (row) => {
    const [profile] = await db.select({ id: user.id, name: user.name }).from(user).where(eq(user.id, row.senderId)).limit(1);
    return { senderId: row.senderId, name: profile?.name || "User" };
  }));
  return Response.json({ incoming, outgoing: rows.filter((row) => row.senderId === uid).map((row) => row.recipientId) });
}

export async function POST(request: Request) {
  const rejected = rejectUnsafeWrite(request); if (rejected) return rejected;
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const banned = await rejectIfBanned(session.user.id, "write");
  if (banned) return banned;
  try {
    const body = await request.json();
    const uid = session.user.id;
    const target = typeof body.userId === "string" ? body.userId : "";
    if (!target || target.length > 200 || target === uid) return Response.json({ error: "Invalid user" }, { status: 400 });
    if (body.action === "send") {
      const [targetUser] = await db.select({ id: user.id }).from(user).where(eq(user.id, target)).limit(1);
      if (!targetUser) return Response.json({ error: "Not found" }, { status: 404 });
      const [alreadyFriend] = await db.select().from(friends).where(and(eq(friends.userId, uid), eq(friends.friendUserId, target))).limit(1);
      if (alreadyFriend) return Response.json({ status: "friends" });
      const [incoming] = await db.select().from(friendRequests).where(and(eq(friendRequests.senderId, target), eq(friendRequests.recipientId, uid))).limit(1);
      if (incoming) return Response.json({ status: "incoming" });
      await db.insert(friendRequests).values({ senderId: uid, recipientId: target }).onConflictDoNothing();
      return Response.json({ status: "outgoing" });
    }
    if (body.action === "accept") {
      const accepted = await db.transaction(async (tx) => {
        const deleted = await tx.delete(friendRequests).where(and(eq(friendRequests.senderId, target), eq(friendRequests.recipientId, uid))).returning();
        if (!deleted.length) return false;
        await tx.insert(friends).values([{ userId: uid, friendUserId: target }, { userId: target, friendUserId: uid }]).onConflictDoNothing();
        await tx.delete(friendRequests).where(and(eq(friendRequests.senderId, uid), eq(friendRequests.recipientId, target)));
        return true;
      });
      return accepted ? Response.json({ status: "friends" }) : Response.json({ error: "Request not found" }, { status: 404 });
    }
    if (body.action === "reject" || body.action === "cancel") {
      await db.delete(friendRequests).where(and(eq(friendRequests.senderId, body.action === "reject" ? target : uid), eq(friendRequests.recipientId, body.action === "reject" ? uid : target)));
      return Response.json({ status: "none" });
    }
    return Response.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) { console.error("Friend request failed:", error); return Response.json({ error: "Request failed" }, { status: 500 }); }
}
