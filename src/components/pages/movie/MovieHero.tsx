import Image from "next/image";
import { ArrowLeft, CalendarDays, Clock3, Repeat, Star } from "lucide-react";
import MovieMeta from "@/components/pages/movie/MovieMeta";

const tmdbImage = (size, path) => `https://image.tmdb.org/t/p/${size}${path}`;

export default function MovieHero({ movie, onBack, userStatus, userRating = null, watchCount = 0, t }) {
  const hasRating = Number(movie.voteAverage) > 0;
  const hasUserRating = Number(userRating) > 0;
  const year = movie.releaseDate?.slice(0, 4);

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6">
      <button type="button" onClick={onBack} className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-[10px] px-3 text-sm font-medium text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />{t("common.back")}
      </button>
      <div className="relative isolate min-h-[384px] overflow-hidden rounded-2xl border border-border bg-surface sm:min-h-[432px] lg:min-h-[480px]">
        {movie.backdropPath && <Image src={tmdbImage("w1280", movie.backdropPath)} alt="" fill preload sizes="(max-width: 1024px) 100vw, 1440px" className="object-cover object-center" unoptimized />}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,9,11,.98)_0%,rgba(9,9,11,.86)_42%,rgba(9,9,11,.45)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(9,9,11,.92)_0%,transparent_45%,rgba(9,9,11,.18)_100%)]" />
        <div className="relative flex min-h-[384px] flex-col justify-end gap-5 p-5 text-text sm:min-h-[432px] sm:flex-row sm:items-end sm:gap-8 sm:p-8 lg:min-h-[480px] lg:gap-10 lg:p-10">
          <div className="relative aspect-[2/3] w-28 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-surface-2 sm:w-36 lg:w-52">
            {movie.posterPath ? <Image src={tmdbImage("w500", movie.posterPath)} alt={`${movie.title} poster`} fill sizes="(max-width: 640px) 112px, 208px" className="object-cover" unoptimized /> : <div className="grid h-full place-items-center text-muted">SHADE</div>}
          </div>
          <div className="min-w-0 flex-1 pb-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {userStatus && (
                <span className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium ${userStatus === "watched" ? "border-success/40 bg-success/10 text-success" : "border-accent/40 bg-accent/10 text-accent"}`}>
                  {userStatus === "watched" ? t("profile.watched") : t("movie.inWishlist")}
                </span>
              )}
              {watchCount > 1 && (
                <span className="inline-flex items-center gap-1 rounded-md border border-border bg-bg/70 px-2 py-1 font-mono text-xs tabular-nums text-muted">
                  <Repeat size={12} aria-hidden="true" />
                  {watchCount}×
                </span>
              )}
            </div>
            <h1 className="max-w-4xl text-3xl font-medium leading-[1.06] tracking-tight text-text sm:text-4xl lg:text-6xl">{movie.title}</h1>
            {movie.originalTitle && movie.originalTitle !== movie.title && <p className="mt-2 text-sm text-muted">{movie.originalTitle}</p>}
            {movie.tagline && <p className="mt-3 max-w-2xl text-sm leading-6 text-text/80 sm:text-base">{movie.tagline}</p>}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs tabular-nums text-text/80 sm:text-sm">
              {year && <span className="inline-flex items-center gap-1.5"><CalendarDays size={16} strokeWidth={1.5} className="text-muted" aria-hidden="true" />{year}</span>}
              {movie.runtime > 0 && <span className="inline-flex items-center gap-1.5"><Clock3 size={16} strokeWidth={1.5} className="text-muted" aria-hidden="true" />{movie.runtime} {t("movie.runtime")}</span>}
              {hasRating && <span className="inline-flex items-center gap-1.5 rounded-md bg-bg/80 px-2 py-1 font-medium text-text"><Star size={14} strokeWidth={1.5} className="fill-amber-500 text-amber-500" aria-hidden="true" />{Number(movie.voteAverage).toFixed(1)}<span className="text-xs font-normal text-muted">TMDB</span></span>}
              {hasUserRating && (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-accent/40 bg-accent/15 px-2.5 py-1 font-medium text-accent">
                  <Star size={14} strokeWidth={1.5} className="fill-amber-400 text-amber-400" aria-hidden="true" />
                  {Number.isInteger(Number(userRating)) ? Number(userRating) : Number(userRating).toFixed(1)}
                  <span className="text-xs font-normal text-accent/80">/ 10</span>
                </span>
              )}
            </div>
            {!!movie.genres?.length && <div className="mt-4 max-w-3xl"><MovieMeta movie={{ genres: movie.genres }} t={t} /></div>}
          </div>
        </div>
      </div>
    </section>
  );
}
