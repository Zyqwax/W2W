import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[80dvh] flex-col items-center justify-center bg-bg px-4 py-16 text-center text-text">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-2">
          <Image src="/icon.svg" alt="SHADE Logo" width={36} height={36} className="h-9 w-9" />
        </div>
        <p className="mt-6 font-mono text-xs font-medium tracking-wider text-accent-alt">404</p>
        <h1 className="mt-2 font-syne text-3xl font-medium tracking-tight text-text">Sayfa bulunamadı</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Aradığın sayfa taşınmış ya da kaldırılmış olabilir. Ana sayfaya veya kendi arşivine dönebilirsin.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-border bg-surface-2 px-4 text-sm font-medium text-text transition-colors hover:border-accent/40 hover:text-accent"
          >
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
            <span>Ana Sayfa</span>
          </Link>
          <Link
            href="/app"
            className="inline-flex min-h-10 items-center gap-2 rounded-[10px] bg-accent px-4 text-sm font-semibold text-bg transition-colors hover:bg-accent/90"
          >
            <Compass size={16} strokeWidth={1.6} aria-hidden="true" />
            <span>Uygulamaya Git</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
