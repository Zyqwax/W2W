import { auth } from "@/lib/auth";
import { rejectIfBanned } from "@/lib/ban";
import { allowCatalogRequest } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const banned = await rejectIfBanned(session.user.id, "any");
  if (banned) return banned;
  if (!await allowCatalogRequest(session.user.id)) return Response.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": "60" } });
  const params = new URL(request.url).searchParams;
  const action = params.get("action");
  const language = params.get("language") || "tr-TR";
  const region = params.get("region") || "TR";
  if (!/^[a-z]{2}-[A-Z]{2}$/.test(language) || !/^[A-Z]{2}$/.test(region)) return Response.json({ error: "Invalid request" }, { status: 400 });
  const path = action === "trending" ? "/3/trending/movie/day" : action === "search" ? "/3/search/movie" : action === "genre" || action === "year" ? "/3/discover/movie" : null;
  if (!path) return Response.json({ error: "Invalid action" }, { status: 400 });
  const query = (params.get("q") || "").trim();
  const filter = params.get("filter") || "";
  if (action === "search" && (!query || query.length > 200)) return Response.json({ error: "Invalid query" }, { status: 400 });
  if (action === "genre" && !/^\d{1,5}$/.test(filter)) return Response.json({ error: "Invalid genre" }, { status: 400 });
  if (action === "year" && !/^\d{4}$/.test(filter)) return Response.json({ error: "Invalid year" }, { status: 400 });
  const key = process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;
  if (!key) return Response.json({ error: "Catalog unavailable" }, { status: 503 });
  const url = new URL(`https://api.themoviedb.org${path}`);
  url.searchParams.set("api_key", key); url.searchParams.set("language", language); url.searchParams.set("region", region);
  if (action === "search") url.searchParams.set("query", query);
  if (action === "genre") url.searchParams.set("with_genres", filter);
  if (action === "year") url.searchParams.set("primary_release_year", filter);
  if (action === "genre" || action === "year") url.searchParams.set("sort_by", "popularity.desc");
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000), next: { revalidate: 3600 } });
    if (!response.ok) throw new Error("Upstream unavailable");
    return Response.json(await response.json());
  } catch { return Response.json({ error: "Catalog unavailable" }, { status: 502 }); }
}
