import { CalendarPlus, Pencil, X } from "lucide-react";
import dayjs from "dayjs";
import { getLanguageConfig } from "@/lib/i18n";

export default function WatchHistory({
  history = [],
  language,
  onAdd,
  onEdit,
  onRemove,
  t,
}: {
  history?: { ts: number | null }[];
  language: string;
  onAdd?: () => void;
  onEdit?: (index: number) => void;
  onRemove: (index: number) => void;
  t: (key: string, values?: Record<string, unknown>) => string;
}) {
  const tr = language !== "en";
  const locale = getLanguageConfig(language).dayjs;
  const countLabel = tr
    ? `${history.length} kez izlendi`
    : `${history.length} ${history.length === 1 ? "time watched" : "times watched"}`;

  return (
    <section className="border-t border-border pt-5" aria-labelledby="movie-history-heading">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 id="movie-history-heading" className="font-syne text-base font-medium text-text">
            {t("movie.history")}
          </h3>
          <span className="font-mono text-xs tabular-nums text-muted">{countLabel}</span>
        </div>

        {onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3 text-xs font-medium text-text transition-colors hover:border-accent/50 hover:text-accent"
          >
            <CalendarPlus size={14} aria-hidden="true" />
            <span>{tr ? "Yeni izleme ekle" : "Add watch"}</span>
          </button>
        )}
      </div>

      {!history.length ? (
        <p className="py-2 text-sm italic text-muted">
          {tr ? "Henüz izleme kaydı yok" : "No watch history yet"}
        </p>
      ) : (
        <ul className="divide-y divide-border/60">
          {history.map((entry, index) => {
            const dateLabel = entry.ts ? dayjs(entry.ts).locale(locale).format("D MMMM YYYY") : t("home.undated");
            const relativeLabel = entry.ts ? dayjs(entry.ts).locale(locale).fromNow() : "";
            return (
              <li key={`${entry.ts ?? "undated"}-${index}`} className="flex items-center gap-3 py-2.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70" aria-hidden="true" />
                <span className="min-w-0 flex-1 text-sm text-text">{dateLabel}</span>
                {relativeLabel && (
                  <span className="hidden shrink-0 font-mono text-xs text-faint sm:inline">{relativeLabel}</span>
                )}
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(index)}
                    title={tr ? "Tarihi düzenle" : "Edit date"}
                    aria-label={tr ? "Tarihi düzenle" : "Edit date"}
                    className="grid min-h-9 min-w-9 place-items-center rounded-lg text-faint transition-colors hover:bg-surface-2 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Pencil size={14} aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  title={t("movie.removeRecord")}
                  aria-label={t("movie.removeRecord")}
                  className="grid min-h-9 min-w-9 place-items-center rounded-lg text-faint transition-colors hover:bg-surface-2 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
