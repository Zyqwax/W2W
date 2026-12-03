"use client";

import { useState, type FormEvent } from "react";
import dayjs from "dayjs";
import { CalendarDays, Clock, EyeOff } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import StarRating from "@/components/ui/StarRating";

type DatePreset = "today" | "yesterday" | "custom" | "undated";

function datePresetFromTs(ts: number | null | undefined): { preset: DatePreset; customDate: string } {
  const today = dayjs().format("YYYY-MM-DD");
  if (!ts) return { preset: "undated", customDate: today };
  const formatted = dayjs(ts).format("YYYY-MM-DD");
  if (formatted === today) return { preset: "today", customDate: formatted };
  if (formatted === dayjs().subtract(1, "day").format("YYYY-MM-DD")) return { preset: "yesterday", customDate: formatted };
  return { preset: "custom", customDate: formatted };
}

export default function LogWatchModal({
  open,
  mode,
  movieTitle,
  language,
  initialTs = null,
  initialRating = null,
  initialReview = "",
  initialSpoiler = false,
  saving = false,
  onClose,
  onConfirmAdd,
  onConfirmEditDate,
}: {
  open: boolean;
  mode: "add" | "edit-date";
  movieTitle: string;
  language: string;
  initialTs?: number | null;
  initialRating?: number | null;
  initialReview?: string;
  initialSpoiler?: boolean;
  saving?: boolean;
  onClose: () => void;
  onConfirmAdd: (payload: { ts: number | null; rating: number | null; review: string; reviewSpoiler: boolean }) => Promise<void> | void;
  onConfirmEditDate: (ts: number | null) => Promise<void> | void;
}) {
  const tr = language !== "en";
  const today = dayjs().format("YYYY-MM-DD");
  const initialDateState = mode === "edit-date"
    ? datePresetFromTs(initialTs)
    : { preset: "today" as DatePreset, customDate: today };

  const [preset, setPreset] = useState<DatePreset>(initialDateState.preset);
  const [customDate, setCustomDate] = useState<string>(initialDateState.customDate);
  const [rating, setRating] = useState<number | null>(initialRating ?? null);
  const [review, setReview] = useState(initialReview);
  const [spoiler, setSpoiler] = useState(initialSpoiler);

  const resolveTimestamp = (): number | null => {
    if (preset === "undated") return null;
    if (preset === "today") return Date.now();
    if (preset === "yesterday") return dayjs().subtract(1, "day").endOf("day").valueOf();
    return customDate ? dayjs(customDate).endOf("day").valueOf() : null;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const ts = resolveTimestamp();
    if (mode === "edit-date") {
      await onConfirmEditDate(ts);
      return;
    }
    await onConfirmAdd({ ts, rating, review, reviewSpoiler: spoiler });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === "edit-date"
        ? (tr ? "İzleme Tarihini Düzenle" : "Edit Watch Date")
        : (tr ? "İzleme Kaydı Ekle" : "Log Film Watch")}
      description={movieTitle}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted">
            <CalendarDays size={14} aria-hidden="true" />
            <span>{tr ? "İzleme tarihi" : "Watch date"}</span>
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { id: "today" as const, label: tr ? "Bugün" : "Today" },
              { id: "yesterday" as const, label: tr ? "Dün" : "Yesterday" },
              { id: "custom" as const, label: tr ? "Tarih seç" : "Pick date" },
              { id: "undated" as const, label: tr ? "Tarihsiz" : "No date" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPreset(item.id)}
                className={`min-h-10 rounded-[10px] border px-3 text-xs font-medium transition-colors ${
                  preset === item.id
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-border bg-bg text-muted hover:text-text"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {preset === "custom" && (
            <div className="mt-3">
              <input
                type="date"
                value={customDate}
                max={today}
                required
                onChange={(e) => setCustomDate(e.target.value)}
                aria-label={tr ? "İzleme tarihi seç" : "Choose watch date"}
                className="min-h-11 w-full rounded-[10px] border border-border bg-bg px-3 text-sm text-text focus:border-accent focus:outline-none"
              />
            </div>
          )}

          {preset === "undated" && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-faint">
              <Clock size={13} aria-hidden="true" />
              <span>{tr ? "İzlendi olarak kaydedilir, tarih eklenmez." : "Saved as watched without a watch date."}</span>
            </p>
          )}
        </div>

        {mode === "add" && (
          <>
            <div className="border-t border-border pt-4">
              <p className="mb-2 text-xs font-medium text-muted">
                {tr ? "Puanın (isteğe bağlı)" : "Your rating (optional)"}
              </p>
              <StarRating value={rating} onChange={setRating} disabled={saving} language={language} />
            </div>

            <div className="border-t border-border pt-4">
              <label htmlFor="log-watch-review" className="mb-2 block text-xs font-medium text-muted">
                {tr ? "Notun / yorumun (isteğe bağlı)" : "Your note / review (optional)"}
              </label>
              <textarea
                id="log-watch-review"
                value={review}
                onChange={(e) => setReview(e.target.value)}
                rows={3}
                maxLength={2000}
                placeholder={tr ? "Film hakkında ne düşündün?" : "What did you think of this film?"}
                className="w-full rounded-[10px] border border-border bg-bg p-3 text-sm text-text placeholder:text-faint focus:border-accent focus:outline-none"
              />
              <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 text-xs text-muted hover:text-text">
                <input
                  type="checkbox"
                  checked={spoiler}
                  onChange={(e) => setSpoiler(e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-[var(--accent)]"
                />
                <EyeOff size={14} aria-hidden="true" />
                <span>{tr ? "Bu yorum spoiler içeriyor" : "Contains spoilers"}</span>
              </label>
            </div>
          </>
        )}

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            {tr ? "İptal" : "Cancel"}
          </Button>
          <Button type="submit" loading={saving}>
            {mode === "edit-date"
              ? (tr ? "Tarihi Güncelle" : "Update Date")
              : (tr ? "Kaydet" : "Save")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
