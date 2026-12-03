import { UserCheck, UserPlus } from "lucide-react";

export default function FriendshipButton({ isFriend, requestStatus, language, onToggleFriend, t }) {
  if (isFriend) {
    return (
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <button
          type="button"
          onClick={onToggleFriend}
          aria-label={t("publicProfile.removeFriend")}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] border border-border bg-surface-2 px-4 text-sm font-medium text-text transition-colors duration-150 hover:border-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <UserCheck size={16} strokeWidth={1.5} aria-hidden="true" />
          {t("publicProfile.friend")}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggleFriend}
      disabled={requestStatus === "loading" || requestStatus === "error"}
      className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[10px] bg-accent px-4 text-sm font-medium text-bg transition-[filter] duration-150 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 sm:w-auto"
    >
      <UserPlus size={16} strokeWidth={1.5} aria-hidden="true" />
      {requestStatus === "incoming" ? (language === "en" ? "Accept request" : "İsteği kabul et") : requestStatus === "outgoing" ? (language === "en" ? "Cancel request" : "İsteği iptal et") : requestStatus === "error" ? (language === "en" ? "Requests unavailable" : "İstekler yüklenemedi") : t("publicProfile.addFriend")}
    </button>
  );
}
