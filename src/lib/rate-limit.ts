import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

async function consumeRateLimit(key: string, limit: number, windowMinutes: number): Promise<boolean> {
  const interval = `${windowMinutes} minutes`;
  const rows = await db.execute(sql`
    INSERT INTO rate_limits (key, window_start, count) VALUES (${key}, now(), 1)
    ON CONFLICT (key) DO UPDATE SET
      window_start = CASE WHEN rate_limits.window_start < now() - ${interval}::interval THEN now() ELSE rate_limits.window_start END,
      count = CASE WHEN rate_limits.window_start < now() - ${interval}::interval THEN 1 ELSE rate_limits.count + 1 END
    RETURNING count
  `);
  return Number(rows.rows[0]?.count) <= limit;
}

// A shared database counter applies across serverless instances, not per process.
export async function allowCatalogRequest(userId: string): Promise<boolean> {
  for (const [key, limit] of [["catalog:global", 600], [`catalog:user:${userId}`, 60]] as const) {
    if (!await consumeRateLimit(key, limit, 1)) return false;
  }
  return true;
}

/** Allow up to 5 moderation reports per user per 10 minutes. */
export async function allowReportRequest(userId: string): Promise<boolean> {
  return consumeRateLimit(`report:user:${userId}`, 5, 10);
}
