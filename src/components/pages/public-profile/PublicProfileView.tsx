"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Film, Tv } from "lucide-react";
import PublicProfileHeader from "@/components/pages/public-profile/PublicProfileHeader";
import PublicStats from "@/components/pages/public-profile/PublicStats";
import CompareMovies from "@/components/pages/public-profile/CompareMovies";
import CompareSeries from "@/components/pages/public-profile/CompareSeries";
import PublicListGrid from "@/components/pages/public-profile/PublicListGrid";
import PublicReviews, { type PublicReviewItem } from "@/components/pages/public-profile/PublicReviews";
import PageLoading from "@/components/ui/PageLoading";
import SeriesCard from "@/components/tv/SeriesCard";
import Skeleton from "@/components/ui/Skeleton";
import {
  sortTvLibrary,
  statusLabel,
  tvStatusColors,
  type TvLibraryItem,
  type TvStatus,
} from "@/lib/tv";

const SERIES_STATUS_ORDER: TvStatus[] = [
  "watching",
  "completed",
  "watchlist",
  "on_hold",
  "dropped",
];

export function PublicProfileLoading() {
  return <PageLoading label="Profil yükleniyor" />;
}

export function PublicProfileNotFound({ t }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg px-6 text-center text-text">
      <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl border border-border bg-surface">
        <Film size={20} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
      </div>
      <h1 className="font-syne text-xl font-medium">{t("publicProfile.notFound")}</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
        {t("publicProfile.notFoundDescription")}
      </p>
      <Link
        href="/search"
        className="mt-6 inline-flex min-h-10 items-center rounded-[10px] border border-border bg-surface px-4 text-sm font-medium text-text transition-colors duration-150 hover:border-accent/50 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {t("publicProfile.backToDiscover")}
      </Link>
    </main>
  );
}

