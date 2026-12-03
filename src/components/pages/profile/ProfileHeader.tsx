import { LogOut, Share2 } from "lucide-react";
import Avatar from "@/components/ui/Avatar";

export default function ProfileHeader({ user, language, onShare, onLogout, t }) {
  return (
    <header className="rounded-2xl border border-border bg-surface">
      <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar
            user={user}
            size={80}
            alt={user.displayName || user.email || (language === "en" ? "Profile avatar" : "Profil fotoğrafı")}
            className="border border-border"
          />
          <div className="min-w-0">
            <h1 className="truncate font-syne text-2xl font-medium text-text sm:text-3xl">
              {user.displayName || (language === "en" ? "User" : "Kullanıcı")}
            </h1>
            <p className="mt-1 truncate text-sm text-muted">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 sm:justify-end">
          <button
            type="button"
            onClick={onShare}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-[10px] border border-border bg-surface-2 px-4 text-sm font-medium text-text transition-colors duration-150 hover:border-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex-none"
          >
            <Share2 size={16} strokeWidth={1.5} aria-hidden="true" />
            {t("profile.share")}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-[10px] border border-danger/40 bg-danger/10 px-4 text-sm font-medium text-danger transition-colors duration-150 hover:bg-danger/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger sm:flex-none"
          >
            <LogOut size={16} strokeWidth={1.5} aria-hidden="true" />
            {t("profile.logout")}
          </button>
        </div>
      </div>
    </header>
  );
}
