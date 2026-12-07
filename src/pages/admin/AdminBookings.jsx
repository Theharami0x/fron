import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, apiBlob, saveBlob } from "../../services/api.js";
import { openWhatsApp } from "../../services/whatsapp.js";
import { useConfirm } from "../../components/ConfirmDialog.jsx";
import Icon from "../../components/Icon.jsx";
import { fmt, dateTime } from "../../utils/dates.js";
import { money, StatusBadge, BOOKING_STATUS, PAYMENT_STATUS } from "./helpers.jsx";

const digits = (s) => String(s || "").replace(/\D/g, "");

export default function AdminBookings() {
  const confirm = useConfirm();
  const [params, setParams] = useSearchParams();
  const view = params.get("view") || "";
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(params.get("q") || "");
  const [statusFilter, setStatusFilter] = useState("");
  const [payFilter, setPayFilter] = useState("");

  const load = () => api("/admin/bookings").then(setBookings).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const replace = (updated) => setBookings((list) => list.map((x) => (x.id === updated.id ? updated : x)));

  const update = async (b, patch) => {
    setError("");
    if (patch.status === "cancelled") {
      const ok = await confirm({
        title: "Cancel this booking?",
        message: `${b.guestName} - ${b.roomName} (${b.reference}). The room becomes free for these dates again and the guest is notified.${b.paymentStatus === "paid" ? " The guest has paid, so refund them and then set payment to Refunded." : ""}`,
        confirmText: "Cancel booking", cancelText: "Go back", tone: "danger",
      });
      if (!ok) { load(); return; }
    }
    try { replace(await api(`/admin/bookings/${b.id}`, { method: "PATCH", body: patch })); }
    catch (err) { setError(err.message); load(); }
  };

  const approve = async (b) => {
    const ok = await confirm({
      title: "Approve cancellation?",
      message: `${b.guestName} - ${b.roomName} (${b.reference}). The booking will be cancelled, the room becomes free and the guest is notified.${b.paymentStatus === "paid" ? " The guest has paid: refund them as per your policy, then set payment to Refunded." : ""}`,
      confirmText: "Approve and cancel", cancelText: "Go back", tone: "danger",
    });
    if (!ok) return;
    setError("");
    try { replace(await api(`/admin/bookings/${b.id}/cancel-request`, { method: "POST", body: { action: "approve" } })); }
    catch (err) { setError(err.message); }
  };

  const reject = async (b) => {
    const answer = await confirm({
      title: "Reject this request?",
      message: "The booking stays active and the guest is told the request was declined.",
      confirmText: "Reject request", cancelText: "Go back",
      input: { label: "Note to guest (optional)", placeholder: "e.g. Cancellation is not possible within 24 hours of check-in" },
    });
    if (!answer) return;
    setError("");
    try { replace(await api(`/admin/bookings/${b.id}/cancel-request`, { method: "POST", body: { action: "reject", note: answer.value } })); }
    catch (err) { setError(err.message); }
  };

  const remove = async (b) => {
    if (!(await confirm({ title: `Delete booking ${b.reference}?`, message: "This removes it permanently. To keep a record, cancel it instead.", confirmText: "Delete booking", tone: "danger" }))) return;
    setError("");
    try { await api(`/admin/bookings/${b.id}`, { method: "DELETE" }); load(); }
    catch (err) { setError(err.message); }
  };

  const download = async (b, type) => {
    setError("");
    try { saveBlob(await apiBlob(`/admin/bookings/${b.id}/document/${type}`), `${type}-${b.reference}.pdf`); }
    catch (err) { setError(err.message); }
  };

  // opens WhatsApp on the number the guest gave in the booking, with the PDF link ready to send
  const sendWa = async (b, type) => {
    setError("");
    try { await openWhatsApp(`/admin/bookings/${b.id}/whatsapp-link`, type); }
    catch (err) { setError(err.message); }
  };

  const requests = bookings.filter((b) => b.cancelRequest?.status === "requested");

  const q = search.trim().toLowerCase();
  const qd = digits(search).slice(-10); // "+91 98765 43210" and "98765 43210" both work
  const shown = bookings.filter((b) =>
    (view !== "cancel-requests" || b.cancelRequest?.status === "requested") &&
    (view !== "refunds" || (b.status === "cancelled" && b.paymentStatus === "paid")) &&
    (!statusFilter || b.status === statusFilter) &&
    (!payFilter || b.paymentStatus === payFilter) &&
    (!q ||
      [b.guestName, b.reference].some((v) => String(v || "").toLowerCase().includes(q)) ||
      (qd.length >= 3 && digits(b.phone).includes(qd)))
  );

  return (
    <>
      <h1>Bookings</h1>
      {error && <p className="error">{error}</p>}

      {requests.length > 0 && (
        <section className="requests">
          <h2>Cancellation requests ({requests.length})</h2>
          {requests.map((b) => (
            <div className="request" key={b.id}>
              <div>
                <strong>{b.guestName}</strong> wants to cancel <strong>{b.reference}</strong>
                <div className="muted small">{b.roomName} · {fmt(b.checkIn)} to {fmt(b.checkOut)} · {money(b.totalAmount)} · {b.phone}</div>
                <div className="small">Payment: <StatusBadge value={b.paymentStatus} /> · Requested {dateTime(b.cancelRequest.requestedAt)}</div>
                <div className="small">Reason: {b.cancelRequest.reason || <span className="muted">not given</span>}</div>
              </div>
              <div className="row-actions">
                <button className="btn small danger-solid" onClick={() => approve(b)}>Approve cancellation</button>
                <button className="btn small" onClick={() => reject(b)}>Reject</button>
              </div>
            </div>
          ))}
        </section>
      )}

      <div className="filters">
        <input type="search" placeholder="Search by name, phone number or booking ID" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={view} onChange={(e) => setParams(e.target.value ? { view: e.target.value } : {})}>
          <option value="">All bookings</option>
          <option value="cancel-requests">Cancel requests</option>
          <option value="refunds">Refunds to process</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All booking status</option>
          {BOOKING_STATUS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={payFilter} onChange={(e) => setPayFilter(e.target.value)}>
          <option value="">All payment status</option>
          {PAYMENT_STATUS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        <table className="stack">
          <thead>
            <tr><th>Ref</th><th>Booked on</th><th>Guest</th><th>Room</th><th>Stay</th><th>Amount</th><th>Pay method</th><th>Booking status</th><th>Payment status</th><th></th></tr>
          </thead>
          <tbody>
            {shown.map((b) => {
              const cr = b.cancelRequest;
              return (
                <tr key={b.id} className={cr?.status === "requested" ? "row-alert" : ""}>
                  <td data-label="Booking ID">{b.reference}{b.newForAdminAt && !b.adminSeenAt && <span className="new-tag">NEW</span>}</td>
                  <td data-label="Booked on">{dateTime(b.createdAt)}</td>
                  <td data-label="Guest">{b.guestName}<div className="muted small">{b.phone}</div></td>
                  <td data-label="Room">{b.roomName}</td>
                  <td data-label="Stay">{fmt(b.checkIn)} to {fmt(b.checkOut)}<div className="muted small">{b.guests} guests</div></td>
                  <td data-label="Amount">{money(b.totalAmount)}</td>
                  <td data-label="Pay method">{b.paymentMethod === "razorpay" ? "Online" : "At hotel"}</td>
                  <td data-label="Booking status">
                    <div>
                      <select className={`badge-select ${b.status}`} value={b.status} onChange={(e) => update(b, { status: e.target.value })}>
                        {BOOKING_STATUS.map((s) => <option key={s}>{s}</option>)}
                      </select>
                      {cr?.status === "requested" && <div className="tag-line warn">Cancel requested</div>}
                      {cr?.status === "approved" && <div className="muted small">Cancelled at guest's request</div>}
                      {cr?.status === "rejected" && <div className="muted small">Cancel request rejected</div>}
                      {b.status === "cancelled" && b.paymentStatus === "paid" && <div className="tag-line warn">Refund to process</div>}
                    </div>
                  </td>
                  <td data-label="Payment status">
                    <div>
                      <select className={`badge-select ${b.paymentStatus}`} value={b.paymentStatus} onChange={(e) => update(b, { paymentStatus: e.target.value })}>
                        {PAYMENT_STATUS.map((s) => <option key={s}>{s}</option>)}
                      </select>
                      {b.paidAt && b.paymentStatus === "paid" && <div className="muted small">Paid {dateTime(b.paidAt)}</div>}
                    </div>
                  </td>
                  <td data-label="">
                    <div className="row-actions">
                      {["confirmed", "completed"].includes(b.status) && <button className="btn small" onClick={() => download(b, "confirmation")}>Confirmation PDF</button>}
                      {b.paymentStatus === "paid" && <button className="btn small" onClick={() => download(b, "receipt")}>Receipt PDF</button>}
                      {["confirmed", "completed"].includes(b.status) && <button className="btn small wa" onClick={() => sendWa(b, "confirmation")}><Icon name="whatsapp" size={14} /> Send confirmation</button>}
                      {b.paymentStatus === "paid" && <button className="btn small wa" onClick={() => sendWa(b, "receipt")}><Icon name="whatsapp" size={14} /> Send receipt</button>}
                      <button className="btn small danger" onClick={() => remove(b)}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {!shown.length && <tr><td colSpan="10" className="muted">No bookings found.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
