"use client";

import { useMemo, useState } from "react";
import HorizontalMovieRail from "@/components/HorizontalMovieRail";
import SeriesCard from "@/components/tv/SeriesCard";
import { compareWatchedSeries, type TvLibraryItem } from "@/lib/tv";

type CompareTab = "common" | "mine" | "theirs";

export default function CompareSeries({
  ownerName,
  theirSeries,
  mySeries,
  loading,
  language,
  t,
}: {
  ownerName: string;
  theirSeries: TvLibraryItem[];
  mySeries: TvLibraryItem[];
  loading: boolean;
  language: string;
  t: (key: string, values?: Record<string, any>) => string;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<CompareTab>("common");
  const en = String(language || "").startsWith("en");

  const groups = useMemo(
    () => compareWatchedSeries(mySeries || [], theirSeries || []),
    [mySeries, theirSeries],
  );

  const tabs: { id: CompareTab; label: string }[] = [
    { id: "common", label: en ? "Both watched" : "İkiniz de izlediniz" },
    { id: "mine", label: en ? "Only you watched" : "Sadece sen izledin" },
    { id: "theirs", label: en ? "Only they watched" : "Sadece o izledi" },
  ];

  return (
    <section
      className="mb-8 rounded-xl border border-border bg-surface p-5"
      aria-label={en ? "Compare series" : "Dizileri karşılaştır"}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium text-text">
            {en ? "Compare watched series" : "İzlenen dizileri karşılaştır"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {en
              ? `See what you and ${ownerName} have watched`
              : `Senin ve ${ownerName} adlı kişinin izlediklerini gör`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="min-h-10 rounded-[10px] bg-accent px-4 text-sm font-medium text-bg transition-[filter] duration-150 hover:brightness-110"
        >
          {open ? (en ? "Close" : "Kapat") : en ? "Compare" : "Karşılaştır"}
        </button>
      </div>

      {open &&
        (loading ? (
          <p className="mt-4 text-sm text-muted">{t("common.loading")}</p>
        ) : (
          <div className="mt-5">
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label={en ? "Comparison filters" : "Karşılaştırma filtreleri"}
            >
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-pressed={tab === item.id}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-[10px] px-3.5 text-sm font-medium transition-colors duration-150 ${
                    tab === item.id
                      ? "bg-accent text-bg"
                      : "border border-border bg-surface-2 text-muted hover:text-text"
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      tab === item.id ? "text-bg/80" : "text-faint"
                    }`}
                  >
                    {groups[item.id].length}
                  </span>
                </button>
              ))}
            </div>

            {groups[tab].length ? (
              <HorizontalMovieRail className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {groups[tab].map((item) => (
                  <div key={item.series.id} className="w-32 shrink-0 md:w-36">
                    <SeriesCard
                      show={item.series}
                      status={item.state.status}
                      watchedCount={item.watchedCount}
                      tr={!en}
                    />
                  </div>
                ))}
              </HorizontalMovieRail>
            ) : (
              <p className="mt-4 text-sm text-muted">
                {en ? "No series in this group yet." : "Bu grupta henüz dizi yok."}
              </p>
            )}
          </div>
        ))}
    </section>
  );
}
