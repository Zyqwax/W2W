"use client";

import { useId, useState } from "react";
import { Star } from "lucide-react";

function formatScore(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

/** Read-only 1–10 rating display. */
export function StarRatingDisplay({ value, size = 14 }: { value?: number | null; size?: number }) {
  const numeric = Number(value) || 0;
  if (numeric <= 0) return null;
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${formatScore(numeric)} / 10`}>
      <Star size={size} strokeWidth={1.5} className="fill-amber-400 text-amber-400" aria-hidden="true" />
      <span className="font-mono text-xs tabular-nums text-text">{formatScore(numeric)}</span>
      <span className="font-mono text-[11px] tabular-nums text-faint">/ 10</span>
    </span>
  );
}

/** Interactive 1–10 integer rating selector; clicking the active score clears it. */
export default function StarRating({
  value,
  onChange,
  disabled = false,
  language = "tr",
}: {
  value?: number | null;
  onChange: (next: number | null) => void;
  disabled?: boolean;
  size?: number;
  language?: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const groupId = useId();
  const current = Number(value) || 0;
  const display = hovered ?? current;
  const tr = language !== "en";

  const pick = (score: number) => {
    if (disabled) return;
    onChange(current === score ? null : score);
  };

  return (
    <div className="space-y-2.5">
      <div
        role="radiogroup"
        aria-labelledby={groupId}
        className="flex flex-wrap items-center gap-1.5"
        onMouseLeave={() => setHovered(null)}
      >
        <span id={groupId} className="sr-only">
          {tr ? "10 üzerinden puan" : "Rating out of 10"}
        </span>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => {
          const active = display >= score;
          const selected = current === score;
          return (
            <button
              key={score}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${score} / 10`}
              disabled={disabled}
              onMouseEnter={() => setHovered(score)}
              onFocus={() => setHovered(score)}
              onBlur={() => setHovered(null)}
              onClick={() => pick(score)}
              className={`grid h-10 min-w-10 place-items-center rounded-[10px] border px-2 font-mono text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 ${
                selected
                  ? "border-amber-400 bg-amber-400/20 text-amber-300"
                  : active
                    ? "border-amber-400/40 bg-amber-400/10 text-text"
                    : "border-border bg-bg text-muted hover:border-accent/40 hover:text-text"
              }`}
            >
              {score}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-muted">
          <Star
            size={13}
            strokeWidth={1.5}
            className={display > 0 ? "fill-amber-400 text-amber-400" : "text-faint"}
            aria-hidden="true"
          />
          {display > 0 ? `${formatScore(display)} / 10` : (tr ? "Puan verilmedi" : "Unrated")}
        </span>
        {current > 0 && !disabled && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-faint underline-offset-4 hover:text-text hover:underline"
          >
            {tr ? "Temizle" : "Clear"}
          </button>
        )}
      </div>
    </div>
  );
}
