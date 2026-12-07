import { useEffect, useState } from "react";
import { api } from "../../services/api.js";
import { useConfirm } from "../../components/ConfirmDialog.jsx";
import { Stars } from "../../components/Stars.jsx";
import { dateTime } from "../../utils/dates.js";

export default function AdminReviews() {
  const confirm = useConfirm();
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");

  const load = () => api("/admin/reviews").then(setReviews).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const toggle = async (r) => {
    setError("");
    try { await api(`/admin/reviews/${r.id}`, { method: "PATCH", body: { hidden: !r.hidden } }); load(); }
    catch (err) { setError(err.message); }
  };

  const remove = async (r) => {
    if (!(await confirm({ title: "Delete this review?", message: `${r.name} (${r.city}): "${r.comment.slice(0, 80)}"`, confirmText: "Delete review", tone: "danger" }))) return;
    setError("");
    try { await api(`/admin/reviews/${r.id}`, { method: "DELETE" }); load(); }
    catch (err) { setError(err.message); }
  };

  return (
    <>
      <h1>Reviews</h1>
      <p className="muted">Guests can review without signing up. Hide a review to remove it from the website and from the average (you can show it again), or delete it for good.</p>
      {error && <p className="error">{error}</p>}
      <div className="table-wrap">
        <table className="stack">
          <thead><tr><th>Date</th><th>Room</th><th>Guest</th><th>Rating</th><th>Comment</th><th></th></tr></thead>
          <tbody>
            {reviews.map((r) => (
              <tr key={r.id} className={r.hidden ? "row-muted" : ""}>
                <td data-label="Date">{dateTime(r.createdAt)}</td>
                <td data-label="Room">{r.roomName}</td>
                <td data-label="Guest">{r.name}<div className="muted small">{r.city}</div></td>
                <td data-label="Rating"><Stars value={r.rating} size={15} /></td>
                <td data-label="Comment" className="wrap-cell">{r.comment}{r.hidden && <div className="tag-line warn">Hidden from website</div>}</td>
                <td data-label="">
                  <div className="row-actions">
                    <button className="btn small" onClick={() => toggle(r)}>{r.hidden ? "Show" : "Hide"}</button>
                    <button className="btn small danger" onClick={() => remove(r)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!reviews.length && <tr><td colSpan="6" className="muted">No reviews yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
