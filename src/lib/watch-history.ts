export type WatchEntry = { ts: number | null };

/** Normalize a rating into 1–10 integer values, or null when cleared/invalid. */
export function normalizeRating(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(Math.min(Math.max(n, 1), 10));
}

function toTimestamp(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) && value > 0 ? value : null;
  if (value instanceof Date) {
    const ms = value.valueOf();
    return Number.isFinite(ms) && ms > 0 ? ms : null;
  }
  const parsed = new Date(String(value)).valueOf();
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/** Sort watch history newest-first while keeping undated entries at the end in stable order. */
export function sortWatchHistory(entries: readonly WatchEntry[]): WatchEntry[] {
  const dated: WatchEntry[] = [];
  const undated: WatchEntry[] = [];
  for (const entry of entries) {
    const ts = toTimestamp(entry?.ts);
    if (ts !== null) dated.push({ ts });
    else undated.push({ ts: null });
  }
  dated.sort((a, b) => (b.ts as number) - (a.ts as number));
  return [...dated, ...undated];
}

/** Return the most recent dated timestamp in a watch history list, or null. */
export function latestWatchedAt(entries: readonly WatchEntry[]): number | null {
  let latest: number | null = null;
  for (const entry of entries) {
    const ts = toTimestamp(entry?.ts);
    if (ts !== null && (latest === null || ts > latest)) latest = ts;
  }
  return latest;
}

/** Append a watch entry and return chronologically sorted history + latest watchedAt. */
export function addWatchEntry(entries: readonly WatchEntry[], ts: number | null) {
  const watchHistory = sortWatchHistory([{ ts: toTimestamp(ts) }, ...entries]);
  return { watchHistory, watchedAt: latestWatchedAt(watchHistory) };
}

/** Update the timestamp of an entry at `index` and re-sort chronologically. */
export function updateWatchEntry(entries: readonly WatchEntry[], index: number, ts: number | null) {
  if (index < 0 || index >= entries.length) {
    const watchHistory = sortWatchHistory(entries);
    return { watchHistory, watchedAt: latestWatchedAt(watchHistory) };
  }
  const next = entries.map((entry, idx) => (idx === index ? { ts: toTimestamp(ts) } : entry));
  const watchHistory = sortWatchHistory(next);
  return { watchHistory, watchedAt: latestWatchedAt(watchHistory) };
}

/** Remove the entry at `index` and recompute sorted history + latest watchedAt. */
export function removeWatchEntryAt(entries: readonly WatchEntry[], index: number) {
  const next = entries.filter((_, idx) => idx !== index);
  const watchHistory = sortWatchHistory(next);
  return { watchHistory, watchedAt: latestWatchedAt(watchHistory) };
}
