import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api.js";
import { useData } from "../hooks/useData.js";
import { useToast } from "./Toast.jsx";
import { StarInput } from "./Stars.jsx";
import { RatingSummary, ReviewItem } from "./ReviewParts.jsx";

const empty = { name: "", city: "", rating: 0, comment: "" };
const SHOWN = 5; // the room page only shows the latest 5; the rest are on their own page

export default function Reviews({ roomId, onPosted }) {
  const toast = useToast();
  const { data: fetched, error: loadError, reload } = useData(`/rooms/${roomId}/reviews?limit=${SHOWN}`);
  const [posted, setPosted] = useState(null); // the list the server sent back right after posting
  const data = posted || fetched;
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.rating) return toast.error("Please choose a star rating");
    if (form.name.trim().length < 2) return toast.error("Please enter your name");
    if (form.city.trim().length < 2) return toast.error("Please enter your city");
    if (form.comment.trim().length < 5) return toast.error("Please write a short comment (at least 5 characters)");
    setBusy(true);
    try {
      const r = await api(`/rooms/${roomId}/reviews`, { method: "POST", body: form });
      toast.success("Thank you! Your review has been posted.");
      setForm(empty);
      setPosted(r); // show the new review right away
      onPosted?.();
    } catch (err) { toast.error(err.message || "Your review could not be posted. Please try again."); }
    finally { setBusy(false); }
  };

  return (
    <section className="reviews" id="reviews">
      <h2 className="section-title">Guest reviews</h2>
      <RatingSummary data={data} />

      <div className="review-layout">
        <form className="book-card review-form" onSubmit={submit} noValidate>
          <h3>Write a review</h3>
          <StarInput value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />
          <div className="dates">
            <label>Your name<input maxLength={60} value={form.name} onChange={set("name")} autoComplete="name" /></label>
            <label>Your city<input maxLength={60} value={form.city} onChange={set("city")} autoComplete="address-level2" /></label>
          </div>
          <label>Your comment<textarea rows="4" maxLength={1000} value={form.comment} onChange={set("comment")} placeholder="How was your stay in this room?" /></label>
          <button className="btn primary pill block" disabled={busy}>{busy ? "Posting..." : "Post review"}</button>
          <p className="muted small">No sign-up needed. Your name, city and comment are shown publicly.</p>
        </form>

        <div className="review-list">
          {!data && !loadError && <p className="muted">Loading reviews...</p>}
          {!data && loadError && <p className="error">Could not load reviews. <button type="button" className="link-btn" onClick={reload}>Try again</button></p>}
          {data && !data.reviews.length && <p className="muted">Be the first to share your experience of this room.</p>}
          {data?.reviews.map((r) => <ReviewItem key={r.id} r={r} />)}
          {data && data.count > data.reviews.length && (
            <Link className="btn pill show-all" to={`/rooms/${roomId}/reviews`}>Show all {data.count} comments</Link>
          )}
        </div>
      </div>
    </section>
  );
}
