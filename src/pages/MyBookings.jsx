import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api, apiBlob, saveBlob } from "../services/api.js";
import { getContacts, addContact, removeContact, forgetAll, normalizeContact, getGuestToken } from "../services/guestSession.js";
import { payOnline } from "../services/razorpay.js";
import { openWhatsApp } from "../services/whatsapp.js";
import { useConfig } from "../hooks/useData.js";
import { useSeo } from "../hooks/useSeo.js";
import { useConfirm } from "../components/ConfirmDialog.jsx";
import { useToast } from "../components/Toast.jsx";
import Icon from "../components/Icon.jsx";
import { fmt, dateTime } from "../utils/dates.js";
import { money, StatusBadge } from "./admin/helpers.jsx";

const METHOD = { razorpay: "Online", pay_at_hotel: "Pay at hotel" };
const time = (iso) => new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
const day = (iso) => fmt(iso.slice(0, 10));
const label = (c) => `Mobile ending ${c.slice(-4)}`;

export default function MyBookings() {
  const nav = useLocation().state || {};
  const { pathname } = useLocation();
  const config = useConfig();
  const confirm = useConfirm();
  useSeo(pathname, { config });

  const [contacts, setContacts] = useState([]);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const toast = useToast();
  const setError = (m) => { if (m) toast.error(m); };   // every message now pops up at the top
  const setNotice = (m) => { if (m) toast.success(m); };
  const [busy, setBusy] = useState(false);

  // Bookings come from the mobile numbers remembered on this device + bookings made here, so a refresh keeps them.
  const load = async (cs = getContacts()) => {
    if (!cs.length && !getGuestToken()) { setList([]); setLoading(false); return; }
    try { setList(await api("/my-bookings/find", { method: "POST", body: { contacts: cs } })); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { const cs = getContacts(); setContacts(cs); load(cs); }, []);

  const search = async (e) => {
    e.preventDefault();
    setError(""); setNotice("");
    const c = normalizeContact(input);
    if (!c) { setError("Please enter a valid 10-digit mobile number."); return; }
    setBusy(true);
    try {
      const found = await api("/my-bookings/find", { method: "POST", body: { contacts: [c] } });
      if (!found.some((b) => b.matched)) {
        setError("We could not find a booking with this mobile number. Please check it and try again.");
        return;
      }
      const next = addContact(c);
      setContacts(next);
      setInput("");
      await load(next);
      setNotice(`Showing bookings for ${label(c)}.`);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const stopShowing = (c) => { const next = removeContact(c); setContacts(next); load(next); };

  const clearAll = async () => {
    const ok = await confirm({ title: "Clear bookings from this device?", message: "Your bookings are not deleted. They just stop showing here until you look them up again with your mobile number.", confirmText: "Clear", cancelText: "Keep them" });
    if (!ok) return;
    forgetAll(); setContacts([]); setList([]); setNotice(""); setError("");
  };

  const cancel = async (b) => {
    const answer = await confirm({
      title: "Cancel this booking?",
      message: `${b.roomName}, ${fmt(b.checkIn)} to ${fmt(b.checkOut)} (${b.reference}). Your request is sent to the hotel for review and your booking stays active until it is approved.${b.paymentStatus === "paid" ? " Refunds follow our Cancellation & Refund Policy." : ""}`,
      confirmText: "Send cancellation request",
      cancelText: "Keep my booking",
      tone: "danger",
      input: { label: "Reason (optional)", placeholder: "Tell us why you need to cancel" },
    });
    if (!answer) return;
    setError(""); setNotice("");
    try {
      await api(`/my-bookings/${b.id}/cancel`, { method: "POST", body: { contacts, reason: answer.value } });
      setNotice("Your cancellation request has been sent to the hotel. We will notify you once it is reviewed.");
      load();
    } catch (err) { setError(err.message); }
  };

  const pay = async (b) => {
    setError(""); setNotice("");
    try {
      const paid = await payOnline(b);
      setNotice(paid.status === "cancelled"
        ? "Payment received, but the room was no longer available. The hotel will refund you."
        : "Payment successful. Your booking is confirmed.");
      load();
    } catch (err) {
      if (err.message !== "PAYMENT_CANCELLED") setError(err.message);
    }
  };

  const download = async (b, type) => {
    setError("");
    try { saveBlob(await apiBlob(`/my-bookings/${b.id}/document`, { method: "POST", body: { type } }), `${type}-${b.reference}.pdf`); }
    catch (err) { setError(err.message); }
  };

  // opens WhatsApp on the number given in the booking, with the PDF link ready to send
  const sendWa = async (b, type) => {
    try { await openWhatsApp(`/my-bookings/${b.id}/whatsapp-link`, type); } catch (err) { setError(err.message); }
  };

  return (
    <div className="section">
      <h1 className="page-title">My bookings</h1>
      {nav.justBooked && !nav.paid && !nav.roomLost && !nav.payMessage && (
        <p className="notice ok">Your room is reserved. Booking ID: <strong>{nav.justBooked}</strong>. You can always find this booking again with your mobile number.</p>
      )}
      {nav.paid && <p className="notice ok">Payment successful. Your booking <strong>{nav.justBooked}</strong> is confirmed. Download your receipt and confirmation below.</p>}
      {nav.roomLost && <p className="error">Payment received, but the room was taken while you were paying. The hotel will refund you.</p>}
      {nav.payMessage?.trim() && <p className="notice warn">{nav.payMessage}</p>}

      <form className="find1" onSubmit={search} noValidate>
        <label>Mobile number
          <input type="tel" inputMode="tel" value={input} onChange={(e) => setInput(e.target.value)} placeholder="98765 43210" autoComplete="tel" />
        </label>
        <button className="btn primary pill" disabled={busy}>{busy ? "Searching..." : "Show my bookings"}</button>
      </form>
      <p className="muted small"><Icon name="lock" size={14} /> No sign-up needed. Just your mobile number. We remember it on this device only, so your bookings are still here after a refresh.</p>

      {contacts.length > 0 && (
        <div className="chips">
          {contacts.map((c) => (
            <span className="chip" key={c}>{label(c)}<button type="button" aria-label={`Stop showing ${label(c)}`} onClick={() => stopShowing(c)}>×</button></span>
          ))}
          <button type="button" className="link-btn" onClick={clearAll}>Clear all from this device</button>
        </div>
      )}

      <div className="trips">
        {list.map((b) => {
          const cr = b.cancelRequest;
          const requested = cr?.status === "requested";
          const canPay = b.canManage && config.onlinePayment && b.status === "pending" && b.paymentStatus === "unpaid";
          const canCancel = ["pending", "confirmed"].includes(b.status) && !requested;
          return (
            <article className="trip" key={b.id}>
              <div className="trip-img" style={b.roomImage ? { backgroundImage: `url(${b.roomImage})` } : undefined} />
              <div className="trip-body">
                <h3>{b.roomName}</h3>
                <p>{fmt(b.checkIn)} to {fmt(b.checkOut)} · {b.guests} guest{b.guests > 1 ? "s" : ""}</p>
                <p className="muted">ID {b.reference} · Total {money(b.totalAmount)} · {METHOD[b.paymentMethod] || "Pay at hotel"}</p>
                <p className="muted small">{b.guestName} · {b.phone}</p>
                <p className="muted small">Booked on {dateTime(b.createdAt)}</p>
                <p className="badges"><StatusBadge value={b.status} /> <StatusBadge value={b.paymentStatus} /></p>
                {requested && <p className="notice warn small"><Icon name="clock" size={14} /> Cancellation requested on {day(cr.requestedAt)}. The hotel will review it and let you know.</p>}
                {cr?.status === "rejected" && b.status !== "cancelled" && (
                  <p className="notice warn small">The hotel could not accept your cancellation request.{cr.note ? ` Note: ${cr.note}` : ""} Your booking remains active.</p>
                )}
                {b.holdUntil && b.status === "pending" && b.paymentStatus === "unpaid" && <p className="small warn-text">Pay before {time(b.holdUntil)} to keep this room.</p>}
                {b.status === "cancelled" && b.cancelReason && <p className="small muted">{b.cancelReason}</p>}
                {!b.canManage && ["confirmed", "completed"].includes(b.status) && <p className="small muted">PDF documents are available on the device you booked from, and were sent to your WhatsApp.</p>}
              </div>
              <div className="trip-actions">
                {canPay && <button className="btn primary small" onClick={() => pay(b)}>Pay {money(b.totalAmount)} now</button>}
                {b.canManage && ["confirmed", "completed"].includes(b.status) && <button className="btn small" onClick={() => download(b, "confirmation")}>Hotel confirmation (PDF)</button>}
                {b.canManage && b.paymentStatus === "paid" && <button className="btn small" onClick={() => download(b, "receipt")}>Payment receipt (PDF)</button>}
                {canCancel && <button className="btn danger small" onClick={() => cancel(b)}>Cancel booking</button>}
              </div>
            </article>
          );
        })}
        {!loading && !list.length && <p className="muted">Enter your mobile number above to see your bookings. New here? <Link to="/rooms">Find a room</Link></p>}
      </div>
    </div>
  );
}