export default function PublicProfileView({
  targetUser,
  isFriend,
  isPreview = false,
  requestStatus,
  targetUid,
  ownerName,
  publicLists,
  publicListMovies,
  reviews = [],
  reviewsLoading = false,
  series = [],
  seriesLoading = false,
  mySeries = [],
  mySeriesLoading = false,
  myMovies,
  moviesLoading,
  language,
  copyingListId,
  copyStatus,
  onBack,
  onToggleFriend,
  onCopyList,
  t,
}: {
  targetUser: any;
  isFriend: boolean;
  isPreview?: boolean;
  requestStatus: string;
  targetUid: string;
  ownerName: string;
  publicLists: any[];
  publicListMovies: Record<string, any[]>;
  reviews?: PublicReviewItem[];
  reviewsLoading?: boolean;
  series?: TvLibraryItem[];
  seriesLoading?: boolean;
  mySeries?: TvLibraryItem[];
  mySeriesLoading?: boolean;
  myMovies: any;
  moviesLoading: boolean;
  language: string;
  copyingListId: string | null;
  copyStatus: { id: string | null; state: string };
  onBack: () => void;
  onToggleFriend: () => void;
  onCopyList: (list: any) => void;
  t: (key: string, values?: Record<string, any>) => string;
}) {
  const [mediaTab, setMediaTab] = useState<"movies" | "series">("movies");
  const [seriesFilter, setSeriesFilter] = useState<"all" | TvStatus>("all");
  const tr = language !== "en";

  const moviesCount = useMemo(() => {
    const ids = new Set<string>();
    for (const list of publicLists) {
      for (const movie of publicListMovies[list.id] || []) {
        ids.add(String(movie.id));
      }
    }
    return ids.size;
  }, [publicLists, publicListMovies]);

  const seriesCounts = useMemo(() => {
    const counts: Record<TvStatus, number> = {
      watching: 0,
      completed: 0,
      watchlist: 0,
      on_hold: 0,
      dropped: 0,
    };
    for (const item of series) {
      if (item.state.status in counts) counts[item.state.status]++;
    }
    return counts;
  }, [series]);

  const visibleSeries = useMemo(
    () =>
      seriesFilter === "all"
        ? sortTvLibrary(series)
        : series.filter((item) => item.state.status === seriesFilter),
    [series, seriesFilter],
  );

  return (
    <main className="min-h-full overflow-hidden bg-bg pb-12 text-text">
      {isPreview && (
        <div className="border-b border-border bg-surface-2 px-4 py-2.5 sm:px-6 md:px-8">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="text-muted">
              {tr ? "Profilini misafir gözüyle görüntülüyorsun" : "Viewing your profile as a guest"}
            </span>
            <Link href="/profile" className="font-medium text-accent hover:underline">
              {tr ? "Profilime dön" : "Back to my profile"}
            </Link>
          </div>
        </div>
      )}
      <PublicProfileHeader
        targetUser={targetUser}
        isFriend={isFriend}
        isPreview={isPreview}
        requestStatus={requestStatus}
        language={language}
        onBack={onBack}
        onToggleFriend={onToggleFriend}
        t={t}
      />
      <PublicStats listMovies={publicListMovies} series={series} language={language} t={t} />

      <section className="mx-auto w-full max-w-5xl px-4 sm:px-6 md:px-8">
        <div
          role="tablist"
          aria-label={tr ? "Medya türü" : "Media type"}
          className="mb-6 flex border-b border-border"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mediaTab === "movies"}
            onClick={() => setMediaTab("movies")}
            className={`inline-flex min-h-11 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors duration-150 ${
              mediaTab === "movies"
                ? "border-accent text-text"
                : "border-transparent text-muted hover:text-text"
            }`}
          >
            <Film size={16} strokeWidth={1.5} className={mediaTab === "movies" ? "text-accent" : "text-muted"} aria-hidden="true" />
            <span>{tr ? "Filmler" : "Films"}</span>
            <span className="font-mono text-xs tabular-nums text-faint">{moviesCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mediaTab === "series"}
            onClick={() => setMediaTab("series")}
            className={`inline-flex min-h-11 items-center gap-2 border-b-2 px-4 text-sm font-medium transition-colors duration-150 ${
              mediaTab === "series"
                ? "border-accent text-text"
                : "border-transparent text-muted hover:text-text"
            }`}
          >
            <Tv size={16} strokeWidth={1.5} className={mediaTab === "series" ? "text-accent" : "text-muted"} aria-hidden="true" />
            <span>{tr ? "Diziler" : "Series"}</span>
            <span className="font-mono text-xs tabular-nums text-faint">{series.length}</span>
          </button>
        </div>

        {mediaTab === "movies" ? (
          <>
            {!isPreview && (
              <CompareMovies
                ownerName={ownerName}
                publicLists={publicLists}
                publicListMovies={publicListMovies}
                myMovies={myMovies}
                moviesLoading={moviesLoading}
                language={language}
                t={t}
              />
            )}
            <PublicListGrid
              targetUid={targetUid}
              ownerName={ownerName}
              publicLists={publicLists}
              publicListMovies={publicListMovies}
              onCopyList={onCopyList}
              copyingListId={copyingListId}
              copyStatus={copyStatus}
              language={language}
              t={t}
            />
            <PublicReviews
              targetUid={targetUid}
              ownerName={ownerName}
              items={reviews}
              loading={reviewsLoading}
              isPreview={isPreview}
              language={language}
            />
          </>
        ) : (
          <>
            {!isPreview && (
              <CompareSeries
                ownerName={ownerName}
                theirSeries={series}
                mySeries={mySeries}
                loading={seriesLoading || mySeriesLoading}
                language={language}
                t={t}
              />
            )}
            <section aria-label={tr ? "Dizi kütüphanesi" : "Series library"}>
            <div className="mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {(["all", ...SERIES_STATUS_ORDER] as const).map((s) => {
                const active = s === seriesFilter;
                const activeClass =
                  s === "all" ? "border-text bg-text text-bg" : tvStatusColors[s].active;
                const count = s === "all" ? series.length : seriesCounts[s];
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSeriesFilter(s)}
                    className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-[10px] border px-3.5 text-sm font-medium transition-colors duration-150 ${
                      active ? activeClass : "border-border text-muted hover:text-text"
                    }`}
                  >
                    {s !== "all" && !active && (
                      <span className={`h-2 w-2 rounded-full ${tvStatusColors[s].dot}`} aria-hidden="true" />
                    )}
                    <span>{s === "all" ? (tr ? "Tümü" : "All") : statusLabel(s, tr)}</span>
                    <span className={`font-mono text-xs tabular-nums ${active ? "text-bg/80" : "text-faint"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {seriesLoading ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4" aria-busy="true">
                {Array.from({ length: 4 }, (_, index) => (
                  <div key={index} className="space-y-3">
                    <Skeleton className="aspect-[2/3] rounded-xl" height="auto" />
                    <Skeleton width="75%" height="0.9rem" rounded="sm" />
                    <Skeleton width="45%" height="0.7rem" rounded="sm" />
                  </div>
                ))}
              </div>
            ) : visibleSeries.length ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4">
                {visibleSeries.map((item) => (
                  <SeriesCard
                    key={item.series.id}
                    show={item.series}
                    status={item.state.status}
                    watchedCount={item.watchedCount}
                    tr={tr}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
                <Tv size={20} strokeWidth={1.5} className="mx-auto mb-3 text-muted" aria-hidden="true" />
                <p className="text-sm font-medium text-text">
                  {tr ? "Bu kategoride dizi bulunmuyor" : "No series in this category"}
                </p>
              </div>
            )}
          </section>
          </>
        )}
      </section>
    </main>
  );
}
