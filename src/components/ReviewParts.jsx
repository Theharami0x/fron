import { fmt } from "../utils/dates.js";
import { Stars } from "./Stars.jsx";

export function RatingSummary({ data }) {
  const total = data?.count || 0;
  return (
    <div className="review-top">
      <div className="review-score">
        <strong>{total ? data.average.toFixed(1) : "–"}</strong>
        <Stars value={data?.average || 0} size={22} />
        <span className="muted">{total ? `${total} review${total > 1 ? "s" : ""}` : "No reviews yet"}</span>
      </div>
      <div className="review-bars">
        {[5, 4, 3, 2, 1].map((n) => (
          <div className="rv-row" key={n}>
            <span>{n} ★</span>
            <span className="rv-track"><span className="rv-fill" style={{ width: total ? `${((data.breakdown[n] || 0) / total) * 100}%` : 0 }} /></span>
            <span className="muted">{data?.breakdown?.[n] || 0}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReviewItem({ r }) {
  return (
    <article className="review">
      <div className="review-head">
        <span className="avatar" aria-hidden="true">{r.name[0].toUpperCase()}</span>
        <div>
          <strong>{r.name}</strong>
          <div className="muted small">{r.city} · {fmt(r.createdAt.slice(0, 10))}</div>
        </div>
        <Stars value={r.rating} size={16} />
      </div>
      <p>{r.comment}</p>
    </article>
  );
}
