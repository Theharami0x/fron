import { useState } from "react";

// Read-only stars, filled to the exact value (4.6 shows 4 and a bit).
export function Stars({ value = 0, size = 18 }) {
  const pct = Math.max(0, Math.min(5, Number(value) || 0)) * 20;
  return (
    <span className="stars" style={{ fontSize: size }} role="img" aria-label={`${value} out of 5 stars`}>
      <span className="stars-bg" aria-hidden="true">★★★★★</span>
      <span className="stars-fg" aria-hidden="true" style={{ width: `${pct}%` }}>★★★★★</span>
    </span>
  );
}

// Pick 1 to 5 stars.
export function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="star-input" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          key={n}
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className={n <= shown ? "on" : ""}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
        >★</button>
      ))}
      <span className="star-label">{["Choose a rating", "Poor", "Fair", "Good", "Very good", "Excellent"][value]}</span>
    </div>
  );
}
