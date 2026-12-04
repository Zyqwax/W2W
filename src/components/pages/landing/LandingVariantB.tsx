"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronDown, Dices, Star, XCircle } from "lucide-react";
import { LANDING_COPY, type LandingViewProps } from "./types";
import { LandingFeaturesGrid, LandingFooter, LandingNavbar, LandingPosterCard } from "./shared";

export default function LandingVariantB({
  lang,
  onToggleLang,
  items,
  selectedItem,
  onSelectItem,
  onShuffle,
  onPrimaryAction,
  isSignedIn,
}: LandingViewProps) {
  const copy = LANDING_COPY[lang];
  const wallPosters = items.filter((item) => Boolean(item.posterPath)).slice(0, 12);

  return (
    <div className="min-h-dvh bg-bg text-text">
      <LandingNavbar
        lang={lang}
        onToggleLang={onToggleLang}
        onPrimaryAction={onPrimaryAction}
        isSignedIn={isSignedIn}
      />

      {/* Centered Poster-Wall Gate Hero */}
      <section className="relative isolate flex min-h-[78vh] items-center justify-center overflow-hidden border-b border-border px-4 py-20 sm:px-6 lg:px-8">
        {wallPosters.length > 0 && (
          <div
            className="pointer-events-none absolute inset-0 grid grid-cols-3 gap-3 opacity-25 sm:grid-cols-4 md:grid-cols-6"
            aria-hidden="true"
          >
            {wallPosters.map((item) => (
              <div key={`${item.mediaType}-${item.id}`} className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface">
                {item.posterPath && (
                  <Image
                    src={`https://image.tmdb.org/t/p/w342${item.posterPath}`}
                    alt=""
                    fill
                    sizes="200px"
                    className="object-cover"
                    unoptimized
                  />
                )}
              </div>
            ))}
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(11_15_26_/_70%)_0%,rgb(11_15_26_/_96%)_68%)]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg/85 via-transparent to-bg" />

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/90 px-4 py-1.5 text-xs font-medium text-accent backdrop-blur-sm">
            <span className="inline-block h-2 w-2 rounded-full bg-accent-alt" aria-hidden="true" />
            <span>{copy.badge}</span>
          </div>

          <h1 className="mt-6 font-syne text-4xl font-medium leading-[1.06] tracking-tight text-text sm:text-6xl">
            {copy.h1}
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">
            {copy.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onPrimaryAction}
              className="inline-flex min-h-12 items-center gap-2 rounded-[10px] bg-accent px-7 text-sm font-semibold text-bg shadow-lg transition-colors duration-150 hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>{isSignedIn ? copy.primaryCtaSignedIn : copy.primaryCta}</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
            {!isSignedIn && (
              <Link
                href="/login"
                className="inline-flex min-h-12 items-center gap-2 rounded-[10px] border border-border bg-surface/90 px-5 text-sm font-medium text-text backdrop-blur-sm transition-colors duration-150 hover:border-accent/40 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>{copy.loginBtn}</span>
              </Link>
            )}
          </div>

          {selectedItem && (
            <div className="mx-auto mt-8 inline-flex max-w-full flex-wrap items-center justify-center gap-2.5 rounded-full border border-border bg-surface/90 px-4 py-2 text-xs backdrop-blur-md">
              <span className="text-muted">{copy.featuredPrefix}</span>
              <span className="max-w-[200px] truncate font-medium text-text">{selectedItem.title}</span>
              {selectedItem.voteAverage > 0 && (
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-warning">
                  <Star size={11} strokeWidth={1.5} className="fill-warning text-warning" />
                  {selectedItem.voteAverage.toFixed(1)}
                </span>
              )}
              <button
                type="button"
                onClick={onShuffle}
                className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 font-medium text-accent transition-colors duration-150 hover:bg-accent hover:text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Dices size={12} strokeWidth={1.6} aria-hidden="true" />
                <span>{copy.swapShort}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Anti-Doomscrolling & Motto Section */}
      <section id="neden-shade" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-xs font-medium tracking-wider text-accent-alt">{copy.antiScrollEyebrow}</p>
          <h2 className="mt-2 font-syne text-3xl font-medium tracking-tight text-text sm:text-4xl">
            {copy.antiScrollTitle}
          </h2>
          <p className="mt-4 text-base leading-7 text-muted">{copy.antiScrollLead}</p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-7">
            <p className="font-mono text-xs font-medium tracking-wider text-accent-alt">{copy.badCardEyebrow}</p>
            <h3 className="mt-1.5 font-syne text-2xl font-medium text-text">{copy.badCardTitle}</h3>
            <ul className="mt-5 space-y-3.5">
              {copy.badPoints.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-6 text-muted">
                  <XCircle size={18} strokeWidth={1.6} className="mt-0.5 shrink-0 text-accent-alt" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-accent/35 bg-surface p-6 sm:p-7">
            <p className="font-mono text-xs font-medium tracking-wider text-accent">{copy.goodCardEyebrow}</p>
            <h3 className="mt-1.5 font-syne text-2xl font-medium text-text">{copy.goodCardTitle}</h3>
            <ul className="mt-5 space-y-3.5">
              {copy.goodPoints.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-6 text-text/90">
                  <CheckCircle2 size={18} strokeWidth={1.6} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Live Trending Strip */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-medium tracking-wider text-accent-alt">{copy.trendingEyebrow}</p>
            <h2 className="mt-1 font-syne text-2xl font-medium tracking-tight text-text sm:text-3xl">
              {copy.trendingTitle}
            </h2>
          </div>
          <p className="text-xs text-muted">{copy.trendingHint}</p>
        </div>

        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-3 scrollbar-hide sm:mx-0 sm:px-0">
          {items.map((item, idx) => (
            <LandingPosterCard
              key={`${item.mediaType}-${item.id}`}
              item={item}
              lang={lang}
              active={selectedItem?.id === item.id && selectedItem?.mediaType === item.mediaType}
              onClick={() => onSelectItem(idx)}
            />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="nasil-calisir" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="font-mono text-xs font-medium tracking-wider text-accent">{copy.howEyebrow}</p>
          <h2 className="mt-2 font-syne text-2xl font-medium tracking-tight text-text sm:text-3xl">
            {copy.howTitle}
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {copy.steps.map((step) => (
            <div key={step.num} className="rounded-2xl border border-border bg-surface p-6">
              <span className="font-mono text-xs font-semibold text-accent-alt">{step.num}</span>
              <h3 className="mt-2 font-syne text-xl font-medium text-text">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <LandingFeaturesGrid lang={lang} />

      {/* FAQ */}
      <section id="sss" className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="font-mono text-xs font-medium tracking-wider text-accent">{copy.faqEyebrow}</p>
          <h2 className="mt-2 font-syne text-2xl font-medium tracking-tight text-text sm:text-3xl">{copy.faqTitle}</h2>
        </div>

        <div className="space-y-3">
          {copy.faqs.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-2xl border border-border bg-surface px-5 py-4 transition-colors open:border-accent/35"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-text sm:text-base">
                <span>{faq.q}</span>
                <ChevronDown
                  size={18}
                  strokeWidth={1.6}
                  className="shrink-0 text-muted transition-transform duration-150 group-open:rotate-180 group-open:text-accent"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 border-t border-border pt-3 text-sm leading-6 text-muted">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <LandingFooter lang={lang} onPrimaryAction={onPrimaryAction} isSignedIn={isSignedIn} />
    </div>
  );
}
