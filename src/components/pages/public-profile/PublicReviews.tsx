"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dayjs from "dayjs";
import { Eye, EyeOff, Flag, MessageSquareText } from "lucide-react";
import { StarRatingDisplay } from "@/components/ui/StarRating";
import ReportModal from "@/components/ReportModal";
import { getLanguageConfig } from "@/lib/i18n";

export interface PublicReviewItem {
  movieId: string;
  title: string | null;
  originalTitle: string | null;
  posterPath: string | null;
  rating: number | null;
  review: string | null;
  reviewSpoiler: boolean;
  watchedAt: string | null;
  updatedAt: string | null;
}

export default function PublicReviews({
  targetUid,
  ownerName,
  items = [],
  loading = false,
  isPreview = false,
  language,
}: {
  targetUid: string;
  ownerName: string;
  items?: PublicReviewItem[];
  loading?: boolean;
  isPreview?: boolean;
  language: string;
}) {
  const tr = language !== "en";
  const locale = getLanguageConfig(language).dayjs;
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [reportTarget, setReportTarget] = useState<PublicReviewItem | null>(null);

  if (!loading && !items.length) return null;

  return (
    <section className="mt-10" aria-labelledby="public-reviews-heading">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquareText size={16} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
          <h2 id="public-reviews-heading" className="font-syne text-xl font-medium text-text">
            {tr ? "Değerlendirmeler" : "Reviews & Ratings"}
          </h2>
          {!loading && <span className="font-mono text-xs tabular-nums text-faint">{items.length}</span>}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-muted">{tr ? "Yükleniyor..." : "Loading..."}</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((item) => {
            const movieTitle = item.title || item.originalTitle || `Film #${item.movieId}`;
            const hasReview = Boolean(item.review?.trim());
            const isHidden = item.reviewSpoiler && !revealed[item.movieId];
            const dateStr = item.watchedAt || item.updatedAt;
            return (
              <article key={item.movieId} className="flex gap-3.5 rounded-xl border border-border bg-surface p-4">
                <Link href={`/movie/${item.movieId}`} className="relative aspect-[2/3] w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-2">
                  {item.posterPath ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w185${item.posterPath}`}
                      alt={movieTitle}
                      fill
                      sizes="56px"
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <span className="grid h-full place-items-center text-[10px] text-faint">SHADE</span>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link href={`/movie/${item.movieId}`} className="block truncate text-sm font-medium text-text hover:text-accent">
                        {movieTitle}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <StarRatingDisplay value={item.rating} size={13} />
                        {dateStr && (
                          <span className="font-mono text-[11px] tabular-nums text-faint">
                            {dayjs(dateStr).locale(locale).format("D MMM YYYY")}
                          </span>
                        )}
                      </div>
                    </div>

                    {!isPreview && hasReview && (
                      <button
                        type="button"
                        onClick={() => setReportTarget(item)}
                        aria-label={tr ? "Yorumu bildir" : "Report review"}
                        title={tr ? "Yorumu bildir" : "Report review"}
                        className="grid min-h-8 min-w-8 shrink-0 place-items-center rounded-lg text-faint transition-colors hover:bg-surface-2 hover:text-danger"
                      >
                        <Flag size={13} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {hasReview && (
                    <div className="mt-2.5">
                      {isHidden ? (
                        <button
                          type="button"
                          onClick={() => setRevealed((prev) => ({ ...prev, [item.movieId]: true }))}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-warning/40 bg-warning/10 px-2.5 py-1.5 text-xs font-medium text-warning hover:bg-warning/20"
                        >
                          <EyeOff size={13} aria-hidden="true" />
                          <span>{tr ? "Spoiler içerir — göster" : "Spoiler — reveal"}</span>
                        </button>
                      ) : (
                        <div className="space-y-1">
                          {item.reviewSpoiler && (
                            <button
                              type="button"
                              onClick={() => setRevealed((prev) => ({ ...prev, [item.movieId]: false }))}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-warning hover:underline"
                            >
                              <Eye size={12} aria-hidden="true" />
                              <span>{tr ? "Spoiler'ı gizle" : "Hide spoiler"}</span>
                            </button>
                          )}
                          <p className="line-clamp-4 whitespace-pre-line text-xs leading-relaxed text-muted">
                            {item.review}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {reportTarget && (
        <ReportModal
          open={Boolean(reportTarget)}
          onClose={() => setReportTarget(null)}
          targetType="review"
          targetId={`${targetUid}:${reportTarget.movieId}`}
          targetLabel={`${ownerName} — ${reportTarget.title || reportTarget.originalTitle || reportTarget.movieId}`}
          language={language}
        />
      )}
    </section>
  );
}
