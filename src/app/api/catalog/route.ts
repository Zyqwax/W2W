import { auth } from "@/lib/auth";
import { rejectIfBanned } from "@/lib/ban";
import { allowCatalogRequest } from "@/lib/rate-limit";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { movies, movieLocalizations, movieProviders } from "@/lib/db/schema";
import { safeProviderUrl } from "@/lib/provider-url";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const banned = await rejectIfBanned(session.user.id, "any");
  if (banned) return banned;
  if (!await allowCatalogRequest(session.user.id)) return Response.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": "60" } });
  const id = request.nextUrl.searchParams.get("id") || "";
  const language = request.nextUrl.searchParams.get("language") || "tr-TR";
  const region = request.nextUrl.searchParams.get("region") || "TR";
  const providers = request.nextUrl.searchParams.get("providers") === "1";
  const refresh = request.nextUrl.searchParams.get("refresh") === "1";
  if (!/^\d{1,12}$/.test(id) || !/^[a-z]{2}-[A-Z]{2}$/.test(language) || !/^[A-Z]{2}$/.test(region)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  try {
    const key = process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;
    if (!key) throw new Error("TMDB not configured");
    const url = new URL(`https://api.themoviedb.org/3/movie/${id}${providers ? "/watch/providers" : ""}`);
    url.searchParams.set("api_key", key);
    if (!providers) {
      url.searchParams.set("language", language);
      url.searchParams.set("region", region);
      url.searchParams.set("append_to_response", "videos,credits");
    }
    const response = await fetch(url, { signal: AbortSignal.timeout(15000), ...(refresh ? { cache: "no-store" as const } : { next: { revalidate: 3600 } }) });
    if (!response.ok) throw new Error("TMDB unavailable");
    const data = await response.json();
    if (providers) {
      const source = data.results?.[region];
      if (!source) return Response.json(null);
      const normalize = (type: string) => (Array.isArray(source[type]) ? source[type] : []).map((p: any) => ({ id: p.provider_id, name: p.provider_name, logoPath: p.logo_path || null, priority: p.display_priority ?? null }));
      const values = { movieId: id, region, link: safeProviderUrl(source.link), flatrate: normalize("flatrate"), free: normalize("free"), ads: normalize("ads"), rent: normalize("rent"), buy: normalize("buy"), updatedAt: new Date() };
      await db.insert(movies).values({ id }).onConflictDoNothing();
      await db.insert(movieProviders).values(values).onConflictDoUpdate({ target: [movieProviders.movieId, movieProviders.region], set: values });
      return Response.json(values);
    }
    const movie = { id, originalTitle: data.original_title || null, originalLanguage: data.original_language || null, posterPath: data.poster_path || null, backdropPath: data.backdrop_path || null, releaseDate: data.release_date || null, runtime: data.runtime ?? null, voteAverage: data.vote_average ? Math.round(data.vote_average * 10) / 10 : null, voteCount: data.vote_count || 0, updatedAt: new Date() };
    const localization = { movieId: id, locale: language, title: data.title || data.original_title || "", overview: data.overview || "", tagline: data.tagline || "", genres: (data.genres || []).map((genre: any) => genre.name), trailer: data.videos?.results?.find((video: any) => video.type === "Trailer" && video.site === "YouTube")?.key || null, cast: (data.credits?.cast || []).slice(0, 5).map((person: any) => ({ name: person.name, character: person.character, profilePath: person.profile_path })), updatedAt: new Date() };
    await db.transaction(async (tx) => {
      await tx.insert(movies).values(movie).onConflictDoUpdate({ target: movies.id, set: movie });
      await tx.insert(movieLocalizations).values(localization).onConflictDoUpdate({ target: [movieLocalizations.movieId, movieLocalizations.locale], set: localization });
    });
    return Response.json({ ...movie, ...localization, id });
  } catch (error) {
    console.error("Catalog unavailable:", error);
    return Response.json({ error: "Catalog unavailable" }, { status: 502 });
  }
}
