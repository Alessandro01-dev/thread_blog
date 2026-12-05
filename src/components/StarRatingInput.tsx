"use client";

import { Star } from "lucide-react";

export default function StarRatingInput({
  value,
  onChange,
  size = 20,
}: {
  value: number;
  onChange: (value: number) => void;
  size?: number;
}) {
  return (
    <div className="d-flex gap-1" role="radiogroup" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={n === value}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className="btn btn-link p-0 border-0 lh-1"
          onClick={() => onChange(n)}
        >
          <Star
            size={size}
            strokeWidth={1.5}
            className={
              n <= value ? "text-warning" : "text-body-secondary opacity-50"
            }
            fill={n <= value ? "currentColor" : "none"}
          />
        </button>
      ))}
    </div>
  );
}
