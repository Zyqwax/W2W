"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { notifyDataChanged } from "@/lib/store-client";

type RequestItem = { senderId: string; name: string };
export default function FriendRequests({ language }: { language: string }) {
  const [incoming, setIncoming] = useState<RequestItem[]>([]);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const en = language === "en";
  useEffect(() => {
    let active = true;
    const load = () => { if (document.hidden) return; fetch("/api/friend-requests").then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then((data) => { if (active) { setIncoming(data.incoming); setError(false); } }).catch(() => { if (active) setError(true); }); };
    load();
    const timer = window.setInterval(load, 30000);
    return () => { active = false; clearInterval(timer); };
  }, []);
  const act = async (userId: string, action: "accept" | "reject") => {
    setBusy(true); setError(false);
    try {
      const response = await fetch("/api/friend-requests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ userId, action }) });
      if (!response.ok) throw new Error();
      setIncoming((current) => current.filter((item) => item.senderId !== userId));
      notifyDataChanged();
    } catch { setError(true); } finally { setBusy(false); }
  };
  return <section className="rounded-2xl border border-border bg-surface p-5"><h2 className="text-lg font-bold">{en ? "Friend requests" : "Arkadaşlık istekleri"}</h2>
    {error && <p role="alert" className="mt-3 text-sm text-danger">{en ? "Could not load or update requests." : "İstekler yüklenemedi veya güncellenemedi."}</p>}
    {!incoming.length && !error && <p className="mt-3 text-sm text-muted">{en ? "No pending requests." : "Bekleyen istek yok."}</p>}
    {incoming.map((item) => <div key={item.senderId} className="mt-4 flex flex-wrap items-center gap-2"><Link href={`/u/${item.senderId}`} className="mr-auto font-semibold hover:text-accent">{item.name}</Link><button disabled={busy} onClick={() => act(item.senderId, "accept")} className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">{en ? "Accept" : "Kabul et"}</button><button disabled={busy} onClick={() => act(item.senderId, "reject")} className="rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-50">{en ? "Decline" : "Reddet"}</button></div>)}
  </section>;
}
