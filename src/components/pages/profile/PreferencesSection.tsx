"use client";

import { useState, type FormEvent } from "react";
import { LogOut, Trash2 } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { LANGUAGES, REGIONS, getRegionLabel } from "@/lib/i18n";

export default function PreferencesSection({
  displayName = "",
  photoURL = null,
  email = "",
  language,
  region,
  onUpdateDisplayName,
  onRemovePhoto,
  onChange,
  status,
  onLogout,
  t,
}: {
  displayName?: string;
  photoURL?: string | null;
  email?: string;
  language: string;
  region: string;
  onUpdateDisplayName?: (displayName: string) => Promise<void>;
  onRemovePhoto?: () => Promise<void>;
  onChange: (field: string, value: string) => Promise<void> | void;
  status: string;
  onLogout?: () => Promise<void> | void;
  t: (key: string, values?: Record<string, unknown>) => string;
}) {
  const en = language === "en";
  const [nameInput, setNameInput] = useState(displayName);
  const [nameStatus, setNameStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [photoStatus, setPhotoStatus] = useState<"idle" | "removing" | "removed" | "error">("idle");

  const handleNameSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed || trimmed === displayName) return;
    setNameStatus("saving");
    try {
      await onUpdateDisplayName?.(trimmed);
      setNameStatus("saved");
    } catch {
      setNameStatus("error");
    }
  };

  const handleRemovePhoto = async () => {
    if (!photoURL || photoStatus === "removing") return;
    setPhotoStatus("removing");
    try {
      await onRemovePhoto?.();
      setPhotoStatus("removed");
    } catch {
      setPhotoStatus("error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <p className="text-xs font-medium text-accent">{en ? "Profile" : "Profil"}</p>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-2 p-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar
              user={{ displayName, photoURL, email }}
              size={44}
              alt={displayName || email || (en ? "Profile avatar" : "Profil fotoğrafı")}
              className="border border-border"
            />
            <div className="min-w-0">
              <p className="text-sm font-medium text-text">
                {en ? "Profile photo" : "Profil resmi"}
              </p>
              <p className="truncate text-xs text-muted">
                {photoURL
                  ? (en ? "Synced from Google" : "Google hesabından alındı")
                  : (en ? "Using initials avatar" : "Baş harf avatarı kullanılıyor")}
              </p>
            </div>
          </div>

          {photoURL && onRemovePhoto && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              disabled={photoStatus === "removing"}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border border-danger/40 bg-danger/10 px-3 text-xs font-medium text-danger transition-colors duration-150 hover:bg-danger/20 disabled:opacity-50"
            >
              <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>
                {photoStatus === "removing"
                  ? (en ? "Removing..." : "Kaldırılıyor...")
                  : (en ? "Remove photo" : "Resmi kaldır")}
              </span>
            </button>
          )}
        </div>

        {photoStatus !== "idle" && photoStatus !== "removing" && (
          <p className={`text-xs ${photoStatus === "error" ? "text-danger" : "text-success"}`} role="status">
            {photoStatus === "removed"
              ? (en ? "Profile photo removed" : "Profil resmi kaldırıldı")
              : (en ? "Could not remove profile photo" : "Profil resmi kaldırılamadı")}
          </p>
        )}

        <form onSubmit={handleNameSubmit} className="space-y-3">
          <label className="block text-sm font-medium text-text">
            {en ? "Display name" : "Kullanıcı adı"}
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                maxLength={80}
                value={nameInput}
                onChange={(event) => {
                  setNameInput(event.target.value);
                  if (nameStatus !== "idle") setNameStatus("idle");
                }}
                placeholder={en ? "Your name" : "Adın"}
                className="min-h-11 flex-1 rounded-[10px] border border-border bg-surface-2 px-3 text-sm font-normal text-text outline-none transition-colors duration-150 focus:border-accent"
              />
              <button
                type="submit"
                disabled={!nameInput.trim() || nameInput.trim() === displayName || nameStatus === "saving"}
                className="min-h-11 rounded-[10px] bg-accent px-4 text-sm font-medium text-bg transition-[filter] duration-150 hover:brightness-110 disabled:opacity-40"
              >
                {nameStatus === "saving" ? t("common.saving") : t("common.save")}
              </button>
            </div>
          </label>
          {nameStatus !== "idle" && nameStatus !== "saving" && (
            <p className={`text-xs ${nameStatus === "error" ? "text-danger" : "text-success"}`} role="status">
              {nameStatus === "saved"
                ? (en ? "Display name updated" : "Kullanıcı adı güncellendi")
                : (en ? "Could not update display name" : "Kullanıcı adı güncellenemedi")}
            </p>
          )}
        </form>
      </div>

      <div className="border-t border-border pt-5">
        <p className="mb-3 text-xs font-medium text-accent">{en ? "Preferences" : "Tercihler"}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-medium text-text">
            {t("settings.language")}
            <select
              value={language}
              onChange={(event) => onChange("language", event.target.value)}
              className="min-h-11 rounded-[10px] border border-border bg-surface-2 px-3 text-sm font-normal text-text outline-none transition-colors duration-150 focus:border-accent"
            >
              {LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
            <span className="text-xs font-normal text-muted">{t("settings.languageHelp")}</span>
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-text">
            {t("settings.region")}
            <select
              value={region}
              onChange={(event) => onChange("region", event.target.value)}
              className="min-h-11 rounded-[10px] border border-border bg-surface-2 px-3 text-sm font-normal text-text outline-none transition-colors duration-150 focus:border-accent"
            >
              {REGIONS.map((item) => (
                <option key={item.code} value={item.code}>
                  {getRegionLabel(item.code, language)}
                </option>
              ))}
            </select>
            <span className="text-xs font-normal text-muted">{t("settings.regionHelp")}</span>
          </label>
        </div>

        {status !== "idle" && (
          <p
            className={`mt-3 text-xs ${status === "error" ? "text-danger" : status === "saving" ? "text-muted" : "text-success"}`}
            role="status"
          >
            {status === "saving" ? t("common.saving") : status === "saved" ? t("settings.saved") : t("settings.error")}
          </p>
        )}
      </div>

      {onLogout && (
        <div className="border-t border-border pt-5">
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-danger/40 bg-danger/10 px-4 text-sm font-medium text-danger transition-colors duration-150 hover:bg-danger/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
          >
            <LogOut size={16} strokeWidth={1.5} aria-hidden="true" />
            {t("nav.logout")}
          </button>
        </div>
      )}
    </div>
  );
}
