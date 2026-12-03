"use client";

import dayjs from "dayjs";
import { ArrowLeft, Globe2, Lock, Share2 } from "lucide-react";
import Link from "next/link";
import { getLanguageConfig } from "@/lib/i18n";

function listTitle(list, t) {
  if (list.id === "wishlist") return t("home.wishlist");
  if (list.id === "watched") return t("home.watched");
  return list.name;
}

function createdDate(value, language) {
  if (!value) return null;
  const date = typeof value?.toDate === "function" ? value.toDate() : value;
  return dayjs(date).locale(getLanguageConfig(language).dayjs).format("D MMM YYYY");
}

export default function ListHeader({ list, count, language, t }) {
  const isDefault = list.id === "wishlist" || list.id === "watched";
  const isPrivate = !isDefault && list.visibility === "private";
  const title = listTitle(list, t);
  const date = createdDate(list.createdAt, language);
  const VisibilityIcon = isPrivate ? Lock : Globe2;

  const handleShare = async () => {
    const shareData = { title, url: window.location.href };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        if (error?.name !== "AbortError") console.error("Share list error:", error);
      }
      return;
    }
    await navigator.clipboard?.writeText(window.location.href);
  };

  return (
    <header className="mb-6">
      <Link
        href="/lists"
        className="mb-6 inline-flex min-h-10 items-center gap-1.5 text-sm text-muted transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
        {t("common.back")}
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="mb-1.5 text-xs font-medium text-accent">{t("lists.title")}</p>
          <h1 className="truncate font-syne text-2xl font-medium text-text md:text-3xl">{title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-muted">
            <span>
              <strong className="font-medium text-text">{count}</strong>{" "}
              {language === "tr" ? "içerik" : "items"}
            </span>
            <span className="text-border">·</span>
            <span className={`inline-flex items-center gap-1.5 font-inter ${isPrivate ? "text-muted" : "text-accent"}`}>
              <VisibilityIcon size={14} strokeWidth={1.5} aria-hidden="true" />
              {isPrivate ? t("lists.private") : t("lists.public")}
            </span>
            {date && (
              <>
                <span className="text-border">·</span>
                <span>{date}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            aria-label={t("profile.share")}
            className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-border text-muted transition-colors duration-150 hover:border-accent/40 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Share2 size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-5 border-b border-border" />
    </header>
  );
}
