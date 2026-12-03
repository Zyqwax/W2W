import Image from "next/image";
import Link from "next/link";
import { Bookmark, Clapperboard, Copy, Film, ImageOff, Star } from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";
import HorizontalMovieRail from "@/components/HorizontalMovieRail";

function listTitle(list, ownerName, t) {
  if (list.id === "wishlist") return t("publicProfile.wishlistTitle", { name: ownerName || t("nav.user") });
  if (list.id === "watched") return t("publicProfile.watchedTitle", { name: ownerName || t("nav.user") });
  return list.name || t("lists.customHelp");
}

export function PublicMovieCard({ movie, ownerWatchedLabel, viewerWatchedLabel, viewerListLabel }) {
  const poster = movie?.posterPath || movie?.poster_path;
  const rating = movie?.rating || movie?.voteAverage || movie?.vote_average;

  return (
    <Link
      href={`/movie/${movie.id}`}
      className="group relative block aspect-[2/3] w-28 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-2 text-text transition-colors duration-150 hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:w-36"
    >
      {poster ? (
        <Image
          src={`https://image.tmdb.org/t/p/w342${poster}`}
          alt={movie.title || "Movie poster"}
          fill
          sizes="(max-width: 768px) 112px, 144px"
          loading="lazy"
          unoptimized
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-muted">
          <ImageOff size={20} strokeWidth={1.5} aria-hidden="true" />
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/70 to-transparent p-3 pt-10">
        <p className="truncate text-xs font-medium text-text">{movie.title || "Film"}</p>
      </div>
      {(movie.ownerWatched || movie.viewerWatched || movie.inViewerList) && (
        <div className="absolute left-2 top-2 flex max-w-[calc(100%-1rem)] flex-col items-start gap-1">
          {movie.ownerWatched && <span className="rounded-md bg-accent-alt px-2 py-0.5 text-xs font-medium text-bg">{ownerWatchedLabel}</span>}
          {movie.viewerWatched && <span className="rounded-md bg-success px-2 py-0.5 text-xs font-medium text-bg">{viewerWatchedLabel}</span>}
          {movie.inViewerList && <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-bg">{viewerListLabel}</span>}
        </div>
      )}
      {rating > 0 && (
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-bg/85 px-1.5 py-0.5 font-mono text-xs tabular-nums text-text">
          <Star size={11} strokeWidth={1.5} className="fill-amber-400 text-amber-400" aria-hidden="true" />
          {Number(rating).toFixed(1)}
        </span>
      )}
    </Link>
  );
}

function EmptyList({ listId, language }: { listId?: string; language: string }) {
  const tr = language === "tr-TR" || language === "tr";

  const { Icon, title, subtitle } =
    listId === "wishlist"
      ? {
          Icon: Bookmark,
          title: tr ? "İzleme listesi henüz boş" : "Watchlist is still empty",
          subtitle: tr ? "Yakında izlenecek filmler burada birikecek." : "Films saved for later will show up here.",
        }
      : listId === "watched"
        ? {
            Icon: Clapperboard,
            title: tr ? "Henüz izlenen film yok" : "No watched films yet",
            subtitle: tr ? "İlk film işaretlendiğinde burada görünecek." : "Completed films will appear here.",
          }
        : {
            Icon: Film,
            title: tr ? "Bu rafta henüz film yok" : "Nothing on this shelf yet",
            subtitle: tr ? "Listeye film eklendiğinde burada sıralanacak." : "Films added to this list will appear here.",
          };

  return (
    <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/60 px-6 py-8 text-center">
      <span
        className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface-2 text-accent"
        aria-hidden="true"
      >
        <Icon size={18} strokeWidth={1.5} />
      </span>
      <p className="text-sm font-medium text-text">{title}</p>
      <p className="mt-1 max-w-xs text-xs text-muted">{subtitle}</p>
    </div>
  );
}

function LoadingRail() {
  return (
    <div className="flex gap-3 overflow-hidden">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} width="8rem" height="12rem" className="shrink-0 md:h-60 md:w-40" />
      ))}
    </div>
  );
}

export default function PublicListGrid({
  targetUid,
  ownerName,
  publicLists = [],
  publicListMovies = {},
  onCopyList,
  copyingListId,
  copyStatus,
  language = "tr-TR",
  t,
}) {
  const tr = language === "tr-TR" || language === "tr";
  const visibleLists = publicLists.filter((list) => list.visibility === "public");

  if (!visibleLists.length) {
    return (
      <section className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/60 px-6 py-14 text-center">
        <span
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface-2 text-accent"
          aria-hidden="true"
        >
          <Film size={20} strokeWidth={1.5} />
        </span>
        <h2 className="text-base font-medium text-text">{t("publicProfile.empty")}</h2>
        <p className="mt-1 max-w-xs text-xs text-muted">
          {tr ? "Paylaşılan herkese açık film listesi henüz yok." : "No public film lists shared yet."}
        </p>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {visibleLists.map((list) => {
        const hasLoaded = Object.prototype.hasOwnProperty.call(publicListMovies, list.id);
        const movies = publicListMovies[list.id] || [];
        const title = listTitle(list, ownerName, t);
        const ownerWatchedLabel = t("publicProfile.ownerWatched", { name: ownerName || t("nav.user") });
        const isCopying = copyingListId === list.id;
        const isCopied = copyStatus?.id === list.id && copyStatus.state === "saved";

        return (
          <section key={list.id} className="border-b border-border pb-8 last:border-b-0" aria-labelledby={`public-list-${list.id}`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <Link
                href={`/u/${targetUid}/lists/${list.id}`}
                className="group min-w-0 rounded-[var(--radius-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <h2 id={`public-list-${list.id}`} className="truncate font-syne text-xl font-medium text-text">
                  {title}
                </h2>
                <p className="mt-1 font-mono text-xs tabular-nums text-muted">
                  {hasLoaded ? `${movies.length} ${t("common.film")}` : t("common.loading")}
                </p>
              </Link>
              <div className="flex shrink-0 items-center gap-1">
                <Link
                  href={`/u/${targetUid}/lists/${list.id}`}
                  className="inline-flex min-h-11 items-center rounded-[var(--radius-md)] px-3 text-xs font-semibold text-accent transition-colors hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-sm"
                >
                  {t("publicProfile.viewAll")}
                </Link>
                <button
                  type="button"
                  onClick={() => onCopyList(list)}
                  disabled={isCopying || !hasLoaded}
                  className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-md)] border border-border px-3 text-xs font-semibold text-accent transition-colors hover:border-accent hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-wait disabled:opacity-60 sm:px-4 sm:text-sm"
                >
                  <Copy size={16} aria-hidden="true" />
                  <span>{isCopying ? t("common.saving") : isCopied ? t("lists.added") : t("publicProfile.copyList")}</span>
                </button>
              </div>
            </div>

            {!hasLoaded ? (
              <LoadingRail />
            ) : movies.length ? (
              <HorizontalMovieRail className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide md:gap-4">
                {movies.map((movie) => (
                  <PublicMovieCard
                    key={movie.id}
                    movie={movie}
                    ownerWatchedLabel={ownerWatchedLabel}
                    viewerWatchedLabel={t("publicProfile.viewerWatched")}
                    viewerListLabel={t("publicProfile.viewerList")}
                  />
                ))}
              </HorizontalMovieRail>
            ) : (
              <EmptyList listId={list.id} language={language} />
            )}
            {copyStatus?.id === list.id && copyStatus.state === "error" && (
              <p className="mt-3 text-sm text-danger" role="status">{t("common.error")}</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
