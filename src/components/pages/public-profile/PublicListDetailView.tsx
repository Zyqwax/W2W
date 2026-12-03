"use client";

import { useMemo, useState } from "react";
import ListSortSelect from "@/components/pages/list-detail/ListSortSelect";
import { sortListItems, type ListSort } from "@/lib/list-sort";
import SeriesCard from "@/components/tv/SeriesCard";
import Link from "next/link";
import { ArrowLeft, Flag, Globe2 } from "lucide-react";
import Badge from "@/components/ui/Badge";
import ReportModal from "@/components/ReportModal";
import ListMovieGrid from "@/components/pages/list-detail/ListMovieGrid";

function listTitle(list, ownerName, t) {
  if (list.id === "wishlist") return `${ownerName || "User"}'s Wishlist`;
  if (list.id === "watched") return `${ownerName || "User"}'s Watched`;
  return list.name || t("lists.customHelp");
}

export default function PublicListDetailView({
  targetUid,
  ownerName,
  list,
  movies,
  series = [],
  language,
  t,
}) {
  const title = listTitle(list, ownerName, t);
  const [sort, setSort] = useState<ListSort>("default");
  const [reportOpen, setReportOpen] = useState(false);
  const movieOnly = series.length === 0;
  const effectiveSort = !movieOnly && sort.startsWith("release-") ? "default" : sort;
  const sortedMovies = useMemo(() => sortListItems(movies, effectiveSort, language), [movies, effectiveSort, language]);
  const sortedSeries = useMemo(() => sortListItems(series.map((item) => ({ ...item, name: item.series.name })), effectiveSort, language), [series, effectiveSort, language]);

  return (
    <main className="mx-auto min-h-full max-w-7xl px-4 pb-24 pt-8 text-text md:px-8 md:pt-12">
      <Link
        href={`/u/${targetUid}`}
        className="mb-8 inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-md)] px-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        {t("common.back")}
      </Link>

      <header className="mb-8 border-b border-border pb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-2 text-sm font-medium text-accent">
              {t("lists.public")}
            </p>
            <h1 className="font-syne text-3xl font-bold text-text md:text-4xl">
              {title}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            aria-label={language === "tr" ? "Listeyi bildir" : "Report list"}
            title={language === "tr" ? "Listeyi bildir" : "Report list"}
            className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-[10px] border border-border bg-surface text-muted transition-colors duration-150 hover:border-danger/50 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Flag size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted">
          <span>
            {movies.length + series.length}{" "}
            {language === "tr" ? "içerik" : "items"}
          </span>
          <Badge tone="accent">
            <Globe2 size={14} aria-hidden="true" />
            {t("lists.public")}
          </Badge>
        </div>
      </header>
      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="list"
        targetId={`${targetUid}:${list.id}`}
        targetLabel={title}
        language={language}
      />

      <ListSortSelect value={effectiveSort} onChange={setSort} language={language} movieOnly={movieOnly} />
      {(movies.length > 0 || !series.length) && (
        <ListMovieGrid
          movies={sortedMovies}
          language={language}
          ownerWatchedLabel={`${ownerName || "Arkadaş"} izledi`}
          viewerWatchedLabel="Sen izledin"
          viewerListLabel="Senin listende"
          watchedLabel={t("profile.watched")}
          t={t}
          isWatchedList={list.id === "watched"}
          groupByWatchedMonth={effectiveSort === "default"}
        />
      )}
      {series.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-5 text-xl font-bold">
            {language === "tr" ? "Diziler" : "Series"}
          </h2>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {sortedSeries.map(({ series: show }) => (
              <SeriesCard key={show.id} show={show} tr={language === "tr"} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
