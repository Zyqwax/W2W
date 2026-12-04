import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";

async function recordLoginEvent(input: {
  userId?: string | null;
  email?: string | null;
  event: "login_success" | "login_blocked" | "signup";
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  try {
    await db.insert(schema.loginLogs).values({
      id: crypto.randomUUID(),
      userId: input.userId ?? null,
      email: input.email ?? null,
      event: input.event,
      ipAddress: input.ipAddress ? input.ipAddress.slice(0, 100) : null,
      userAgent: input.userAgent ? input.userAgent.slice(0, 300) : null,
    });
  } catch (error) {
    console.error("Failed to record login event:", error);
  }
}

export const auth = betterAuth({
  appName: "SHADE",
  database: drizzleAdapter(db, { provider: "pg", schema }),
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [process.env.BETTER_AUTH_URL || "http://localhost:3000"],
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (createdUser, context) => {
          const headers = context?.headers;
          const forwarded = headers?.get("x-forwarded-for");
          const ipAddress = (forwarded ? forwarded.split(",")[0] : headers?.get("x-real-ip"))?.trim() || null;
          const userAgent = headers?.get("user-agent") || null;
          await recordLoginEvent({
            userId: createdUser.id,
            email: createdUser.email,
            event: "signup",
            ipAddress,
            userAgent,
          });
        },
      },
    },
    session: {
      create: {
        before: async (sessionData) => {
          const [row] = await db
            .select({ banType: schema.user.banType, email: schema.user.email })
            .from(schema.user)
            .where(eq(schema.user.id, sessionData.userId))
            .limit(1);
          if (row?.banType === "full") {
            await recordLoginEvent({
              userId: sessionData.userId,
              email: row.email,
              event: "login_blocked",
              ipAddress: sessionData.ipAddress ?? null,
              userAgent: sessionData.userAgent ?? null,
            });
            return false;
          }
        },
        after: async (sessionData) => {
          const [row] = await db
            .select({ email: schema.user.email })
            .from(schema.user)
            .where(eq(schema.user.id, sessionData.userId))
            .limit(1);
          await recordLoginEvent({
            userId: sessionData.userId,
            email: row?.email ?? null,
            event: "login_success",
            ipAddress: sessionData.ipAddress ?? null,
            userAgent: sessionData.userAgent ?? null,
          });
        },
      },
    },
  },
});
