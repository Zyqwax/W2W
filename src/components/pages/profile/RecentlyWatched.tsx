import Link from "next/link";
import { Clock3, Compass } from "lucide-react";
import MovieRow from "@/components/pages/home/MovieRow";

export default function RecentlyWatched({ movies = [], t }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6" aria-labelledby="recently-watched-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <Clock3 size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
          <h2 id="recently-watched-title" className="truncate font-syne text-xl font-medium text-text">
            {t("profile.recentlyWatched")}
          </h2>
          <span className="font-mono text-xs tabular-nums text-faint">{movies.length}</span>
        </div>
        <Link
          href="/lists/watched"
          className="inline-flex min-h-10 shrink-0 items-center rounded-[10px] px-3 text-sm font-medium text-accent transition-colors duration-150 hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("profile.all")}
        </Link>
      </div>
      {movies.length ? <MovieRow movies={movies} watchedLabel={t("profile.watched")} /> : (
        <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-bg px-5 py-6 text-center">
          <p className="text-sm text-muted">{t("profile.emptyWatched")}</p>
          <Link href="/search" className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-[10px] bg-accent px-4 text-sm font-medium text-bg hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <Compass size={16} strokeWidth={1.5} aria-hidden="true" />{t("profile.discover")}
          </Link>
        </div>
      )}
    </section>
  );
}
