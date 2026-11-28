import type { Movie, ProvidersData } from "@/types";

export async function fetchAndCacheMovie(
  id: string | number, language = "tr-TR", region = "TR",
  options: { forceRefresh?: boolean } = {},
): Promise<Movie | null> {
  try {
    const params = new URLSearchParams({ id: String(id), language, region });
    if (options.forceRefresh) params.set("refresh", "1");
    const response = await fetch(`/api/catalog?${params}`);
    if (!response.ok) throw new Error("Failed to load movie");
    return await response.json();
  } catch (error) {
    console.error("fetchAndCacheMovie error:", error);
    return null;
  }
}

export async function fetchAndCacheMovies(
  ids: Array<string | number>,
  language: string = "tr-TR",
  region: string = "TR",
): Promise<Map<string, Movie>> {
  const uniqueIds = [...new Set(ids.map(String))];
  if (!uniqueIds.length) return new Map();
  const results = new Map<string, Movie>();
  // The batch endpoint contains already cached catalog data. Only missing
  // localizations need the more expensive individual catalog request.
  for (let offset = 0; offset < uniqueIds.length; offset += 200) {
    const chunk = uniqueIds.slice(offset, offset + 200);
    try {
      const response = await fetch("/api/data/movies/batch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ids: chunk, locale: language }),
      });
      if (!response.ok) throw new Error("Failed to load cached movies");
      const rows = await response.json();
      for (const row of rows) {
        if (row.hasLocalization && row.title) results.set(String(row.id), row);
      }
    } catch (error) {
      console.error("Batch movie read error:", error);
    }
    const missing = chunk.filter((id) => !results.has(id));
    const fetched = await Promise.all(missing.map((id) => fetchAndCacheMovie(id, language, region)));
    for (const movie of fetched) if (movie) results.set(String(movie.id), movie);
  }
  return results;
}

export async function fetchWatchProviders(id: string | number, region = "TR"): Promise<ProvidersData | null> {
  try {
    const params = new URLSearchParams({ id: String(id), region, providers: "1" });
    const response = await fetch(`/api/catalog?${params}`);
    if (!response.ok) throw new Error("Failed to load providers");
    return await response.json();
  } catch (error) {
    console.error("fetchWatchProviders error:", error);
    return null;
  }
}
