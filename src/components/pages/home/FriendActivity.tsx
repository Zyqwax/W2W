"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Film } from "lucide-react";

type Activity = { userId: string; userName: string; movieId: string; title: string | null; originalTitle: string | null; watchedAt: string | null };
export default function FriendActivity({ language }: { language: string }) {
  const [items, setItems] = useState<Activity[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const en = language === "en";
  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (document.hidden) return;
      fetch(`/api/activity?lang=${encodeURIComponent(language)}`).then((response) => { if (!response.ok) throw new Error(); return response.json(); }).then((rows) => { if (active) { setItems(rows); setState("ready"); } }).catch(() => { if (active) setState("error"); });
    };
    const onVisibilityChange = () => { if (!document.hidden) refresh(); };
    refresh();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisibilityChange); };
  }, [language]);
  return <section aria-labelledby="friend-activity"><h2 id="friend-activity" className="mb-5 text-2xl font-extrabold">{en ? "Friend activity" : "Arkadaş aktiviteleri"}</h2>
    {state === "loading" ? <p className="text-sm text-muted">{en ? "Loading…" : "Yükleniyor…"}</p> : state === "error" ? <p className="text-sm text-danger">{en ? "Could not load activity." : "Aktiviteler yüklenemedi."}</p> : !items.length ? <p className="rounded-2xl bg-surface-2 p-5 text-sm text-muted">{en ? "No public friend activity yet." : "Henüz herkese açık arkadaş aktivitesi yok."}</p> : <div className="divide-y divide-border rounded-2xl border border-border bg-surface px-5">{items.map((item) => <div key={`${item.userId}:${item.movieId}`} className="flex items-center gap-3 py-4 text-sm"><Film size={18} className="shrink-0 text-accent" /><p className="min-w-0 flex-1"><Link href={`/u/${item.userId}`} className="font-bold hover:text-accent">{item.userName}</Link>{" "}<Link href={`/movie/${item.movieId}`} className="font-bold hover:text-accent">{item.title || item.originalTitle || "Film"}</Link>{en ? " watched" : " filmini izledi"}</p>{item.watchedAt && <time dateTime={item.watchedAt} className="shrink-0 text-xs text-muted">{new Intl.DateTimeFormat(en ? "en-US" : "tr-TR", { dateStyle: "medium" }).format(new Date(item.watchedAt))}</time>}</div>)}</div>}
  </section>;
}
