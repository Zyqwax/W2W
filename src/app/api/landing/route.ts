import { NextRequest } from "next/server";

export type LandingMediaItem = {
  id: number;
  mediaType: "movie" | "tv";
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  year: string;
  voteAverage: number;
};

const FALLBACK_ITEMS: Record<"tr" | "en", LandingMediaItem[]> = {
  tr: [
    {
      id: 157336,
      mediaType: "movie",
      title: "Yıldızlararası",
      overview: "İnsanlığın geleceği için zamanın ve uzayın sınırlarını aşan bir keşif yolculuğu.",
      posterPath: null,
      backdropPath: null,
      year: "2014",
      voteAverage: 8.4,
    },
    {
      id: 95396,
      mediaType: "tv",
      title: "Severance",
      overview: "İş ve özel yaşam anıları cerrahi olarak ayrılan çalışanlar, şirketin ardındaki gerçeği sorgulamaya başlar.",
      posterPath: null,
      backdropPath: null,
      year: "2022",
      voteAverage: 8.4,
    },
    {
      id: 693134,
      mediaType: "movie",
      title: "Dune: Çöl Gezegeni Bölüm İki",
      overview: "Paul Atreides, Arrakis çöllerinde Fremen halkıyla birleşerek ailesinin intikamını almaya hazırlanır.",
      posterPath: null,
      backdropPath: null,
      year: "2024",
      voteAverage: 8.2,
    },
    {
      id: 136315,
      mediaType: "tv",
      title: "The Bear",
      overview: "Genç bir şef, ailesinin sandviç dükkânını ayakta tutmak için mutfağı ve ekibini yeniden kurar.",
      posterPath: null,
      backdropPath: null,
      year: "2022",
      voteAverage: 8.3,
    },
    {
      id: 27205,
      mediaType: "movie",
      title: "Başlangıç",
      overview: "Rüyaların içine sızarak fikir çalan bir ekip, bu kez imkânsız görünen bir yerleştirme görevi üstlenir.",
      posterPath: null,
      backdropPath: null,
      year: "2010",
      voteAverage: 8.4,
    },
    {
      id: 94605,
      mediaType: "tv",
      title: "Arcane",
      overview: "Piltover ve Zaun şehirleri arasındaki gerilim tırmanırken iki kız kardeşin yolları ayrılır.",
      posterPath: null,
      backdropPath: null,
      year: "2021",
      voteAverage: 8.8,
    },
    {
      id: 496243,
      mediaType: "movie",
      title: "Parazit",
      overview: "Yoksul bir ailenin zengin bir eve adım adım yerleşmesiyle başlayan gerilim dolu sınıf hikâyesi.",
      posterPath: null,
      backdropPath: null,
      year: "2019",
      voteAverage: 8.5,
    },
    {
      id: 100088,
      mediaType: "tv",
      title: "The Last of Us",
      overview: "Yıkılmış bir dünyada hayatta kalmaya çalışan Joel ve Ellie, kıtayı aşan zorlu bir yolculuğa çıkar.",
      posterPath: null,
      backdropPath: null,
      year: "2023",
      voteAverage: 8.6,
    },
  ],
  en: [
    {
      id: 157336,
      mediaType: "movie",
      title: "Interstellar",
      overview: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
      posterPath: null,
      backdropPath: null,
      year: "2014",
      voteAverage: 8.4,
    },
    {
      id: 95396,
      mediaType: "tv",
      title: "Severance",
      overview: "Mark leads a team of office workers whose memories have been surgically divided between work and personal lives.",
      posterPath: null,
      backdropPath: null,
      year: "2022",
      voteAverage: 8.4,
    },
    {
      id: 693134,
      mediaType: "movie",
      title: "Dune: Part Two",
      overview: "Paul Atreides unites with the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
      posterPath: null,
      backdropPath: null,
      year: "2024",
      voteAverage: 8.2,
    },
    {
      id: 136315,
      mediaType: "tv",
      title: "The Bear",
      overview: "A young chef from the fine dining world returns to Chicago to run his family sandwich shop.",
      posterPath: null,
      backdropPath: null,
      year: "2022",
      voteAverage: 8.3,
    },
    {
      id: 27205,
      mediaType: "movie",
      title: "Inception",
      overview: "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.",
      posterPath: null,
      backdropPath: null,
      year: "2010",
      voteAverage: 8.4,
    },
    {
      id: 94605,
      mediaType: "tv",
      title: "Arcane",
      overview: "Amid the stark discord of twin cities Piltover and Zaun, two sisters fight on rival sides of a war.",
      posterPath: null,
      backdropPath: null,
      year: "2021",
      voteAverage: 8.8,
    },
    {
      id: 496243,
      mediaType: "movie",
      title: "Parasite",
      overview: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
      posterPath: null,
      backdropPath: null,
      year: "2019",
      voteAverage: 8.5,
    },
    {
      id: 100088,
      mediaType: "tv",
      title: "The Last of Us",
      overview: "Twenty years after modern civilization has been destroyed, Joel is hired to smuggle Ellie out of an oppressive quarantine zone.",
      posterPath: null,
      backdropPath: null,
      year: "2023",
      voteAverage: 8.6,
    },
  ],
};

export async function GET(request: NextRequest) {
  const rawLang = request.nextUrl.searchParams.get("lang");
  const lang: "tr" | "en" = rawLang === "en" ? "en" : "tr";
  const tmdbLang = lang === "en" ? "en-US" : "tr-TR";
  const cacheHeaders = {
    "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
  };

  try {
    const key = process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;
    if (!key) {
      return Response.json({ items: FALLBACK_ITEMS[lang], source: "fallback" }, { headers: cacheHeaders });
    }

    const url = new URL("https://api.themoviedb.org/3/trending/all/week");
    url.searchParams.set("api_key", key);
    url.searchParams.set("language", tmdbLang);

    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000),
      next: { revalidate: 3600 },
    });
    if (!response.ok) throw new Error(`TMDB HTTP ${response.status}`);

    const data = await response.json();
    const items: LandingMediaItem[] = (Array.isArray(data?.results) ? data.results : [])
      .filter((entry: any) => (entry.media_type === "movie" || entry.media_type === "tv") && entry.poster_path)
      .slice(0, 18)
      .map((entry: any) => {
        const mediaType: "movie" | "tv" = entry.media_type === "tv" ? "tv" : "movie";
        const date = entry.release_date || entry.first_air_date || "";
        return {
          id: Number(entry.id),
          mediaType,
          title: entry.title || entry.name || entry.original_title || entry.original_name || "",
          overview: entry.overview || "",
          posterPath: entry.poster_path || null,
          backdropPath: entry.backdrop_path || null,
          year: typeof date === "string" ? date.slice(0, 4) : "",
          voteAverage: entry.vote_average ? Math.round(entry.vote_average * 10) / 10 : 0,
        };
      });

    if (items.length === 0) {
      return Response.json({ items: FALLBACK_ITEMS[lang], source: "fallback" }, { headers: cacheHeaders });
    }

    return Response.json({ items, source: "tmdb" }, { headers: cacheHeaders });
  } catch {
    return Response.json({ items: FALLBACK_ITEMS[lang], source: "fallback" }, { headers: cacheHeaders });
  }
}
