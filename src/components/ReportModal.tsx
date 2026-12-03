"use client";

import { useState, type FormEvent } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

type ReportReason = "spam" | "harassment" | "inappropriate" | "other";

const REASONS: { value: ReportReason; tr: string; en: string }[] = [
  { value: "spam", tr: "Spam veya yanıltıcı içerik", en: "Spam or misleading content" },
  { value: "harassment", tr: "Taciz veya nefret söylemi", en: "Harassment or hate speech" },
  { value: "inappropriate", tr: "Uygunsuz isim, görsel veya içerik", en: "Inappropriate name, image, or content" },
  { value: "other", tr: "Diğer", en: "Other" },
];

export default function ReportModal({
  open,
  onClose,
  targetType,
  targetId,
  targetLabel,
  language,
}: {
  open: boolean;
  onClose: () => void;
  targetType: "user" | "list" | "review";
  targetId: string;
  targetLabel?: string;
  language: string;
}) {
  const tr = language !== "en";
  const [reason, setReason] = useState<ReportReason>("spam");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const handleClose = () => {
    setFeedback(null);
    setDetails("");
    setReason("spam");
    onClose();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, reason, details }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setFeedback({
          kind: "error",
          text: data.error || (tr ? "Bildirim gönderilemedi." : "Could not submit report."),
        });
        return;
      }
      setFeedback({
        kind: "success",
        text: data.alreadyReported
          ? (tr ? "Bu içerik için zaten açık bir bildiriminiz var." : "You already have an open report for this item.")
          : (tr ? "Bildiriminiz incelenmek üzere alındı." : "Your report has been received for review."),
      });
    } catch {
      setFeedback({
        kind: "error",
        text: tr ? "Bağlantı hatası oluştu." : "Connection error.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={tr ? "İçeriği Bildir" : "Report Content"}
      description={targetLabel}
    >
      {feedback?.kind === "success" ? (
        <div className="space-y-4">
          <p className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
            {feedback.text}
          </p>
          <div className="flex justify-end">
            <Button onClick={handleClose}>{tr ? "Kapat" : "Close"}</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="mb-1 text-xs font-medium text-muted">
              {tr ? "Bildirim sebebi" : "Reason"}
            </legend>
            {REASONS.map((item) => (
              <label
                key={item.value}
                className="flex cursor-pointer items-center gap-3 rounded-[10px] border border-border bg-bg px-3.5 py-2.5 text-sm transition-colors hover:border-accent/50"
              >
                <input
                  type="radio"
                  name="report-reason"
                  value={item.value}
                  checked={reason === item.value}
                  onChange={() => setReason(item.value)}
                  className="accent-[var(--accent)]"
                />
                <span>{tr ? item.tr : item.en}</span>
              </label>
            ))}
          </fieldset>

          <div>
            <label htmlFor="report-details" className="mb-1.5 block text-xs font-medium text-muted">
              {tr ? "Ek açıklama (isteğe bağlı)" : "Additional details (optional)"}
            </label>
            <textarea
              id="report-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder={tr ? "Kısa bir not ekleyebilirsiniz..." : "Add a short note..."}
              className="w-full rounded-[10px] border border-border bg-bg p-3 text-sm text-text placeholder:text-faint focus:border-accent focus:outline-none"
            />
          </div>

          {feedback?.kind === "error" && (
            <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
              {feedback.text}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" onClick={handleClose} disabled={submitting}>
              {tr ? "İptal" : "Cancel"}
            </Button>
            <Button type="submit" variant="danger" loading={submitting}>
              {tr ? "Bildir" : "Submit Report"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
