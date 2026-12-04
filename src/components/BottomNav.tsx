"use client";

import { Compass, Home, Inbox, LayoutList, LogOut, Search, Tv, User } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { useAuth } from "@/context/AuthContext";
import { translate } from "@/lib/i18n";
import Avatar from "@/components/ui/Avatar";

const navItems = [
  { key: "home", href: "/app", icon: Home },
  { key: "tv", href: "/series", icon: Tv },
  { key: "discover", href: "/search", icon: Compass },
  { key: "lists", href: "/lists", icon: LayoutList },
  { key: "profile", href: "/profile", icon: User },
];

const PUBLIC_ROUTES = new Set(["/", "/login", "/privacy", "/terms", "/data-management"]);

function activePath(pathname, href) {
  return href === "/app" ? pathname === "/app" : pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationItem({ item, pathname, label, compact = false }) {
  const Icon = item.icon;
  const active = activePath(pathname, item.href);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={clsx(
        "group flex items-center gap-2.5 rounded-[10px] px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        compact ? "min-h-12 flex-col justify-center gap-1 px-1 text-[11px]" : "min-h-9",
        active ? "bg-surface-2 text-text" : "text-muted hover:bg-surface-2/60 hover:text-text",
      )}
    >
      <Icon size={compact ? 18 : 16} strokeWidth={1.5} className={active ? "text-accent" : "text-muted group-hover:text-text"} aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, language, logout } = useAuth();
  const [queryText, setQueryText] = useState("");
  const t = (key: string, values?: Record<string, any>) => translate(language, key, values);
  const hidden = !user || PUBLIC_ROUTES.has(pathname);

  const submitSearch = (event) => {
    event.preventDefault();
    const value = queryText.trim();
    if (value) {
      sessionStorage.setItem("w2w_searchQuery", value);
      if (pathname === "/search") window.dispatchEvent(new CustomEvent("w2w-search-query", { detail: value }));
    }
    router.push("/search");
    setQueryText("");
  };

  if (hidden) return null;

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-surface px-4 py-6 lg:flex">
        <Link href="/app" aria-label={t("nav.homeLink")} className="mb-8 flex items-center gap-2.5 rounded-[10px] px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <Image src="/icon.svg" alt="" width={28} height={28} className="h-7 w-7 rounded-md" priority />
          <span className="font-syne text-lg font-medium tracking-tight text-text">SHADE</span>
        </Link>
        <p className="mb-2 px-3 text-xs font-normal text-faint">{language === "en" ? "Your space" : "Alanım"}</p>
        <nav className="flex flex-col gap-1" aria-label={t("nav.main")}>
          {navItems.map((item) => <NavigationItem key={item.href} item={item} pathname={pathname} label={item.key === "tv" ? (language === "tr" ? "Diziler" : "Series") : t(`nav.${item.key}`)} />)}
        </nav>
        <Link href="/recommendations" className={clsx("mt-1 flex min-h-9 items-center gap-2.5 rounded-[10px] px-3 text-sm font-medium transition-colors duration-150", activePath(pathname, "/recommendations") ? "bg-surface-2 text-text" : "text-muted hover:bg-surface-2/60 hover:text-text")}>
          <Inbox size={16} strokeWidth={1.5} className={activePath(pathname, "/recommendations") ? "text-accent" : "text-muted"} aria-hidden="true" />
          <span className="flex-1">{language === "en" ? "Recommendations" : "Öneriler"}</span>
        </Link>
        <div className="mt-auto border-t border-border pt-4">
          <Link href="/profile" className="mb-2 flex items-center gap-3 rounded-[10px] p-2 transition-colors duration-150 hover:bg-surface-2">
            <Avatar user={user} size={32} alt={user.displayName || t("nav.user")} />
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-text">{user.displayName || t("nav.user")}</span>
          </Link>
          <button type="button" onClick={logout} className="flex min-h-9 w-full items-center gap-2.5 rounded-[10px] px-3 text-sm font-medium text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <LogOut size={16} strokeWidth={1.5} aria-hidden="true" />{t("nav.logout")}
          </button>
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-bg px-4 lg:left-64 lg:px-8">
        <Link href="/app" className="flex items-center gap-2 lg:hidden" aria-label={t("nav.homeLink")}>
          <Image src="/icon.svg" alt="" width={28} height={28} className="rounded-md" priority />
          <span className="font-syne text-lg font-medium text-text">SHADE</span>
        </Link>
        <div className="hidden min-w-0 flex-1 text-sm font-medium text-muted lg:block">{activePath(pathname, "/recommendations") ? (language === "tr" ? "Öneriler" : "Recommendations") : activePath(pathname, "/series") ? (language === "tr" ? "Diziler" : "Series") : t(`nav.${navItems.find((item) => activePath(pathname, item.href))?.key || "home"}`)}</div>
        <form onSubmit={submitSearch} role="search" className="relative ml-auto flex h-10 w-[min(48vw,384px)] items-center gap-2 rounded-[10px] border border-border bg-surface px-3 transition-colors duration-150 focus-within:border-accent sm:w-[min(54vw,384px)] lg:ml-0 lg:px-3.5">
          <Search size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
          <input value={queryText} onChange={(event) => setQueryText(event.target.value)} type="search" placeholder={t("nav.search")} aria-label={t("nav.search")} className="h-full min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-faint" />
          <button type="submit" className="sr-only">{language === "en" ? "Search films" : "Film ara"}</button>
        </form>
        <Link href="/recommendations" aria-label={language === "en" ? "Recommendations" : "Öneriler"} className="relative ml-3 grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-border bg-surface text-muted transition-colors duration-150 hover:border-accent/40 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <Inbox size={16} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-border bg-surface px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-1 lg:hidden" aria-label={t("nav.mobile")}>
        {navItems.map((item) => <NavigationItem key={item.href} compact item={item} pathname={pathname} label={item.key === "tv" ? (language === "tr" ? "Diziler" : "Series") : t(`nav.${item.key}`)} />)}
      </nav>
    </>
  );
}
