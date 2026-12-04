import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const LEGAL_LINKS = [
  { href: "/privacy", label: "Gizlilik Politikası & KVKK" },
  { href: "/terms", label: "Kullanım Koşulları" },
  { href: "/data-management", label: "Veri Yönetimi & Çerezler" },
];

export default function LegalPageLayout({
  eyebrow,
  title,
  updatedAt,
  currentPath,
  children,
}: {
  eyebrow: string;
  title: string;
  updatedAt: string;
  currentPath: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <Image src="/icon.svg" alt="SHADE Logo" width={28} height={28} className="h-7 w-7" priority />
            <span className="font-syne text-lg font-medium text-text">SHADE</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[10px] border border-border bg-surface px-3 text-xs font-medium text-muted transition-colors hover:border-accent/40 hover:text-text"
            >
              <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Ana Sayfa</span>
            </Link>
            <Link
              href="/app"
              className="inline-flex min-h-9 items-center rounded-[10px] bg-accent px-3.5 text-xs font-semibold text-bg transition-colors hover:bg-accent/90"
            >
              Uygulamaya Git
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <nav className="mb-8 flex flex-wrap gap-2" aria-label="Yasal sayfalar">
          {LEGAL_LINKS.map((item) => {
            const active = item.href === currentPath;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-border bg-surface text-muted hover:border-accent/40 hover:text-text"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">{eyebrow}</p>
        <h1 className="mt-2 font-syne text-3xl font-medium tracking-tight text-text sm:text-4xl">{title}</h1>
        <p className="mt-2 font-mono text-xs text-faint">Son güncelleme: {updatedAt}</p>

        <article className="mt-8 space-y-8 border-t border-border pt-8 text-sm leading-7 text-muted [&_h2]:font-syne [&_h2]:text-xl [&_h2]:font-medium [&_h2]:text-text [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </article>
      </main>

      <footer className="border-t border-border bg-surface/40">
        <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-faint sm:flex-row sm:items-center sm:px-6">
          <span>© 2026 SHADE • shade.tr</span>
          <span>İletişim: <a href="mailto:hello@shade.tr" className="text-accent hover:underline">hello@shade.tr</a></span>
        </div>
      </footer>
    </div>
  );
}
