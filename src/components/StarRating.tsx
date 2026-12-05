import { Star } from "lucide-react";

export default function StarRating({
  value,
  size = 14,
}: {
  value: number;
  size?: number;
}) {
  return (
    <div
      className="d-flex gap-1"
      role="img"
      aria-label={`Rating: ${value} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          strokeWidth={1.5}
          className={n <= value ? "text-warning" : "text-body-secondary opacity-50"}
          fill={n <= value ? "currentColor" : "none"}
        />
      ))}
    </div>
  );
}
