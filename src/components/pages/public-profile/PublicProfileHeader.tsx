import { ArrowLeft } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import FriendshipButton from "./FriendshipButton";

export default function PublicProfileHeader({ targetUser, isFriend, isPreview = false, requestStatus, language, onBack, onToggleFriend, t }) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto max-w-5xl px-4 pb-8 pt-4 sm:px-6 sm:pb-8 md:px-8">
        <button
          type="button"
          onClick={onBack}
          className="mb-8 inline-flex min-h-10 items-center gap-2 rounded-[10px] px-3 text-sm font-medium text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          {t("publicProfile.back")}
        </button>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar
              user={targetUser}
              size={80}
              alt={targetUser.displayName || "Profile avatar"}
              className="border border-border"
            />
            <div className="min-w-0">
              <p className="mb-1 text-xs font-medium text-accent">{t("publicProfile.eyebrow")}</p>
              <h1 className="truncate font-syne text-2xl font-medium text-text sm:text-3xl">
                {targetUser.displayName || "Kullanıcı"}
              </h1>
              <p className="mt-1 text-sm text-muted">
                {language === "en" ? "Public film & series archive" : "Herkese açık film ve dizi arşivi"}
              </p>
            </div>
          </div>

          {!isPreview && (
            <FriendshipButton
              isFriend={isFriend}
              requestStatus={requestStatus}
              language={language}
              onToggleFriend={onToggleFriend}
              t={t}
            />
          )}
        </div>
      </div>
    </header>
  );
}
