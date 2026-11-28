"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Film, Plus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { notifyDataChanged } from "@/lib/store-client";
import PageLoading from "@/components/ui/PageLoading";

type Recommendation = { senderId: string; senderName: string; movieId: string; title: string | null; originalTitle: string | null; posterPath: string | null; createdAt: string; savedMovieId: string | null; watched: boolean | null };

export default function RecommendationsPage() {
  const { user, loading: authLoading, language } = useAuth();
  const { movies } = useAppData();
  const [items, setItems] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const en = language === "en";
  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch(`/api/recommendations?lang=${encodeURIComponent(language)}`).then((response) => { if (!response.ok) throw new Error(); return response.json(); }).then((rows) => { if (active) setItems(rows); }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user, language]);
  const save = async (item: Recommendation) => {
    setSaving(`${item.senderId}:${item.movieId}`);
    setError(false);
    try {
      const response = await fetch("/api/recommendations", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "save", senderId: item.senderId, movieId: item.movieId }) });
      if (!response.ok) throw new Error();
      notifyDataChanged();
      setItems((current) => current.map((row) => row.movieId === item.movieId ? { ...row, savedMovieId: item.movieId } : row));
    } catch { setError(true); } finally { setSaving(null); }
  };
  if (authLoading || (user && loading)) return <PageLoading />;
  if (!user) return <main className="p-8"><Link href="/login">{en ? "Sign in" : "Giriş yap"}</Link></main>;
  return <main className="mx-auto max-w-4xl px-4 py-8 text-text sm:px-8">
    <p className="text-xs font-bold uppercase tracking-widest text-accent">W2W</p>
    <h1 className="mt-2 text-3xl font-extrabold">{en ? "Recommendations" : "Öneriler"}</h1>
    <p className="mt-2 text-sm text-muted">{en ? "Films your friends think you might like." : "Arkadaşlarının senin için seçtiği filmler."}</p>
    {error && <p role="alert" className="mt-5 text-sm text-danger">{en ? "Something went wrong. Please try again." : "Bir sorun oluştu. Lütfen tekrar dene."}</p>}
    {!error && items.length === 0 && <p className="mt-8 rounded-2xl border border-dashed border-border p-6 text-muted">{en ? "No recommendations yet." : "Henüz gelen bir önerin yok."}</p>}
    <div className="mt-8 grid gap-3">{items.map((item) => {
      const mine = movies?.find((movie) => String(movie.id) === item.movieId);
      const watched = Boolean(item.watched || mine?.isWatched);
      const saved = Boolean(item.savedMovieId || mine?.status === "wishlist");
      const key = `${item.senderId}:${item.movieId}`;
      return <article key={key} className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4">
        <Link href={`/movie/${item.movieId}`} className="relative h-24 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-2">{item.posterPath ? <Image src={`https://image.tmdb.org/t/p/w185${item.posterPath}`} alt="" fill sizes="64px" className="object-cover" unoptimized /> : <Film className="m-auto mt-8 text-muted" />}</Link>
        <div className="min-w-0 flex-1"><Link href={`/movie/${item.movieId}`} className="block truncate font-bold hover:text-accent">{item.title || item.originalTitle || (en ? "Film" : "Film")}</Link><p className="mt-1 text-sm text-muted"><Link href={`/u/${item.senderId}`} className="font-semibold hover:text-accent">{item.senderName}</Link> {en ? "recommended this" : "önerdi"}</p></div>
        <button type="button" disabled={saved || watched || Boolean(saving)} onClick={() => save(item)} className="inline-flex min-h-11 items-center gap-1 rounded-xl bg-accent px-3 text-xs font-bold text-white disabled:bg-surface-2 disabled:text-muted sm:text-sm"><Plus size={16} />{watched ? (en ? "Watched" : "İzlendi") : saved ? (en ? "In watchlist" : "Listende") : saving === key ? (en ? "Adding…" : "Ekleniyor…") : (en ? "Add to watchlist" : "İstek listesine ekle")}</button>
      </article>;
    })}</div>
  </main>;
}
