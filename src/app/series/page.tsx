"use client";
/* Resource changes reset loading state before starting cancellable requests. */
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Compass, Search, Tv, Play } from "lucide-react";
import ContinueWatching from "@/components/tv/ContinueWatching";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import SeriesCard from "@/components/tv/SeriesCard";
import {
  sortTvLibrary,
  statusLabel,
  tvStatusColors,
  tvStatuses,
  tvRequest,
  type TvLibraryItem,
  type TvShow,
} from "@/lib/tv";

const TV_GENRES = [
  { id: "10759", tr: "Aksiyon & Macera", en: "Action & Adventure" },
  { id: "35", tr: "Komedi", en: "Comedy" },
  { id: "18", tr: "Dram", en: "Drama" },
  { id: "80", tr: "Suç", en: "Crime" },
  { id: "9648", tr: "Gizem", en: "Mystery" },
  { id: "10765", tr: "Bilim Kurgu & Fantazi", en: "Sci-Fi & Fantasy" },
  { id: "16", tr: "Animasyon", en: "Animation" },
] as const;
const BROWSE_YEARS = Array.from({ length: 7 }, (_, i) =>
  String(new Date().getFullYear() - i),
);
type DiscoverFilter =
  | { action: "trending" }
  | { action: "top_rated" }
  | { action: "genre"; filter: string }
  | { action: "year"; filter: string };

