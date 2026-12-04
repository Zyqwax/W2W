"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Dices, Film, Mail, Sparkles, Star, Tv, Users } from "lucide-react";
import { LANDING_COPY, type LandingItem, type LandingLang } from "./types";

export const TV_STATUS_DOTS = [
  "bg-accent",
  "bg-info",
  "bg-success",
  "bg-orange",
  "bg-danger",
] as const;

export function LandingNavbar({
  lang,
  onToggleLang,
  onPrimaryAction,
  isSignedIn,
}: {
  lang: LandingLang;
  onToggleLang: () => void;
  onPrimaryAction: () => void;
  isSignedIn: boolean;
}) {
  const copy = LANDING_COPY[lang];
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <Image src="/icon.svg" alt="SHADE Logo" width={30} height={30} className="h-7 w-7 sm:h-8 sm:w-8" priority />
          <span className="font-syne text-lg font-medium tracking-tight text-text">SHADE</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-muted md:flex" aria-label={lang === "tr" ? "Sayfa bölümleri" : "Page sections"}>
          <a href="#neden-shade" className="transition-colors duration-150 hover:text-text">{copy.navWhy}</a>
          <a href="#nasil-calisir" className="transition-colors duration-150 hover:text-text">{copy.navHow}</a>
          <a href="#sss" className="transition-colors duration-150 hover:text-text">{copy.navFaq}</a>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === "tr" ? "Switch to English" : "Türkçeye geç"}
            className="inline-flex min-h-9 items-center gap-1 rounded-[10px] border border-border bg-surface px-2.5 font-mono text-xs font-medium text-muted transition-colors duration-150 hover:border-accent/40 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className={lang === "tr" ? "text-accent" : "text-faint"}>TR</span>
            <span className="text-border">/</span>
            <span className={lang === "en" ? "text-accent" : "text-faint"}>EN</span>
          </button>

          {isSignedIn ? (
            <button
              type="button"
              onClick={onPrimaryAction}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[10px] bg-accent px-3.5 text-sm font-semibold text-bg transition-colors duration-150 hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>{copy.primaryCtaSignedIn}</span>
              <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[10px] bg-surface-2 px-3.5 text-sm font-medium text-text transition-colors duration-150 hover:bg-accent hover:text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>{copy.loginBtn}</span>
              <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function LandingPosterCard({
  item,
  lang,
  active = false,
  onClick,
}: {
  item: LandingItem;
  lang: LandingLang;
  active?: boolean;
  onClick: () => void;
}) {
  const copy = LANDING_COPY[lang];
  const isTv = item.mediaType === "tv";
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-36 shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-40"
    >
      <div
        className={`relative aspect-[2/3] overflow-hidden rounded-xl border bg-surface-2 transition-all duration-150 ${
          active ? "border-accent ring-2 ring-accent/35" : "border-border group-hover:border-accent/40"
        }`}
      >
        {item.posterPath ? (
          <Image
            src={`https://image.tmdb.org/t/p/w342${item.posterPath}`}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 144px, 160px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            unoptimized
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center text-muted">
            <Film size={22} strokeWidth={1.5} />
            <span className="text-xs">{item.title}</span>
          </div>
        )}
        {item.voteAverage > 0 && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-bg/85 px-1.5 py-0.5 font-mono text-xs tabular-nums text-text">
            <Star size={11} strokeWidth={1.5} className="fill-warning text-warning" />
            {item.voteAverage.toFixed(1)}
          </span>
        )}
        <span
          className={`absolute bottom-2 left-2 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-bg ${
            isTv ? "bg-info" : "bg-accent"
          }`}
        >
          {isTv ? copy.tvLabel : copy.movieLabel}
        </span>
      </div>
      <p className="mt-2.5 truncate text-sm font-medium text-text group-hover:text-accent">{item.title}</p>
      <p className="mt-0.5 font-mono text-xs tabular-nums text-muted">{item.year}</p>
    </button>
  );
}

