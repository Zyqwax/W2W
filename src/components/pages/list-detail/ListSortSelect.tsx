import type { ListSort } from "@/lib/list-sort";

export default function ListSortSelect({ value, onChange, language, movieOnly }: { value: ListSort; onChange: (value: ListSort) => void; language: string; movieOnly: boolean }) {
  const tr = language === "tr";
  return <label className="mb-5 flex flex-wrap items-center gap-3 text-sm font-medium text-text">
    <span>{tr ? "Sırala" : "Sort by"}</span>
    <select value={value} onChange={(event) => onChange(event.target.value as ListSort)} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
      <option value="default">{tr ? "Varsayılan" : "Default"}</option>
      <option value="title-asc">{tr ? "İsim (A–Z)" : "Title (A–Z)"}</option>
      <option value="title-desc">{tr ? "İsim (Z–A)" : "Title (Z–A)"}</option>
      {movieOnly && <option value="release-new">{tr ? "Çıkış tarihi (yeniden eskiye)" : "Release date (newest first)"}</option>}
      {movieOnly && <option value="release-old">{tr ? "Çıkış tarihi (eskiden yeniye)" : "Release date (oldest first)"}</option>}
    </select>
  </label>;
}
