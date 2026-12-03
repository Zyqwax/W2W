"use client";

import { useState } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { Eye, EyeOff, Flag, MessageSquareText } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { StarRatingDisplay } from "@/components/ui/StarRating";
import ReportModal from "@/components/ReportModal";
import { getLanguageConfig } from "@/lib/i18n";

export interface FriendReviewItem {
  userId: string;
  userName: string;
  userImage: string | null;
  rating: number | null;
  review: string | null;
  reviewSpoiler: boolean;
  watchedAt: string | null;
  updatedAt: string | null;
}

export default function FriendReviews({
  movieId,
  items,
  loading,
  language,
}: {
  movieId: string;
  items: FriendReviewItem[];
  loading: boolean;
  language: string;
}) {
  const tr = language !== "en";
  const locale = getLanguageConfig(language).dayjs;
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [reportTarget, setReportTarget] = useState<FriendReviewItem | null>(null);

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6" aria-labelledby="friend-reviews-heading">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-accent">{tr ? "Sosyal" : "Social"}</p>
          <h2 id="friend-reviews-heading" className="mt-1 font-syne text-xl font-medium text-text">
            {tr ? "Arkadaşların Ne Dedi?" : "Friends' Reviews"}
          </h2>
        </div>
        {items.length > 0 && (
          <span className="font-mono text-xs tabular-nums text-faint">{items.length}</span>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-muted">{tr ? "Yükleniyor..." : "Loading..."}</p>
      ) : !items.length ? (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-bg px-4 py-5 text-sm text-muted">
          <MessageSquareText size={18} strokeWidth={1.5} className="shrink-0 text-faint" aria-hidden="true" />
          <p>{tr ? "Henüz bu filme puan veya yorum bırakan arkadaşın yok." : "None of your friends have rated or reviewed this film yet."}</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {items.map((item) => {
            const hasReview = Boolean(item.review?.trim());
            const isHidden = item.reviewSpoiler && !revealed[item.userId];
            const dateStr = item.watchedAt || item.updatedAt;
            return (
              <article key={item.userId} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Link href={`/u/${item.userId}`} className="shrink-0">
                      <Avatar
                        user={{ displayName: item.userName, photoURL: item.userImage }}
                        size={36}
                        alt={item.userName}
                        className="border border-border"
                      />
                    </Link>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/u/${item.userId}`} className="truncate text-sm font-medium text-text hover:text-accent">
                          {item.userName}
                        </Link>
                        <StarRatingDisplay value={item.rating} size={13} />
                      </div>
                      {dateStr && (
                        <p className="mt-0.5 font-mono text-xs tabular-nums text-faint">
                          {dayjs(dateStr).locale(locale).format("D MMM YYYY")}
                        </p>
                      )}
                    </div>
                  </div>

                  {hasReview && (
                    <button
                      type="button"
                      onClick={() => setReportTarget(item)}
                      aria-label={tr ? "Yorumu bildir" : "Report review"}
                      title={tr ? "Yorumu bildir" : "Report review"}
                      className="grid min-h-9 min-w-9 shrink-0 place-items-center rounded-lg text-faint transition-colors hover:bg-surface-2 hover:text-danger"
                    >
                      <Flag size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>

                {hasReview && (
                  <div className="mt-3 pl-12">
                    {isHidden ? (
                      <button
                        type="button"
                        onClick={() => setRevealed((prev) => ({ ...prev, [item.userId]: true }))}
                        className="inline-flex items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs font-medium text-warning transition-colors hover:bg-warning/20"
                      >
                        <EyeOff size={14} aria-hidden="true" />
                        <span>{tr ? "Spoiler içerir — görmek için tıkla" : "Contains spoilers — click to reveal"}</span>
                      </button>
                    ) : (
                      <div className="space-y-1.5">
                        {item.reviewSpoiler && (
                          <button
                            type="button"
                            onClick={() => setRevealed((prev) => ({ ...prev, [item.userId]: false }))}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-warning hover:underline"
                          >
                            <Eye size={12} aria-hidden="true" />
                            <span>{tr ? "Spoiler'ı gizle" : "Hide spoiler"}</span>
                          </button>
                        )}
                        <p className="whitespace-pre-line text-sm leading-relaxed text-text/90">
                          {item.review}
                        </p>
                      </div>
                    )}
                  </div>
                )}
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
          targetId={`${reportTarget.userId}:${movieId}`}
          targetLabel={reportTarget.userName}
          language={language}
        />
      )}
    </section>
  );
}
