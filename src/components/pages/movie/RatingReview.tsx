"use client";

import { EyeOff } from "lucide-react";
import Button from "@/components/ui/Button";
import StarRating from "@/components/ui/StarRating";

export default function RatingReview({
  userData,
  language,
  review,
  reviewSpoiler,
  saving,
  onRating,
  onReviewChange,
  onReviewSpoilerChange,
  onSaveReview,
  t,
}: {
  userData: { status?: string | null; rating?: number | null; review?: string | null; reviewSpoiler?: boolean } | null;
  language: string;
  review: string;
  reviewSpoiler: boolean;
  saving: boolean;
  onRating: (rating: number | null) => void;
  onReviewChange: (value: string) => void;
  onReviewSpoilerChange: (next: boolean) => void;
  onSaveReview: () => void;
  t: (key: string, values?: Record<string, unknown>) => string;
}) {
  if (userData?.status !== "watched") return null;

  const tr = language !== "en";
  const dirty = review !== (userData.review || "") || reviewSpoiler !== Boolean(userData.reviewSpoiler);
  const saveLabel = userData.review ? (tr ? "Güncelle" : "Update") : t("movie.saveNote");

  return (
    <section id="movie-rating" className="pb-5" aria-labelledby="movie-rating-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-accent">{tr ? "Değerlendirmen" : "Your take"}</p>
          <h2 id="movie-rating-heading" className="mt-1 font-syne text-xl font-medium text-text">
            {t("movie.rating")}
          </h2>
        </div>
      </div>

      <StarRating
        value={userData.rating ?? null}
        onChange={onRating}
        disabled={saving}
        language={language}
      />

      <div className="mt-5">
        <label htmlFor="movie-review" className="mb-1.5 block text-xs font-medium text-muted">
          {tr ? "Notun / yorumun (arkadaşlarınla ve profilinde paylaşılır)" : "Your note / review (shared with friends & on your profile)"}
        </label>
        <textarea
          id="movie-review"
          value={review}
          onChange={(event) => onReviewChange(event.target.value)}
          maxLength={2000}
          placeholder={t("movie.reviewPlaceholder")}
          className="min-h-24 w-full rounded-xl border border-border bg-bg p-3 text-sm text-text outline-none placeholder:text-faint focus:border-accent"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted hover:text-text">
            <input
              type="checkbox"
              checked={reviewSpoiler}
              onChange={(event) => onReviewSpoilerChange(event.target.checked)}
              className="h-4 w-4 rounded border-border accent-[var(--accent)]"
            />
            <EyeOff size={14} aria-hidden="true" />
            <span>{tr ? "Spoiler içerir" : "Contains spoilers"}</span>
          </label>

          {dirty && (
            <Button size="sm" onClick={onSaveReview} loading={saving}>
              {saveLabel}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