export default function TvPage() {
  const { user, loading, language } = useAuth();
  const tr = language === "tr";
  const router = useRouter();
  const [library, setLibrary] = useState<TvLibraryItem[]>([]);
  const [pending, setPending] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TvShow[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [filter, setFilter] = useState("all");
  const [discover, setDiscover] = useState<DiscoverFilter>({ action: "trending" });
  const [discoverShows, setDiscoverShows] = useState<TvShow[]>([]);
  const [discoverLoading, setDiscoverLoading] = useState(true);
  const [discoverError, setDiscoverError] = useState("");
  const [discoverRetry, setDiscoverRetry] = useState(0);
  const searchAbort = useRef<AbortController | null>(null);
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);
  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    setPending(true);
    setError("");
    tvRequest<TvLibraryItem[]>({ action: "library" }, controller.signal)
      .then(setLibrary)
      .catch(() => {
        if (!controller.signal.aborted)
          setError(tr ? "Diziler yüklenemedi." : "Could not load series.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setPending(false);
      });
    return () => controller.abort();
  }, [user, tr, retry]);
  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    setDiscoverLoading(true);
    setDiscoverError("");
    const params: Record<string, string> = { action: discover.action, language };
    if ("filter" in discover) params.filter = discover.filter;
    tvRequest<{ results: TvShow[] }>(params, controller.signal)
      .then((data) => setDiscoverShows((data.results || []).slice(0, 10)))
      .catch(() => {
        if (!controller.signal.aborted)
          setDiscoverError(
            tr ? "Öneriler yüklenemedi." : "Could not load discover series.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setDiscoverLoading(false);
      });
    return () => controller.abort();
  }, [user, language, tr, discover, discoverRetry]);
  useEffect(() => () => searchAbort.current?.abort(), []);
  async function search(e: React.FormEvent) {
    e.preventDefault();
    searchAbort.current?.abort();
    if (!query.trim()) {
      setResults(null);
      setSearching(false);
      return;
    }
    const controller = new AbortController();
    searchAbort.current = controller;
    setSearching(true);
    setSearchError("");
    try {
      const data = await tvRequest<{ results: TvShow[] }>(
        { action: "search", q: query.trim(), language },
        controller.signal,
      );
      setResults(data.results);
    } catch {
      if (!controller.signal.aborted)
        setSearchError(
          tr ? "Arama başarısız. Yeniden dene." : "Search failed. Try again.",
        );
    } finally {
      if (!controller.signal.aborted) setSearching(false);
    }
  }
  const watching = library.filter((x) => x.state.status === "watching");
  const libraryStatus = new Map(
    library.map((x) => [String(x.series.id), x.state.status]),
  );
  const visible =
    filter === "all"
      ? sortTvLibrary(library)
      : library.filter((x) => x.state.status === filter);
  if (!user) return null;
  const grid = (items: TvLibraryItem[]) => (
    <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-5">
      {items.map((x) => (
        <SeriesCard
          key={x.series.id}
          show={x.series}
          status={x.state.status}
          watchedCount={x.watchedCount}
          tr={tr}
        />
      ))}
    </div>
  );
  return (
    <main className="mx-auto max-w-[1320px] space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <p className="mb-2 text-xs font-medium text-accent">
          {tr
            ? "Bölüm bölüm, senin ritminde"
            : "Episode by episode, at your pace"}
        </p>
        <h1 className="text-3xl font-medium tracking-tight sm:text-5xl">
          {tr ? "Dizi dünyan" : "Your series world"}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
          {tr
            ? "Kaldığın yerden devam et, yeni hikâyeler keşfet ve izlediğin bölümleri takip et"
            : "Pick up where you left off, discover new stories and track every episode"}
        </p>
        <form
          onSubmit={search}
          role="search"
          className="mt-6 flex max-w-2xl gap-2"
        >
          <label className="flex min-w-0 flex-1 items-center gap-3 rounded-[10px] border border-border bg-bg px-3.5">
            <Search size={16} strokeWidth={1.5} className="shrink-0 text-muted" />
            <input
              aria-label={tr ? "Dizi ara" : "Search series"}
              type="search"
              maxLength={200}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tr
                  ? "Dizi ara"
                  : "Search series"
              }
              className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-faint"
            />
          </label>
          <Button type="submit" loading={searching}>
            {tr ? "Ara" : "Search"}
          </Button>
        </form>
      </header>
      {searchError && (
        <p role="alert" className="text-danger">
          {searchError}
        </p>
      )}
      {results !== null && (
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-medium">
              {tr ? "Arama sonuçları" : "Search results"}
            </h2>
            <Button
              variant="ghost"
              onClick={() => {
                setResults(null);
                setQuery("");
              }}
            >
              {tr ? "Kapat" : "Close"}
            </Button>
          </div>
          {!results.length ? (
            <p
              role="status"
              className="rounded-2xl border border-border p-8 text-muted"
            >
              {tr
                ? "Dizi bulunamadı. Başka bir isimle ara."
                : "No series found. Try another name."}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-5">
              {results.map((show) => (
                <SeriesCard key={show.id} show={show} tr={tr} />
              ))}
            </div>
          )}
        </section>
      )}
      {!pending && watching.length > 0 && (
        <section>
          <h2 className="mb-5 flex items-center gap-2 text-xl font-medium">
            <Play size={16} strokeWidth={1.5} className="text-muted" />
            {tr ? "İzlemeye devam et" : "Continue watching"}
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-3">
            {watching.slice(0, 8).map((x) => (
              <ContinueWatching
                key={x.series.id}
                item={x}
                language={language}
              />
            ))}
          </div>
        </section>
      )}
      <section>
        <div className="mb-5 flex items-center gap-2">
          <Tv size={16} strokeWidth={1.5} className="text-muted" />
          <h2 className="text-2xl font-medium">
            {tr ? "Kütüphanem" : "My library"}
          </h2>
          <span className="font-mono text-xs tabular-nums text-faint">{library.length}</span>
        </div>
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {(["all", ...tvStatuses] as const).map((s) => {
            const active = s === filter;
            const activeClass = s === "all" ? "border-text bg-text text-bg" : tvStatusColors[s].active;
            return (
              <button
                key={s}
                aria-pressed={active}
                onClick={() => setFilter(s)}
                className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-[10px] border px-4 text-sm font-medium transition-colors duration-150 ${active ? activeClass : "border-border text-muted hover:text-text"}`}
              >
                {s !== "all" && !active && (
                  <span className={`h-2 w-2 rounded-full ${tvStatusColors[s].dot}`} aria-hidden="true" />
                )}
                {s === "all" ? (tr ? "Tümü" : "All") : statusLabel(s, tr)}
              </button>
            );
          })}
        </div>
        {pending ? (
          <div
            aria-busy="true"
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5"
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} height="16rem" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="rounded-2xl border border-danger/30 p-6">
            <p className="mb-3 text-danger">{error}</p>
            <Button variant="ghost" onClick={() => setRetry((x) => x + 1)}>
              {tr ? "Yeniden dene" : "Retry"}
            </Button>
          </div>
        ) : visible.length ? (
          grid(visible)
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <Tv size={24} strokeWidth={1.5} className="mx-auto mb-4 text-muted" />
            <h3 className="text-xl font-medium">
              {tr ? "Yeni bir hikâyeye yer var" : "Room for a new story"}
            </h3>
            <p className="mt-2 text-sm text-muted">
              {tr
                ? "Bu görünümde dizi yok. Yukarıdan ara veya başka bir filtre seç."
                : "No series in this view. Search above or choose another filter."}
            </p>
          </div>
        )}
      </section>
      {results === null && (
        <section aria-labelledby="series-discover-title">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Compass size={16} strokeWidth={1.5} className="text-accent" />
                <h2 id="series-discover-title" className="text-2xl font-medium">
                  {discover.action === "trending"
                    ? tr
                      ? "Rağbetteki diziler"
                      : "Trending series"
                    : discover.action === "top_rated"
                      ? tr
                        ? "En beğenilen diziler"
                        : "Top rated series"
                      : discover.action === "genre"
                        ? TV_GENRES.find((g) => g.id === discover.filter)?.[
                            tr ? "tr" : "en"
                          ] || (tr ? "Dizileri keşfet" : "Discover series")
                        : discover.filter}
                </h2>
              </div>
              <p className="mt-1 text-xs text-muted">
                {tr
                  ? "Yeni bir diziye başlamak için tür veya yıla göre keşfet"
                  : "Browse trending picks, top rated shows, genres, or release year"}
              </p>
            </div>
          </div>
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {(
                [
                  { action: "trending", label: tr ? "Rağbette" : "Trending" },
                  {
                    action: "top_rated",
                    label: tr ? "En beğenilenler" : "Top rated",
                  },
                ] as const
              ).map((tab) => {
                const active = discover.action === tab.action;
                return (
                  <button
                    key={tab.action}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDiscover({ action: tab.action })}
                    className={`min-h-10 shrink-0 rounded-[10px] border px-4 text-sm font-medium transition-colors duration-150 ${active ? "border-accent bg-accent text-bg" : "border-border bg-surface text-muted hover:border-accent/40 hover:text-text"}`}
                  >
                    {tab.label}
                  </button>
                );
              })}
              {TV_GENRES.map((genre) => {
                const active =
                  discover.action === "genre" && discover.filter === genre.id;
                return (
                  <button
                    key={genre.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setDiscover({ action: "genre", filter: genre.id })
                    }
                    className={`min-h-10 shrink-0 rounded-[10px] border px-4 text-sm font-medium transition-colors duration-150 ${active ? "border-accent bg-accent text-bg" : "border-border bg-surface text-muted hover:border-accent/40 hover:text-text"}`}
                  >
                    {tr ? genre.tr : genre.en}
                  </button>
                );
              })}
            </div>
            <label className="sr-only" htmlFor="series-discover-year">
              {tr ? "Yıla göre keşfet" : "Browse by year"}
            </label>
            <select
              id="series-discover-year"
              value={discover.action === "year" ? discover.filter : ""}
              onChange={(e) =>
                setDiscover(
                  e.target.value
                    ? { action: "year", filter: e.target.value }
                    : { action: "trending" },
                )
              }
              className="min-h-10 rounded-[10px] border border-border bg-surface px-3.5 font-mono text-sm tabular-nums text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            >
              <option value="">{tr ? "Yıl" : "Year"}</option>
              {BROWSE_YEARS.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
          {discoverLoading ? (
            <div
              aria-busy="true"
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5"
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} height="16rem" />
              ))}
            </div>
          ) : discoverError ? (
            <div role="alert" className="rounded-2xl border border-danger/30 p-6">
              <p className="mb-3 text-danger">{discoverError}</p>
              <Button
                variant="ghost"
                onClick={() => setDiscoverRetry((x) => x + 1)}
              >
                {tr ? "Yeniden dene" : "Retry"}
              </Button>
            </div>
          ) : discoverShows.length ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-5">
              {discoverShows.map((show) => (
                <SeriesCard
                  key={show.id}
                  show={show}
                  status={libraryStatus.get(String(show.id))}
                  tr={tr}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
              {tr ? "Bu filtrede dizi bulunamadı." : "No series found for this filter."}
            </p>
          )}
        </section>
      )}
      <p className="text-xs text-muted">
        {tr ? "Dizi bilgileri" : "Series data"}:{" "}
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          TMDB
        </a>
      </p>
    </main>
  );
}
