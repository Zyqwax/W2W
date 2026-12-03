import Link from "next/link";

export default function StatsRow({ movies, watchedCount, wishlistCount, average, t }) {
  const stats = [
    { value: watchedCount, label: "profile.watched", href: "/lists/watched" },
    { value: wishlistCount, label: "profile.wishlist", href: "/lists/wishlist" },
    { value: average || "—", label: "profile.average" },
  ];

  return (
    <section className="mt-4" aria-label="Profile statistics">
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((stat) => {
          const content = <>
            <p className="font-mono text-2xl font-medium leading-none tabular-nums text-text sm:text-3xl">{movies === undefined ? "—" : stat.value}</p>
            <p className="mt-2 truncate text-xs text-muted sm:text-sm">{t(stat.label)}</p>
          </>;
          return stat.href ? (
            <Link key={stat.label} href={stat.href} className="min-w-0 rounded-xl border border-border bg-surface px-3 py-4 text-center transition-colors duration-150 hover:border-accent/40 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:px-4 sm:py-5">{content}</Link>
          ) : (
            <div key={stat.label} className="min-w-0 rounded-xl border border-border bg-surface px-3 py-4 text-center sm:px-4 sm:py-5">{content}</div>
          );
        })}
      </div>
    </section>
  );
}
