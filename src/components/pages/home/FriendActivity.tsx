"use client";

import { memo, useEffect, useState } from "react";
import Link from "next/link";
import { Film } from "lucide-react";

type Activity = { userId: string; userName: string; movieId: string; title: string | null; originalTitle: string | null; watchedAt: string | null };

const ACTIVITY_CACHE_TTL_MS = 120000;
const activityCache = new Map<string, { expiresAt: number; items: Activity[] }>();

function FriendActivity({ language }: { language: string }) {
  const [{ items, state }, setActivityState] = useState<{ items: Activity[]; state: "loading" | "ready" | "error" }>(() => {
    const cached = activityCache.get(language);
    if (cached && cached.expiresAt > Date.now()) {
      return { items: cached.items, state: "ready" };
    }
    return { items: [], state: "loading" };
  });
  const en = language === "en";

  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (document.hidden) return;
      fetch(`/api/activity?lang=${encodeURIComponent(language)}`)
        .then((response) => {
          if (!response.ok) throw new Error();
          return response.json();
        })
        .then((rows) => {
          activityCache.set(language, { expiresAt: Date.now() + ACTIVITY_CACHE_TTL_MS, items: rows });
          if (active) setActivityState({ items: rows, state: "ready" });
        })
        .catch(() => {
          if (active && !activityCache.has(language)) {
            setActivityState((prev) => ({ ...prev, state: "error" }));
          }
        });
    };
    const onVisibilityChange = () => {
      if (document.hidden) return;
      const entry = activityCache.get(language);
      if (!entry || entry.expiresAt <= Date.now()) refresh();
    };
    const current = activityCache.get(language);
    if (current && current.expiresAt > Date.now()) {
      queueMicrotask(() => {
        if (active) setActivityState({ items: current.items, state: "ready" });
      });
    } else {
      refresh();
    }
    const timer = window.setInterval(refresh, ACTIVITY_CACHE_TTL_MS);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [language]);

  return <section aria-labelledby="friend-activity"><h2 id="friend-activity" className="mb-5 text-2xl font-medium tracking-tight">{en ? "Friend activity" : "Arkadaş aktiviteleri"}</h2>
    {state === "loading" ? <p className="text-sm text-muted">{en ? "Loading…" : "Yükleniyor…"}</p> : state === "error" ? <p className="text-sm text-danger">{en ? "Could not load activity" : "Aktiviteler yüklenemedi"}</p> : !items.length ? <p className="rounded-xl bg-surface-2 p-5 text-sm text-muted">{en ? "No public friend activity yet" : "Henüz herkese açık arkadaş aktivitesi yok"}</p> : <div className="divide-y divide-border rounded-xl border border-border bg-surface px-5">{items.map((item) => <div key={`${item.userId}:${item.movieId}`} className="flex items-center gap-3 py-3.5 text-sm"><Film size={16} strokeWidth={1.5} className="shrink-0 text-muted" /><p className="min-w-0 flex-1"><Link href={`/u/${item.userId}`} className="font-medium hover:text-accent">{item.userName}</Link>{" "}<Link href={`/movie/${item.movieId}`} className="font-medium hover:text-accent">{item.title || item.originalTitle || "Film"}</Link>{en ? " watched" : " filmini izledi"}</p>{item.watchedAt && <time dateTime={item.watchedAt} className="shrink-0 font-mono text-xs tabular-nums text-muted">{new Intl.DateTimeFormat(en ? "en-US" : "tr-TR", { dateStyle: "medium" }).format(new Date(item.watchedAt))}</time>}</div>)}</div>}
  </section>;
}

export default memo(FriendActivity);
