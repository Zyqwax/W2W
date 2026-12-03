import Image from "next/image";
import Link from "next/link";
import { ImageOff, Star, Tv } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { statusLabel, type TvShow } from "@/lib/tv";
export default function SeriesCard({
  show,
  status,
  watchedCount,
  tr = true,
}: {
  show: TvShow;
  status?: string;
  watchedCount?: number;
  tr?: boolean;
}) {
  const poster = show.poster_path || show.posterPath;
  return (
    <Link
      href={`/tv/${show.id}`}
      className="group block min-w-0 rounded-xl focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-border bg-surface-2 transition-colors duration-150 group-hover:border-accent/40">
        {poster ? (
          <Image
            src={`https://image.tmdb.org/t/p/w342${poster}`}
            alt={show.name}
            fill
            sizes="(max-width: 640px) 45vw, 200px"
            unoptimized
            className="object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-muted">
            <ImageOff size={24} strokeWidth={1.5} />
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/85 via-transparent to-black/20" />
        <span className="absolute left-2.5 top-2.5">
          <Badge tone="muted">
            <Tv size={12} strokeWidth={1.5} className="mr-1" />
            {tr ? "Dizi" : "Series"}
          </Badge>
        </span>
        <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
          {status ? (
            <Badge tone={status === "completed" ? "success" : "accent"}>
              {statusLabel(status, tr)}
            </Badge>
          ) : <span />}
          {show.vote_average > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-bg/85 px-1.5 py-0.5 font-mono text-xs tabular-nums text-text">
              <Star size={11} strokeWidth={1.5} className="fill-amber-400 text-amber-400" />
              {show.vote_average.toFixed(1)}
            </span>
          )}
        </div>
      </div>
      <h3 className="mt-3 truncate font-inter text-sm font-medium text-text group-hover:text-accent">
        {show.name}
      </h3>
      <p className="mt-1 font-mono text-xs tabular-nums text-muted">
        {watchedCount !== undefined
          ? `${watchedCount} ${tr ? "bölüm izlendi" : "episodes watched"}`
          : show.first_air_date?.slice(0, 4) || (tr ? "Dizi" : "Series")}
      </p>
    </Link>
  );
}
