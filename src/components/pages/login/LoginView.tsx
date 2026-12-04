"use client";

import { ArrowLeft, CheckCircle2, Dices, ShieldCheck, Tv } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { TV_STATUS_DOTS } from "@/components/pages/landing/shared";

const LOGIN_COPY = {
  tr: {
    backHome: "Ana Sayfa",
    badge: "SHADE • Shade Helps Audience Discover Entertainment",
    heroTitle: "Kaydırmayı Bırak, İzlemeye Başla.",
    heroSubtitle:
      "Dijital platformlar arasında saatlerce gezinmeyi bırak. Sana en uygun film ve diziyi saniyeler içinde keşfet.",
    bullets: [
      { id: "pick", text: "'Ne İzlesem?' ile o akşamın filmini tek tıkla seç" },
      { id: "tv", text: "Film ve dizileri 5 renkli izleme durumuyla düzenle" },
      { id: "free", text: "Tamamen ücretsiz, reklamsız ve kurulabilir PWA" },
    ],
    footerTag: "shade.tr • Less Scrolling, More Watching",
    cardTitle: "Arşivine giriş yap",
    signingInLabel: "Google'a yönlendiriliyor...",
    divider: "Tek tıkla güvenli giriş",
    reassurance: "Şifre gerektirmez; Google hesabınla saniyeler içinde başla.",
    privacyLink: "Gizlilik & KVKK",
    termsLink: "Kullanım Koşulları",
    dataLink: "Veri Yönetimi",
  },
  en: {
    backHome: "Home",
    badge: "SHADE • Shade Helps Audience Discover Entertainment",
    heroTitle: "Less Scrolling, More Watching.",
    heroSubtitle:
      "Put on your 3D glasses for streaming. Find what to watch across platforms in seconds, not hours.",
    bullets: [
      { id: "pick", text: "Pick tonight's film in one click with 'What to Watch?'" },
      { id: "tv", text: "Track movies & series with 5 clear status colors" },
      { id: "free", text: "Free, ad-free, and installable as a mobile PWA" },
    ],
    footerTag: "shade.tr • Less Scrolling, More Watching",
    cardTitle: "Sign in to your archive",
    signingInLabel: "Redirecting to Google...",
    divider: "One-click secure sign-in",
    reassurance: "No password needed—start in seconds with Google.",
    privacyLink: "Privacy & KVKK",
    termsLink: "Terms of Use",
    dataLink: "Data Management",
  },
} as const;

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path d="M12.0003 4.75C13.7703 4.75 15.3553 5.36 16.6053 6.549L20.0303 3.125C17.9503 1.19 15.2353 0 12.0003 0C7.31028 0 3.25528 2.69 1.28027 6.609L5.27028 9.704C6.21528 6.86 8.87028 4.75 12.0003 4.75Z" fill="#EA4335" />
      <path d="M23.49 12.275C23.49 11.49 23.415 10.73 23.3 10H12V14.51H18.47C18.18 15.99 17.34 17.25 16.08 18.1L19.945 21.1C22.2 19.01 23.49 15.92 23.49 12.275Z" fill="#4285F4" />
      <path d="M5.265 14.295C5.025 13.57 4.885 12.8 4.885 12C4.885 11.2 5.02 10.43 5.265 9.705L1.275 6.61C.46 8.23 0 10.06 0 12S.46 15.77 1.28 17.39L5.265 14.295Z" fill="#FBBC05" />
      <path d="M12 24C15.24 24 17.965 22.935 19.945 21.095L16.08 18.095C15.005 18.82 13.62 19.245 12 19.245C8.87 19.245 6.215 17.135 5.265 14.29L1.275 17.385C3.255 21.31 7.31 24 12 24Z" fill="#34A853" />
    </svg>
  );
}

type LoginViewProps = {
  onLogin: () => void;
  signingIn?: boolean;
  lang: "tr" | "en";
  onToggleLang: () => void;
  posters?: string[];
  t: (key: string, values?: Record<string, any>) => string;
};

