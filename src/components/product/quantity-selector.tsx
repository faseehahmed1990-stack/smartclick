"use client";

import { Minus, Plus } from "lucide-react";

interface QuantitySelectorProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  compact?: boolean;
}

export function QuantitySelector({ value, max, onChange, compact = false }: QuantitySelectorProps) {
  return (
    <div
      className={`inline-flex items-center rounded-xl border border-ink-200 bg-white ${
        compact ? "h-9" : "h-11"
      }`}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        aria-label="Decrease quantity"
        className="grid h-full w-9 place-items-center rounded-l-xl text-ink-600 transition hover:bg-ink-50 hover:text-brand-600 disabled:cursor-not-allowed disabled:text-ink-300"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="w-9 text-center text-sm font-bold text-ink-900" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className="grid h-full w-9 place-items-center rounded-r-xl text-ink-600 transition hover:bg-ink-50 hover:text-brand-600 disabled:cursor-not-allowed disabled:text-ink-300"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
