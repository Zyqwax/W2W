import type { TvLibraryItem } from "@/lib/tv";

export default function PublicStats({
  listMovies = {},
  series = [],
  language = "tr",
  t,
}: {
  listMovies?: Record<string, any[]>;
  series?: TvLibraryItem[];
  language?: string;
  t: (key: string, values?: Record<string, any>) => string;
}) {
  const en = language === "en";
  const watchedCount = Object.prototype.hasOwnProperty.call(listMovies, "watched")
    ? listMovies.watched.length
    : "—";
  const wishlistCount = Object.prototype.hasOwnProperty.call(listMovies, "wishlist")
    ? listMovies.wishlist.length
    : "—";
  const episodesCount = series.reduce((sum, item) => sum + Number(item.watchedCount || 0), 0);

  const stats = [
    { value: watchedCount, label: en ? "Watched films" : "İzlenen film" },
    { value: wishlistCount, label: t("publicProfile.wishlist") },
    { value: series.length, label: en ? "Series" : "Dizi" },
    { value: episodesCount, label: en ? "Episodes watched" : "İzlenen bölüm" },
  ];

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 md:px-8" aria-label={t("publicProfile.statistics")}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="min-w-0 rounded-xl border border-border bg-surface px-3 py-4 text-center sm:px-4 sm:py-5">
            <p className="font-mono text-2xl font-medium leading-none tabular-nums text-text sm:text-3xl">{stat.value}</p>
            <p className="mt-2 truncate text-xs text-muted sm:text-sm">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
