"use client";

import { useState } from "react";
import Image from "next/image";
import { X, Send, Film } from "lucide-react";

/**
 * RecommendModal — Arkadaş seçme modalı
 * Film önerisi göndermek için arkadaş listesinden birini seçer.
 */
export default function RecommendModal({
  friends,
  movieTitle,
  onSelect,
  onClose,
  t,
}) {
  const [selectedUid, setSelectedUid] = useState(null);
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!selectedUid) return;
    setSending(true);
    await onSelect(selectedUid);
    setSending(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm overflow-hidden rounded-t-2xl border border-border bg-surface animate-fade-in sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-2">
          <div className="min-w-0">
            <h2 className="text-sm font-medium text-text">{t("movie.recommend")}</h2>
            <p className="mt-0.5 flex truncate items-center gap-1.5 text-xs text-muted">
              <Film size={14} strokeWidth={1.5} className="shrink-0 text-muted" />
              {movieTitle}
            </p>
          </div>
          <button
            type="button"
            aria-label={t("common.cancel")}
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-[10px] bg-surface-2 text-muted transition-colors duration-150 hover:text-text"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Friends List */}
        <div className="px-3 pb-2 max-h-[45vh] overflow-y-auto">
          {friends.length === 0 ? (
            <div className="py-10 text-center text-muted">
              <p className="text-sm">{t("messages.needFriend")}</p>
              <p className="mt-1 text-xs text-faint">
                {t("profile.addFriend")}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              {friends.map((friend) => {
                const isSelected = selectedUid === (friend.uid || friend.id);
                return (
                  <button
                    key={friend.uid || friend.id}
                    onClick={() => setSelectedUid(friend.uid || friend.id)}
                    className={`flex w-full items-center gap-3 rounded-[10px] p-2.5 text-left transition-colors duration-150 ${
                      isSelected
                        ? "bg-surface-2 ring-1 ring-accent/40"
                        : "hover:bg-surface-2/60"
                    }`}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface-2">
                      {friend.photoURL ? (
                        <Image
                          src={friend.photoURL}
                          alt={friend.displayName || ""}
                          width={36}
                          height={36}
                          className="rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-medium text-muted">
                          {friend.displayName?.[0]?.toUpperCase() || "?"}
                        </span>
                      )}
                    </div>

                    <span
                      className={`flex-1 truncate text-sm ${isSelected ? "font-medium text-accent" : "text-text"}`}
                    >
                      {friend.displayName || t("nav.user")}
                    </span>

                    {isSelected && (
                      <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent">
                        <svg
                          className="h-2.5 w-2.5 text-bg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={3}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {friends.length > 0 && (
          <div className="px-4 pb-5 pt-1">
            <button
              onClick={handleSend}
              disabled={!selectedUid || sending}
              type="button"
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-accent text-sm font-medium text-bg transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.98] disabled:opacity-40"
            >
              <Send size={16} strokeWidth={1.5} />
              {sending ? t("common.saving") : t("movie.recommend")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
