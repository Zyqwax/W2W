"use client";

import dayjs from "dayjs";
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  Heart,
  ListChecks,
  MessageCircle,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { getLanguageConfig } from "@/lib/i18n";

export default function WatchedActions({
  userData,
  language,
  saving,
  onOpenLogModal,
  onUpdateStatus,
  onRemove,
  onRecommend,
  onRatingFocus,
  customLists = [],
  memberListIds = [],
  onToggleCustomList,
  t,
}: {
  userData: { status?: string | null; watchedAt?: number | null; watchHistory?: { ts: number | null }[] } | null;
  language: string;
  saving: boolean;
  onOpenLogModal: () => void;
  onUpdateStatus: (status: "wishlist") => void;
  onRemove: () => void;
  onRecommend: () => void;
  onRatingFocus: () => void;
  customLists?: { id: string; name: string }[];
  memberListIds?: string[];
  onToggleCustomList?: (listId: string, inList: boolean) => void;
  t: (key: string, values?: Record<string, unknown>) => string;
}) {
  const tr = language !== "en";
  const watched = userData?.status === "watched";
  const inWishlist = userData?.status === "wishlist";
  const watchedAt = userData?.watchedAt ?? userData?.watchHistory?.find((entry) => entry.ts)?.ts;
  const watchedDate = watchedAt
    ? dayjs(watchedAt).locale(getLanguageConfig(language).dayjs).format("D MMM YYYY")
    : null;
  const memberSet = new Set(memberListIds);

  const subtleButton =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface-2/60 px-3 text-sm font-medium text-text transition hover:border-accent/50 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-wait disabled:opacity-50";

  return (
    <section aria-labelledby="movie-actions-heading">
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">SHADE</p>
        <h2 id="movie-actions-heading" className="mt-1 font-syne text-xl font-bold text-text">
          {tr ? "Kütüphanen" : "Your library"}
        </h2>
        {watched ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-success">
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>
              {watchedDate
                ? (tr ? `Son izleme: ${watchedDate}` : `Last watched: ${watchedDate}`)
                : t("profile.watched")}
            </span>
          </p>
        ) : inWishlist ? (
          <p className="mt-2 text-sm text-accent">{t("movie.inWishlist")}</p>
        ) : (
          <p className="mt-2 text-sm leading-5 text-muted">
            {tr ? "İzleme tarihini, puanını ve notunu tek seferde kaydet." : "Log your watch date, rating, and review in one step."}
          </p>
        )}
      </div>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onOpenLogModal}
          disabled={saving}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-bold text-bg shadow-lg shadow-accent/10 transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-wait disabled:opacity-60"
        >
          {watched ? <CalendarPlus size={18} aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}
          <span>{watched ? (tr ? "İzleme Kaydı Ekle" : "Log another watch") : (tr ? "İzledim / Tarih Seç" : "Mark watched / Log")}</span>
        </button>

        {!watched && (
          <button
            type="button"
            onClick={() => (inWishlist ? onRemove() : onUpdateStatus("wishlist"))}
            disabled={saving}
            aria-pressed={inWishlist}
            className={`${subtleButton} w-full`}
          >
            <Heart size={16} fill={inWishlist ? "currentColor" : "none"} className={inWishlist ? "text-accent" : ""} aria-hidden="true" />
            <span>{inWishlist ? t("movie.inWishlist") : t("movie.addWishlist")}</span>
          </button>
        )}
      </div>

      <div className={`mt-4 grid gap-2 border-t border-border pt-4 ${watched ? "grid-cols-2" : "grid-cols-1"}`}>
        {watched && (
          <button type="button" onClick={onRatingFocus} className={subtleButton}>
            <Star size={16} aria-hidden="true" />
            <span>{t("movie.rating")}</span>
          </button>
        )}
        <button type="button" onClick={onRecommend} className={subtleButton}>
          <MessageCircle size={16} aria-hidden="true" />
          <span>{t("movie.recommend")}</span>
        </button>
      </div>

      {customLists.length > 0 && onToggleCustomList && (
        <div className="mt-4 border-t border-border pt-4">
          <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <ListChecks size={14} aria-hidden="true" />
            <span>{t("movie.addToList")}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {customLists.map((list) => {
              const active = memberSet.has(list.id);
              return (
                <button
                  key={list.id}
                  type="button"
                  disabled={saving}
                  aria-pressed={active}
                  onClick={() => onToggleCustomList(list.id, active)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors disabled:opacity-50 ${
                    active
                      ? "border-accent/50 bg-accent/15 text-accent"
                      : "border-border bg-bg text-muted hover:border-accent/40 hover:text-text"
                  }`}
                >
                  {active ? <Check size={13} aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />}
                  <span className="max-w-[180px] truncate">{list.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {userData && (
        <button
          type="button"
          onClick={onRemove}
          disabled={saving}
          className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-xs font-medium text-muted transition hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:opacity-50"
        >
          <Trash2 size={14} aria-hidden="true" />
          <span>{t("movie.removeRecord")}</span>
        </button>
      )}
    </section>
  );
}
