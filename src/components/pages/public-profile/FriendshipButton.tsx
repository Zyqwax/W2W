import { UserCheck, UserPlus } from "lucide-react";

export default function FriendshipButton({ isFriend, requestStatus, language, onToggleFriend, t }) {
  if (isFriend) {
    return (
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <button
          type="button"
          onClick={onToggleFriend}
          aria-label={t("publicProfile.removeFriend")}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-border bg-surface-2 px-5 text-sm font-semibold text-text transition-colors hover:border-accent/60 hover:bg-surface-2/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <UserCheck size={17} aria-hidden="true" />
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
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-accent px-5 text-sm font-semibold text-white transition-colors hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-auto"
    >
      <UserPlus size={17} aria-hidden="true" />
      {requestStatus === "incoming" ? (language === "en" ? "Accept request" : "İsteği kabul et") : requestStatus === "outgoing" ? (language === "en" ? "Cancel request" : "İsteği iptal et") : requestStatus === "error" ? (language === "en" ? "Requests unavailable" : "İstekler yüklenemedi") : t("publicProfile.addFriend")}
    </button>
  );
}
