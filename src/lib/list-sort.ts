export type ListSort = "default" | "title-asc" | "title-desc" | "release-new" | "release-old";

type Sortable = { title?: string | null; name?: string | null; releaseDate?: string | null; release_date?: string | null };

export function sortListItems<T extends Sortable>(items: T[], sort: ListSort, language: string): T[] {
  if (sort === "default") return items;
  const collator = new Intl.Collator(language === "tr" ? "tr-TR" : "en-US", { sensitivity: "base", numeric: true });
  const byTitle = (a: T, b: T) => collator.compare(a.title || a.name || "", b.title || b.name || "");
  return [...items].sort((a, b) => {
    if (sort === "title-asc") return byTitle(a, b);
    if (sort === "title-desc") return byTitle(b, a);
    const aDate = Date.parse(a.releaseDate || a.release_date || "");
    const bDate = Date.parse(b.releaseDate || b.release_date || "");
    if (!Number.isFinite(aDate) || !Number.isFinite(bDate)) {
      if (Number.isFinite(aDate)) return -1;
      if (Number.isFinite(bDate)) return 1;
      return byTitle(a, b);
    }
    return (sort === "release-new" ? bDate - aDate : aDate - bDate) || byTitle(a, b);
  });
}
