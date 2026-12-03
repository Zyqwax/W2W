import Link from "next/link";

export default function StatsRow({
  movies,
  watchedCount,
  wishlistCount,
  seriesCount,
  episodesCount,
  seriesLoading,
  language = "tr",
  t,
}) {
  const en = language === "en";
  const stats = [
    { value: movies === undefined ? "—" : watchedCount, label: en ? "Watched films" : "İzlenen film", href: "/lists/watched" },
    { value: movies === undefined ? "—" : wishlistCount, label: t("publicProfile.wishlist"), href: "/lists/wishlist" },
    { value: seriesLoading ? "—" : seriesCount, label: en ? "Series" : "Dizi", href: "/series" },
    { value: seriesLoading ? "—" : episodesCount, label: en ? "Episodes watched" : "İzlenen bölüm", href: "/series" },
  ];

  return (
    <section className="mt-5" aria-label={t("publicProfile.statistics")}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="min-w-0 rounded-xl border border-border bg-surface px-3 py-4 text-center transition-colors duration-150 hover:border-accent/40 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:px-4 sm:py-5"
          >
            <p className="font-mono text-2xl font-medium leading-none tabular-nums text-text sm:text-3xl">{stat.value}</p>
            <p className="mt-2 truncate text-xs text-muted sm:text-sm">{stat.label}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
