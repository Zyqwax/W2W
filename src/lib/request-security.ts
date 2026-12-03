// Browser writes must originate from the configured application, not a sibling site.
export function rejectUnsafeWrite(request: Request): Response | null {
  const origin = request.headers.get("origin");
  const configured = process.env.BETTER_AUTH_URL;
  let allowed: string;
  try { allowed = new URL(configured || request.url).origin; } catch { return Response.json({ error: "Invalid server origin" }, { status: 500 }); }
  if (!origin || origin !== allowed || request.headers.get("sec-fetch-site") === "cross-site") return Response.json({ error: "Forbidden origin" }, { status: 403 });
  if (request.method !== "DELETE" && request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return Response.json({ error: "JSON required" }, { status: 415 });
  return null;
}
