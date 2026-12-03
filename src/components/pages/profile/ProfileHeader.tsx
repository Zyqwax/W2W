import Link from "next/link";
import { Eye, Settings2, Share2, Shield } from "lucide-react";
import Avatar from "@/components/ui/Avatar";

export default function ProfileHeader({ user, isAdmin = false, language, onShare, onOpenSettings, t }) {
  const en = language === "en";
  return (
    <header className="rounded-2xl border border-border bg-surface">
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar
            user={user}
            size={72}
            alt={user.displayName || user.email || (en ? "Profile avatar" : "Profil fotoğrafı")}
            className="shrink-0 border border-border"
          />
          <div className="min-w-0">
            <p className="text-xs font-medium text-accent">{en ? "My archive" : "Profilim"}</p>
            <h1 className="mt-0.5 truncate font-syne text-2xl font-medium text-text sm:text-3xl">
              {user.displayName || (en ? "User" : "Kullanıcı")}
            </h1>
            <p className="mt-0.5 truncate text-sm text-muted">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 sm:justify-end">
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-accent/40 bg-accent/10 px-3.5 text-xs font-medium text-accent transition-colors duration-150 hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex-none sm:text-sm"
            >
              <Shield size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>Admin Panel</span>
            </Link>
          )}
          <Link
            href={`/u/${user.uid}?preview=1`}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-border bg-surface-2 px-3.5 text-xs font-medium text-text transition-colors duration-150 hover:border-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex-none sm:text-sm"
          >
            <Eye size={16} strokeWidth={1.5} aria-hidden="true" />
            <span>{en ? "Guest view" : "Misafir gözü"}</span>
          </Link>
          <button
            type="button"
            onClick={onShare}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-border bg-surface-2 px-3.5 text-xs font-medium text-text transition-colors duration-150 hover:border-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex-none sm:text-sm"
          >
            <Share2 size={16} strokeWidth={1.5} aria-hidden="true" />
            <span>{t("profile.share")}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-border bg-surface-2 px-3.5 text-xs font-medium text-text transition-colors duration-150 hover:border-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex-none sm:text-sm"
          >
            <Settings2 size={16} strokeWidth={1.5} aria-hidden="true" />
            <span>{t("settings.title")}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
