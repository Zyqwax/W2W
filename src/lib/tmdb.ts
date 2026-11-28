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
  const results = await Promise.all(uniqueIds.map((id) => fetchAndCacheMovie(id, language, region)));
  return new Map(results.filter((movie): movie is Movie => Boolean(movie)).map((movie) => [String(movie.id), movie]));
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
