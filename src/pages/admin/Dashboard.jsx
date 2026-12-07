import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api.js";
import { money, StatusBadge } from "./helpers.jsx";
import { dateTime } from "../../utils/dates.js";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/admin/stats").then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Loading...</p>;

  const b = stats.bookings;
  const needs = [
    b.newBookings > 0 && { to: "/admin/new-bookings", label: `${b.newBookings} new booking${b.newBookings > 1 ? "s" : ""} to review` },
    b.cancelRequests > 0 && { to: "/admin/bookings?view=cancel-requests", label: `${b.cancelRequests} cancellation request${b.cancelRequests > 1 ? "s" : ""} waiting for your decision` },
    b.refundsToProcess > 0 && { to: "/admin/bookings?view=refunds", label: `${b.refundsToProcess} cancelled booking${b.refundsToProcess > 1 ? "s" : ""} paid online: refund to process` },
  ].filter(Boolean);

  const cards = [
    ["Rooms", `${stats.rooms.active} active / ${stats.rooms.total}`],
    ["Pending bookings", b.pending],
    ["Confirmed bookings", b.confirmed],
    ["Payment received", money(stats.revenue.received)],
    ["Payment awaiting", money(stats.revenue.awaiting)],
  ];

  return (
    <>
      <h1>Dashboard</h1>

      {needs.length > 0 && (
        <div className="attention">
          <strong>Needs your attention</strong>
          {needs.map((n) => <Link key={n.to} to={n.to}>{n.label} &rarr;</Link>)}
        </div>
      )}

      <div className="cards">
        {cards.map(([label, value]) => (
          <div className="card" key={label}>
            <span className="muted">{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
        <Link to="/admin/bookings?view=cancel-requests" className={`card ${b.cancelRequests ? "alert" : ""}`}>
          <span className="muted">Cancel requests</span>
          <strong>{b.cancelRequests}</strong>
        </Link>
      </div>

      <div className="row-between">
        <h2>Latest bookings</h2>
        <Link to="/admin/bookings">See all</Link>
      </div>
      <div className="table-wrap">
        <table className="stack">
          <thead><tr><th>Ref</th><th>Booked on</th><th>Guest</th><th>Room</th><th>Amount</th><th>Booking</th><th>Payment</th></tr></thead>
          <tbody>
            {stats.recent.map((r) => (
              <tr key={r.id}>
                <td data-label="Ref">{r.reference}</td><td data-label="Booked on">{dateTime(r.createdAt)}</td><td data-label="Guest">{r.guestName}</td><td data-label="Room">{r.roomName}</td>
                <td data-label="Amount">{money(r.totalAmount)}</td>
                <td data-label="Booking"><StatusBadge value={r.status} /></td>
                <td data-label="Payment"><StatusBadge value={r.paymentStatus} /></td>
              </tr>
            ))}
            {!stats.recent.length && <tr><td colSpan="7" className="muted">No bookings yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
