import type { Movie, ProvidersData } from "@/types";

const TMDB_CACHE_KEY = "w2w_tmdb_cache_v1";
const CACHE_TTL_MS = 30 * 60 * 1000;
const MAX_CACHE_ENTRIES = 500;

type CachedMovieEntry = { expiresAt: number; movie: Movie };
type CachedProvidersEntry = { expiresAt: number; data: ProvidersData | null };

const movieCache = new Map<string, CachedMovieEntry>();
const inFlightMovieRequests = new Map<string, Promise<Movie | null>>();
const providersCache = new Map<string, CachedProvidersEntry>();
let storageHydrated = false;

function hydrateCacheFromStorage() {
  if (storageHydrated || typeof window === "undefined") return;
  storageHydrated = true;
  try {
    const raw = window.localStorage.getItem(TMDB_CACHE_KEY);
    if (!raw) return;
    const entries = JSON.parse(raw);
    if (!Array.isArray(entries)) return;
    const now = Date.now();
    for (const entry of entries) {
      if (
        Array.isArray(entry) &&
        typeof entry[0] === "string" &&
        entry[1] &&
        typeof entry[1].expiresAt === "number" &&
        entry[1].expiresAt > now &&
        entry[1].movie
      ) {
        movieCache.set(entry[0], entry[1]);
      }
    }
  } catch {
    // Ignore corrupt or unavailable storage.
  }
}

function persistCacheToStorage() {
  if (typeof window === "undefined") return;
  try {
    const now = Date.now();
    const entries = [...movieCache.entries()].filter(([, entry]) => entry.expiresAt > now);
    window.localStorage.setItem(TMDB_CACHE_KEY, JSON.stringify(entries.slice(-MAX_CACHE_ENTRIES)));
  } catch {
    // Ignore storage quota or private mode errors.
  }
}

function setCachedMovie(language: string, id: string, movie: Movie) {
  const key = `${language}:${id}`;
  if (movieCache.has(key)) movieCache.delete(key);
  movieCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, movie });
  while (movieCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = movieCache.keys().next().value;
    if (!oldestKey) break;
    movieCache.delete(oldestKey);
  }
}

function getCachedMovie(language: string, id: string): Movie | null {
  hydrateCacheFromStorage();
  const key = `${language}:${id}`;
  const cached = movieCache.get(key);
  if (!cached) return null;
  if (cached.expiresAt <= Date.now()) {
    movieCache.delete(key);
    return null;
  }
  return cached.movie;
}

export function clearMovieCache() {
  movieCache.clear();
  inFlightMovieRequests.clear();
  providersCache.clear();
  storageHydrated = false;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(TMDB_CACHE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
}

export async function fetchAndCacheMovie(
  id: string | number, language = "tr-TR", region = "TR",
  options: { forceRefresh?: boolean } = {},
): Promise<Movie | null> {
  const idStr = String(id);
  if (!options.forceRefresh) {
    const cached = getCachedMovie(language, idStr);
    if (cached) return cached;
  }

  const inFlightKey = `${language}:${region}:${idStr}`;
  if (!options.forceRefresh) {
    const pending = inFlightMovieRequests.get(inFlightKey);
    if (pending) return pending;
  }

  const request = (async () => {
    try {
      const params = new URLSearchParams({ id: idStr, language, region });
      if (options.forceRefresh) params.set("refresh", "1");
      const response = await fetch(`/api/catalog?${params}`);
      if (!response.ok) throw new Error("Failed to load movie");
      const movie: Movie = await response.json();
      if (movie) {
        setCachedMovie(language, idStr, movie);
        persistCacheToStorage();
      }
      return movie;
    } catch (error) {
      console.error("fetchAndCacheMovie error:", error);
      return null;
    } finally {
      if (inFlightMovieRequests.get(inFlightKey) === request) {
        inFlightMovieRequests.delete(inFlightKey);
      }
    }
  })();

  if (!options.forceRefresh) inFlightMovieRequests.set(inFlightKey, request);
  return request;
}

export async function fetchAndCacheMovies(
  ids: Array<string | number>,
  language: string = "tr-TR",
  region: string = "TR",
): Promise<Map<string, Movie>> {
  const uniqueIds = [...new Set(ids.map(String))];
  if (!uniqueIds.length) return new Map();

  hydrateCacheFromStorage();
  const results = new Map<string, Movie>();
  const uncachedIds: string[] = [];

  for (const id of uniqueIds) {
    const cached = getCachedMovie(language, id);
    if (cached) results.set(id, cached);
    else uncachedIds.push(id);
  }

  if (!uncachedIds.length) return results;

  // The batch endpoint contains already cached catalog data. Only missing
  // localizations need the more expensive individual catalog request.
  for (let offset = 0; offset < uncachedIds.length; offset += 200) {
    const chunk = uncachedIds.slice(offset, offset + 200);
    try {
      const response = await fetch("/api/data/movies/batch", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ids: chunk, locale: language }),
      });
      if (!response.ok) throw new Error("Failed to load cached movies");
      const rows = await response.json();
      for (const row of rows) {
        if (row.hasLocalization && row.title) {
          const idStr = String(row.id);
          results.set(idStr, row);
          setCachedMovie(language, idStr, row);
        }
      }
    } catch (error) {
      console.error("Batch movie read error:", error);
    }
    const missing = chunk.filter((id) => !results.has(id));
    const fetched = await Promise.all(missing.map((id) => fetchAndCacheMovie(id, language, region)));
    for (const movie of fetched) {
      if (movie) {
        const idStr = String(movie.id);
        results.set(idStr, movie);
        setCachedMovie(language, idStr, movie);
      }
    }
  }
  persistCacheToStorage();
  return results;
}

export async function fetchWatchProviders(id: string | number, region = "TR"): Promise<ProvidersData | null> {
  const key = `${region}:${String(id)}`;
  const cached = providersCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  try {
    const params = new URLSearchParams({ id: String(id), region, providers: "1" });
    const response = await fetch(`/api/catalog?${params}`);
    if (!response.ok) throw new Error("Failed to load providers");
    const data: ProvidersData | null = await response.json();
    providersCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, data });
    return data;
  } catch (error) {
    console.error("fetchWatchProviders error:", error);
    return null;
  }
}
