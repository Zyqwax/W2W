"use client";

import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { translate } from "@/lib/i18n";
import { useAuth } from "@/context/AuthContext";

export default function ComingSoon() {
  const { language } = useAuth();
  const t = (key: string, values?: Record<string, any>) => translate(language, key, values);

  return (
    <section className="mx-auto flex min-h-[calc(100dvh-9rem)] max-w-[1440px] items-center justify-center px-4 py-10 text-text sm:px-6 lg:min-h-[calc(100dvh-6rem)] lg:px-8" aria-labelledby="coming-soon-title">
      <div className="w-full max-w-2xl rounded-2xl border border-border bg-surface p-8 text-center sm:p-12">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-surface-2 text-muted">
          <MessageCircle size={20} strokeWidth={1.5} aria-hidden="true" />
        </div>
        <p className="mt-6 text-xs font-medium text-accent">{t("comingSoon.eyebrow")}</p>
        <h1 id="coming-soon-title" className="mt-2 text-3xl font-medium leading-tight tracking-tight text-text sm:text-5xl">{t("comingSoon.title")}</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">{t("comingSoon.description")}</p>
        <Link href="/app" className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-accent px-5 text-sm font-medium text-bg transition-[filter] duration-150 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"><ArrowLeft size={16} strokeWidth={1.5} />{t("comingSoon.home")}</Link>
      </div>
    </section>
  );
}
