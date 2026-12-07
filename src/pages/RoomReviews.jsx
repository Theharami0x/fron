import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api } from "../services/api.js";
import { useConfig, useData } from "../hooks/useData.js";
import { useSeo } from "../hooks/useSeo.js";
import { roomKey } from "../dataKeys.js";
import { RatingSummary, ReviewItem } from "../components/ReviewParts.jsx";

const PAGE = 20;

// Every comment for one room, 20 at a time, so the room page itself stays light.
export default function RoomReviews() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const config = useConfig();
  const { data: room } = useData(roomKey(id, new URLSearchParams()));
  useSeo(pathname, { config, room });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async (offset) => {
    setLoading(true); setError("");
    try {
      const r = await api(`/rooms/${id}/reviews?limit=${PAGE}&offset=${offset}`);
      setData((prev) => (offset && prev ? { ...r, reviews: [...prev.reviews, ...r.reviews] } : r));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { setData(null); load(0); /* eslint-disable-next-line */ }, [id]);

  return (
    <div className="section">
      <p><Link to={`/rooms/${id}#reviews`}>&larr; Back to {room?.name || "the room"}</Link></p>
      <h1 className="page-title">Guest reviews{room ? `: ${room.name}` : ""}</h1>
      <RatingSummary data={data} />

      {error && <p className="error">{error}</p>}
      {!data && !error && <p className="muted">Loading reviews...</p>}
      <div className="review-list all-reviews">
        {data && !data.reviews.length && <p className="muted">No reviews yet. <Link to={`/rooms/${id}#reviews`}>Be the first to write one.</Link></p>}
        {data?.reviews.map((r) => <ReviewItem key={r.id} r={r} />)}
      </div>
      {data?.hasMore && (
        <p><button type="button" className="btn pill" disabled={loading} onClick={() => load(data.reviews.length)}>{loading ? "Loading..." : "Load more comments"}</button></p>
      )}
      <p><Link className="btn primary pill" to={`/rooms/${id}#reviews`}>Write a review</Link></p>
    </div>
  );
}