export default function LoginView({
  onLogin,
  signingIn = false,
  lang,
  onToggleLang,
  posters = [],
  t,
}: LoginViewProps) {
  const copy = LOGIN_COPY[lang];

  return (
    <main className="grid min-h-dvh bg-bg text-text lg:grid-cols-[minmax(0,1.15fr)_minmax(28rem,0.85fr)]">
      {/* Left Cinematic Poster-Wall Panel */}
      <section className="relative hidden min-h-dvh overflow-hidden border-r border-border bg-bg lg:flex" aria-hidden="true">
        {posters.length > 0 ? (
          <div className="pointer-events-none absolute inset-0 grid grid-cols-3 gap-3 p-3 opacity-20">
            {posters.map((path, idx) => (
              <div key={`${path}-${idx}`} className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface">
                <Image
                  src={`https://image.tmdb.org/t/p/w342${path}`}
                  alt=""
                  fill
                  sizes="220px"
                  className="object-cover"
                  unoptimized
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgb(56_189_248_/_14%)_0%,transparent_50%),radial-gradient(circle_at_80%_75%,rgb(255_92_119_/_12%)_0%,transparent_50%)]" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgb(11_15_26_/_65%)_0%,rgb(11_15_26_/_96%)_78%)]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-bg/85" />

        <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
          <Link href="/" className="inline-flex w-fit items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <Image src="/icon.svg" alt="SHADE Logo" width={34} height={34} className="h-8 w-8" priority />
            <span className="font-syne text-xl font-medium tracking-tight text-text">SHADE</span>
          </Link>

          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/90 px-3.5 py-1.5 text-xs font-medium text-accent backdrop-blur-sm">
              <span className="inline-block h-2 w-2 rounded-full bg-accent-alt" />
              <span>{copy.badge}</span>
            </div>

            <h2 className="mt-6 font-syne text-5xl font-medium leading-[1.06] tracking-tight text-text xl:text-6xl">
              {copy.heroTitle}
            </h2>
            <p className="mt-4 max-w-lg text-base leading-7 text-muted">{copy.heroSubtitle}</p>

            <ul className="mt-8 space-y-3.5">
              {copy.bullets.map((item) => (
                <li key={item.id} className="flex items-center gap-3 text-sm text-text/90">
                  {item.id === "pick" && <Dices size={17} strokeWidth={1.6} className="shrink-0 text-accent-alt" />}
                  {item.id === "tv" && <Tv size={17} strokeWidth={1.6} className="shrink-0 text-accent" />}
                  {item.id === "free" && <CheckCircle2 size={17} strokeWidth={1.6} className="shrink-0 text-success" />}
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center gap-2">
              {TV_STATUS_DOTS.map((dotClass) => (
                <span key={dotClass} className={`h-2 w-2 rounded-full ${dotClass}`} />
              ))}
            </div>
          </div>

          <p className="font-mono text-xs text-faint">{copy.footerTag}</p>
        </div>
      </section>

      {/* Right Auth Panel */}
      <section className="flex min-h-dvh flex-col bg-bg px-5 py-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 lg:hidden">
            <Image src="/icon.svg" alt="SHADE Logo" width={30} height={30} className="h-7 w-7" priority />
            <span className="font-syne text-base font-medium text-text">SHADE</span>
          </Link>

          <Link
            href="/"
            className="hidden items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-accent lg:inline-flex"
          >
            <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
            <span>{copy.backHome}</span>
          </Link>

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
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-xl sm:p-8">
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-2">
              <Image src="/icon.svg" alt="" width={30} height={30} className="h-7 w-7" priority />
            </div>

            <p className="font-mono text-xs font-medium tracking-wider text-accent">SHADE</p>
            <h1 className="mt-1.5 font-syne text-3xl font-medium leading-tight tracking-tight text-text">
              {copy.cardTitle}
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-muted">{t("auth.description")}</p>

            <button
              type="button"
              onClick={onLogin}
              disabled={signingIn}
              className="mt-6 flex min-h-12 w-full items-center justify-center gap-3 rounded-[10px] bg-text px-5 text-sm font-semibold text-bg transition-colors duration-150 hover:bg-text/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-wait disabled:opacity-75"
            >
              <GoogleMark />
              <span>{signingIn ? copy.signingInLabel : t("auth.google")}</span>
            </button>

            <div className="mt-6 flex items-center gap-3 text-xs text-faint">
              <span className="h-px flex-1 bg-border" />
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={13} strokeWidth={1.6} className="text-accent" aria-hidden="true" />
                {copy.divider}
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <p className="mt-4 text-center text-xs leading-5 text-muted">{copy.reassurance}</p>
          </div>
        </div>

        <footer className="mx-auto w-full max-w-md space-y-2 text-center text-xs leading-5 text-muted">
          <p>{t("auth.privacy")}</p>
          <p className="flex flex-wrap items-center justify-center gap-3 text-faint">
            <Link href="/privacy" className="transition-colors hover:text-accent hover:underline">{copy.privacyLink}</Link>
            <span>•</span>
            <Link href="/terms" className="transition-colors hover:text-accent hover:underline">{copy.termsLink}</Link>
            <span>•</span>
            <Link href="/data-management" className="transition-colors hover:text-accent hover:underline">{copy.dataLink}</Link>
          </p>
        </footer>
      </section>
    </main>
  );
}