export function LandingFeaturesGrid({ lang }: { lang: LandingLang }) {
  const copy = LANDING_COPY[lang];
  const icons = {
    decide: Dices,
    track: Tv,
    social: Users,
  } as const;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider text-accent">
          <Sparkles size={13} strokeWidth={1.5} aria-hidden="true" />
          {copy.featuresEyebrow}
        </p>
        <h2 className="mt-2 font-syne text-2xl font-medium tracking-tight text-text sm:text-3xl">{copy.featuresTitle}</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {copy.features.map((feat, idx) => {
          const Icon = icons[feat.key];
          return (
            <div
              key={feat.key}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 transition-colors duration-150 hover:border-accent/35"
            >
              <div>
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface-2 text-accent">
                  <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                </div>
                <h3 className="font-syne text-xl font-medium text-text">{feat.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{feat.body}</p>
              </div>
              {idx === 1 && (
                <div className="mt-5 flex items-center gap-2 border-t border-border pt-3" aria-hidden="true">
                  {TV_STATUS_DOTS.map((dotClass) => (
                    <span key={dotClass} className={`h-2.5 w-2.5 rounded-full ${dotClass}`} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function LandingFooter({
  lang,
  onPrimaryAction,
  isSignedIn,
}: {
  lang: LandingLang;
  onPrimaryAction: () => void;
  isSignedIn: boolean;
}) {
  const copy = LANDING_COPY[lang];
  return (
    <footer className="border-t border-border bg-surface/40">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-xl">
            <h2 className="font-syne text-2xl font-medium text-text sm:text-3xl">{copy.closingTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{copy.closingBody}</p>
          </div>
          <button
            type="button"
            onClick={onPrimaryAction}
            className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-[10px] bg-accent px-5 text-sm font-semibold text-bg transition-colors duration-150 hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>{isSignedIn ? copy.primaryCtaSignedIn : copy.primaryCta}</span>
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-12 grid gap-8 border-t border-border pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2">
              <Image src="/icon.svg" alt="" width={24} height={24} className="h-6 w-6" />
              <span className="font-syne text-base font-medium text-text">SHADE</span>
            </Link>
            <p className="mt-3 text-xs leading-5 text-muted">{copy.footerTagline}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text">{copy.footerProductTitle}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link href="/" className="transition-colors hover:text-accent">{copy.footerLinks.home}</Link></li>
              <li><Link href="/app" className="transition-colors hover:text-accent">{copy.footerLinks.app}</Link></li>
              <li><Link href="/login" className="transition-colors hover:text-accent">{copy.footerLinks.login}</Link></li>
              <li><a href="#neden-shade" className="transition-colors hover:text-accent">{copy.footerLinks.why}</a></li>
              <li><a href="#sss" className="transition-colors hover:text-accent">{copy.footerLinks.faq}</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text">{copy.footerLegalTitle}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link href="/privacy" className="transition-colors hover:text-accent">{copy.footerLinks.privacy}</Link></li>
              <li><Link href="/terms" className="transition-colors hover:text-accent">{copy.footerLinks.terms}</Link></li>
              <li><Link href="/data-management" className="transition-colors hover:text-accent">{copy.footerLinks.data}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text">{copy.footerSocialTitle}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <a href="https://github.com/Zyqwax/W2W" target="_blank" rel="noreferrer" className="transition-colors hover:text-accent">
                  GitHub
                </a>
              </li>
              <li>
                <a href="https://x.com/shadetr" target="_blank" rel="noreferrer" className="transition-colors hover:text-accent">
                  X (Twitter)
                </a>
              </li>
              <li>
                <a href="https://instagram.com/shadetr" target="_blank" rel="noreferrer" className="transition-colors hover:text-accent">
                  Instagram
                </a>
              </li>
              <li>
                <a href="mailto:hello@shade.tr" className="inline-flex items-center gap-1.5 transition-colors hover:text-accent">
                  <Mail size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span>hello@shade.tr</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-faint sm:flex-row sm:items-center">
          <p>© 2026 SHADE • shade.tr</p>
          <p>{copy.tmdbAttribution}</p>
        </div>
      </div>
    </footer>
  );
}
