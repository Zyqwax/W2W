import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

// A shared database counter applies across serverless instances, not per process.
export async function allowCatalogRequest(userId: string): Promise<boolean> {
  for (const [key, limit] of [["catalog:global", 600], [`catalog:user:${userId}`, 60]] as const) {
    const rows = await db.execute(sql`
      INSERT INTO rate_limits (key, window_start, count) VALUES (${key}, now(), 1)
      ON CONFLICT (key) DO UPDATE SET
        window_start = CASE WHEN rate_limits.window_start < now() - interval '1 minute' THEN now() ELSE rate_limits.window_start END,
        count = CASE WHEN rate_limits.window_start < now() - interval '1 minute' THEN 1 ELSE rate_limits.count + 1 END
      RETURNING count
    `);
    if (Number(rows.rows[0]?.count) > limit) return false;
  }
  return true;
}
