"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Heart, ImageOff, Star, Trash2 } from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";

export default function MovieCard({ movie, loading = false, watchedLabel = "Watched" }) {
  if (loading) {
    return <Skeleton width="8rem" height="12rem" rounded="md" className="shrink-0 md:h-60 md:w-40" />;
  }

  const poster = movie?.posterPath || movie?.poster_path;
  const userRating = Number(movie?.rating) > 0 ? Number(movie.rating) : 0;
  const tmdbRating = Number(movie?.voteAverage || movie?.vote_average) > 0 ? Number(movie.voteAverage || movie?.vote_average) : 0;

  return (
    <Link
      href={`/movie/${movie.id}`}
      className="group relative block aspect-[2/3] w-32 shrink-0 snap-start overflow-hidden rounded-xl border border-border bg-surface-2 text-text no-underline transition-colors duration-150 hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:w-40"
    >
      {poster ? (
        <Image
          src={`https://image.tmdb.org/t/p/w342${poster}`}
          alt={movie.title || "Movie poster"}
          fill
          sizes="(max-width: 768px) 128px, 160px"
          loading="lazy"
          unoptimized
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-muted">
          <ImageOff size={20} strokeWidth={1.5} aria-hidden="true" />
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-bg/95 to-transparent p-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
        <span className="min-w-0 truncate text-xs font-medium text-text">{movie.title}</span>
        <span className="flex shrink-0 items-center gap-1 text-muted" aria-hidden="true">
          <Heart size={14} strokeWidth={1.5} />
          <Trash2 size={14} strokeWidth={1.5} />
        </span>
      </div>
      {movie.isWatched && (
        <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-success px-1.5 py-0.5 text-xs font-medium text-bg">
          <Check size={12} strokeWidth={1.5} aria-hidden="true" />
          <span className="sr-only">{watchedLabel}</span>
        </span>
      )}
      {userRating > 0 ? (
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md border border-accent/40 bg-bg/90 px-1.5 py-0.5 font-mono text-xs tabular-nums text-accent">
          <Star size={11} strokeWidth={1.5} className="fill-amber-400 text-amber-400" />
          {Number.isInteger(userRating) ? userRating : userRating.toFixed(1)}/10
        </span>
      ) : tmdbRating > 0 ? (
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-bg/85 px-1.5 py-0.5 font-mono text-xs tabular-nums text-text">
          <Star size={11} strokeWidth={1.5} className="fill-amber-400 text-amber-400" />
          {tmdbRating.toFixed(1)}
        </span>
      ) : null}
    </Link>
  );
}
