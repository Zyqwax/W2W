"use client";

import { useMemo, useState } from "react";
import { PublicMovieCard } from "./PublicListGrid";
import HorizontalMovieRail from "@/components/HorizontalMovieRail";

export default function CompareMovies({ ownerName, publicLists, publicListMovies, myMovies, moviesLoading, language, t }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("common");
  const en = language === "en";
  const available = publicLists.some((list) => list.id === "watched");
  const loaded = Object.prototype.hasOwnProperty.call(publicListMovies, "watched");
  const groups = useMemo(() => {
    const mine = (myMovies || []).filter((movie) => movie.isWatched);
    const theirs = publicListMovies.watched || [];
    const mineIds = new Set(mine.map((movie) => String(movie.id)));
    const theirIds = new Set(theirs.map((movie) => String(movie.id)));
    return {
      common: theirs.filter((movie) => mineIds.has(String(movie.id))),
      mine: mine.filter((movie) => !theirIds.has(String(movie.id))),
      theirs: theirs.filter((movie) => !mineIds.has(String(movie.id))),
    };
  }, [myMovies, publicListMovies]);
  const tabs = [
    { id: "common", label: en ? "Both watched" : "İkiniz de izlediniz" },
    { id: "mine", label: en ? "Only you watched" : "Sadece sen izledin" },
    { id: "theirs", label: en ? "Only they watched" : "Sadece o izledi" },
  ];
  return (
    <section className="mb-8 rounded-2xl border border-border bg-surface p-5" aria-label={en ? "Compare films" : "Filmleri karşılaştır"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-lg font-bold">{en ? "Compare watched films" : "İzlenen filmleri karşılaştır"}</h2><p className="mt-1 text-sm text-muted">{en ? `See what you and ${ownerName} have watched.` : `Senin ve ${ownerName} adlı kişinin izlediklerini gör.`}</p></div>
        {available && <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="min-h-11 rounded-xl bg-accent px-4 text-sm font-bold text-white">{open ? (en ? "Close" : "Kapat") : (en ? "Compare" : "Karşılaştır")}</button>}
      </div>
      {!available && <p className="mt-4 text-sm text-muted">{en ? "This user's watched list is private or unavailable. They can make it public in Lists." : "Bu kişinin izlenenler listesi gizli veya erişilemiyor. Listeler sayfasından herkese açık yapabilir."}</p>}
      {open && available && ((!loaded || moviesLoading) ? <p className="mt-4 text-sm text-muted">{t("common.loading")}</p> : <div className="mt-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label={en ? "Comparison filters" : "Karşılaştırma filtreleri"}>{tabs.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-pressed={tab === item.id} className={`min-h-10 rounded-full px-4 text-sm font-semibold ${tab === item.id ? "bg-accent text-white" : "bg-surface-2 text-text"}`}>{item.label} · {groups[item.id].length}</button>)}</div>
        {groups[tab].length ? <HorizontalMovieRail className="mt-4 flex gap-3 overflow-x-auto pb-2">{groups[tab].map((movie) => <PublicMovieCard key={movie.id} movie={movie} ownerWatchedLabel={t("publicProfile.ownerWatched", { name: ownerName })} viewerWatchedLabel={t("publicProfile.viewerWatched")} viewerListLabel={t("publicProfile.viewerList")} />)}</HorizontalMovieRail> : <p className="mt-4 text-sm text-muted">{en ? "No films in this group yet." : "Bu grupta henüz film yok."}</p>}
      </div>)}
    </section>
  );
}
