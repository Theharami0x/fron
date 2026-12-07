import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { api } from "../../services/api.js";
import { openWhatsApp } from "../../services/whatsapp.js";
import Icon from "../../components/Icon.jsx";
import { fmt, dateTime, timeAgo } from "../../utils/dates.js";
import { money, StatusBadge } from "./helpers.jsx";

export default function NewBookings() {
  const { newList, refreshNew } = useOutletContext();
  const [error, setError] = useState("");

  const run = async (fn) => {
    setError("");
    try { await fn(); await refreshNew(); } catch (err) { setError(err.message); }
  };
  const seen = (b) => run(() => api("/admin/new-bookings/seen", { method: "POST", body: { id: b.id } }));
  const seenAll = () => run(() => api("/admin/new-bookings/seen", { method: "POST", body: { all: true } }));
  const sendWa = (b, type) => run(() => openWhatsApp(`/admin/bookings/${b.id}/whatsapp-link`, type));
  const confirmBooking = (b) => run(() => api(`/admin/bookings/${b.id}`, { method: "PATCH", body: { status: "confirmed" } }));

  return (
    <>
      <div className="row-between">
        <h1>New bookings</h1>
        {newList?.length > 1 && <button className="btn" onClick={seenAll}>Mark all as seen</button>}
      </div>
      <p className="muted">Bookings that have come in and you have not looked at yet. A booking leaves this list when you mark it seen or confirm it; it always stays in All bookings.</p>
      {error && <p className="error">{error}</p>}
      {!newList && <p className="muted">Loading...</p>}

      {newList && !newList.length && (
        <div className="empty-state">
          <strong>No new bookings</strong>
          <span className="muted">New reservations will appear here the moment they arrive. This page checks every 20 seconds.</span>
        </div>
      )}

      <div className="new-list">
        {newList?.map((b) => (
          <article className="new-booking" key={b.id}>
            <div className="nb-time">
              <span className="muted small">Booked on</span>
              <strong>{dateTime(b.createdAt)}</strong>
              <span className="small warn-text">{timeAgo(b.createdAt)}</span>
            </div>
            <div className="nb-main">
              <h3>{b.guestName} <span className="muted">· {b.reference}</span></h3>
              <p>{b.roomName} · {fmt(b.checkIn)} to {fmt(b.checkOut)} · {b.guests} guest{b.guests > 1 ? "s" : ""} · <strong>{money(b.totalAmount)}</strong></p>
              <p className="muted small">{b.phone}</p>
              <p className="badges">
                <StatusBadge value={b.status} /> <StatusBadge value={b.paymentStatus} />
                <span className="muted small">{b.paymentMethod === "razorpay" ? "Paid online" : "Pay at hotel"}</span>
              </p>
            </div>
            <div className="nb-actions">
              {b.status === "pending" && <button className="btn primary small" onClick={() => confirmBooking(b)}>Confirm booking</button>}
              {["confirmed", "completed"].includes(b.status) && <button className="btn small wa" onClick={() => sendWa(b, "confirmation")}><Icon name="whatsapp" size={14} /> Send confirmation on WhatsApp</button>}
              {b.paymentStatus === "paid" && <button className="btn small wa" onClick={() => sendWa(b, "receipt")}><Icon name="whatsapp" size={14} /> Send receipt on WhatsApp</button>}
              <button className="btn small" onClick={() => seen(b)}>Mark as seen</button>
              <Link className="btn ghost small" to={`/admin/bookings?q=${b.reference}`}>Open in All bookings</Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
