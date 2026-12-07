import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../services/api.js";
import { setGuestToken, addContact, normalizeContact } from "../services/guestSession.js";
import { payOnline } from "../services/razorpay.js";
import { useConfig, useData } from "../hooks/useData.js";
import { useToast } from "../components/Toast.jsx";
import { useSeo } from "../hooks/useSeo.js";
import { roomKey } from "../dataKeys.js";
import { today, addDays, nightsBetween } from "../utils/dates.js";
import { money } from "./admin/helpers.jsx";
import { Stars } from "../components/Stars.jsx";
import Reviews from "../components/Reviews.jsx";

const CHANNEL = { whatsapp: "WhatsApp", sms: "SMS" };
// WhatsApp is the default way to receive the booking messages and the confirmation / receipt PDF
const defaultVia = (c) => (c.channels?.whatsapp ? ["whatsapp"] : c.channels?.sms ? ["sms"] : []);

export default function RoomDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const checkIn = params.get("checkIn") || "";
  const checkOut = params.get("checkOut") || "";
  const guests = Number(params.get("guests")) || 2;
  const datesOk = checkIn && checkOut && checkOut > checkIn;

  const config = useConfig();
  const { data: room, error: pageError, reload } = useData(roomKey(id, params));
  useSeo(pathname, { config, room });

  const toast = useToast();
  const [guest, setGuest] = useState({ guestName: "", phone: "" });
  const [method, setMethod] = useState(config.onlinePayment ? "razorpay" : "pay_at_hotel");
  const [via, setVia] = useState(() => defaultVia(config));
  const [busy, setBusy] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  // set the default payment method and message channels once the hotel settings are known
  const inited = useRef(false);
  useEffect(() => {
    if (inited.current || config.onlinePayment === undefined) return;
    inited.current = true;
    setMethod(config.onlinePayment ? "razorpay" : "pay_at_hotel");
    setVia(defaultVia(config));
  }, [config]);

  const setDate = (key, value) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    if (key === "checkIn" && (!next.get("checkOut") || next.get("checkOut") <= value)) next.set("checkOut", addDays(value, 1));
    if (!next.get("guests")) next.set("guests", "2");
    setParams(next, { replace: true });
  };
  const toggleVia = (ch) => setVia((v) => (v.includes(ch) ? v.filter((x) => x !== ch) : [...v, ch]));

  if (pageError && !room) return <div className="section"><p className="error">{pageError}</p></div>;
  if (!room) return <div className="section"><p className="muted">Loading...</p></div>;

  const nights = datesOk ? nightsBetween(checkIn, checkOut) : 0;
  const total = room.pricePerNight * nights;
  const soldOut = datesOk && room.unitsLeft === 0;
  const tooMany = guests > room.capacity;
  const channels = Object.keys(config.channels || {}).filter((c) => config.channels[c]);
  const photos = [0, 1, 2].map((i) => room.images?.[i] || "");

  const reserve = async (e) => {
    e.preventDefault();
    // check everything first and tell the guest what is missing in a pop-up
    if (!datesOk) return toast.error("Please choose your check-in and check-out dates");
    if (guest.guestName.trim().length < 2) return toast.error("Please enter your full name");
    if (guest.phone.replace(/\D/g, "").length < 10) return toast.error("Please enter a valid 10-digit mobile number");

    setBusy(true);
    try {
      const booking = await api("/bookings", {
        method: "POST",
        body: { roomId: room.id, checkIn, checkOut, guests, ...guest, paymentMethod: method, notifyVia: via },
      });
      // this device now holds a "booking pass" for this booking (PDFs, pay again) and remembers the mobile number
      setGuestToken(booking.guestToken);
      addContact(normalizeContact(booking.phone));

      if (method === "razorpay") {
        try {
          const paid = await payOnline(booking);
          if (paid.status === "cancelled") toast.error("Payment received, but the room was taken while you were paying. The hotel will refund you.");
          else toast.success("Payment successful! Your booking is confirmed.");
          navigate("/my-bookings", { state: { justBooked: booking.reference, paid: paid.status !== "cancelled", roomLost: paid.status === "cancelled" } });
        } catch (err) {
          toast.error(err.message === "PAYMENT_CANCELLED"
            ? `Payment was not completed. Your room is held for ${config.holdMinutes || 15} minutes. You can pay from My bookings.`
            : err.message);
          navigate("/my-bookings", { state: { justBooked: booking.reference, payMessage: " " } });
        }
        return;
      }
      toast.success(`Booking successful! Your booking ID is ${booking.reference}.`);
      navigate("/my-bookings", { state: { justBooked: booking.reference } });
    } catch (err) {
      toast.error(err.message || "Your booking could not be completed. Please try again.");
      reload(); // refresh availability if someone else just booked it
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="section">
      <div className="gallery">
        {photos.map((src, i) => (
          <button type="button" key={i} className={`g g${i}`} style={src ? { backgroundImage: `url(${src})` } : undefined} onClick={() => src && setLightbox(i)} aria-label={`Open photo ${i + 1}`}>
            {!src && i === 0 && <span>{room.type}</span>}
          </button>
        ))}
      </div>
      {lightbox !== null && (
        <div className="dialog-bg" onClick={() => setLightbox(null)}>
          <img className="lightbox" src={photos[lightbox]} alt={room.name} />
        </div>
      )}

      <div className="detail">
        <div>
          <h1>{room.name}</h1>
          <p className="muted">{room.type} · up to {room.capacity} guests</p>
          <a className="rating-line" href="#reviews">
            <Stars value={room.rating?.average || 0} size={18} />
            {room.rating?.count > 0
              ? <><strong>{room.rating.average.toFixed(1)}</strong> <span className="muted">({room.rating.count} review{room.rating.count > 1 ? "s" : ""})</span></>
              : <span className="muted">No reviews yet</span>}
          </a>
          <p>{room.description || "A comfortable room for your stay."}</p>
          {!!room.amenities?.length && (
            <>
              <h2>What this room offers</h2>
              <ul className="amenities">{room.amenities.map((a) => <li key={a}>{a}</li>)}</ul>
            </>
          )}
        </div>

        <form className="book-card" onSubmit={reserve} noValidate>
          <p className="price"><strong>{money(room.pricePerNight)}</strong> <span className="muted">per night</span></p>

          <div className="dates">
            <label>Check-in<input type="date" min={today()} value={checkIn} onChange={(e) => setDate("checkIn", e.target.value)} required /></label>
            <label>Check-out<input type="date" min={addDays(checkIn || today(), 1)} value={checkOut} onChange={(e) => setDate("checkOut", e.target.value)} required /></label>
          </div>
          <label>Guests
            <input type="number" min="1" max={room.capacity} value={guests} onChange={(e) => setDate("guests", e.target.value)} />
          </label>

          {datesOk && !soldOut && room.unitsLeft != null && room.unitsLeft <= 2 && <p className="notice warn">Only {room.unitsLeft} left for these dates</p>}
          {soldOut && <p className="error">Sold out for these dates. Try different dates.</p>}
          {tooMany && <p className="error">This room fits up to {room.capacity} guests.</p>}

          {datesOk && !soldOut && !tooMany && (
            <>
              <label>Full name<input required value={guest.guestName} onChange={(e) => setGuest({ ...guest, guestName: e.target.value })} /></label>
              <label>Mobile number<input type="tel" required value={guest.phone} onChange={(e) => setGuest({ ...guest, phone: e.target.value })} /></label>
              <p className="muted small">You can view or cancel this booking later from My bookings using just your mobile number.</p>

              <fieldset className="opts">
                <legend>How would you like to pay?</legend>
                {config.onlinePayment && (
                  <label className="radio">
                    <input type="radio" name="pm" checked={method === "razorpay"} onChange={() => setMethod("razorpay")} />
                    <span>Pay online now <small className="muted">UPI, cards, netbanking</small></span>
                  </label>
                )}
                <label className="radio">
                  <input type="radio" name="pm" checked={method === "pay_at_hotel"} onChange={() => setMethod("pay_at_hotel")} />
                  <span>Pay at hotel <small className="muted">Pay when you arrive</small></span>
                </label>
              </fieldset>

              {!!channels.length && (
                <fieldset className="opts">
                  <legend>Send booking updates and PDFs to this number on</legend>
                  <div className="checks">
                    {channels.map((c) => (
                      <label className="radio" key={c}>
                        <input type="checkbox" checked={via.includes(c)} onChange={() => toggleVia(c)} /> {CHANNEL[c]}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              <div className="breakdown">
                <span>{money(room.pricePerNight)} x {nights} night{nights > 1 ? "s" : ""}</span>
                <strong>{money(total)}</strong>
              </div>
              <button className="btn primary pill block" disabled={busy}>
                {busy ? "Please wait..." : method === "razorpay" ? `Reserve and pay ${money(total)}` : "Reserve"}
              </button>
              <p className="muted small">
                {method === "razorpay" ? `Your room is held for ${config.holdMinutes || 15} minutes while you pay.` : "You will not be charged now. The hotel confirms your booking."}
              </p>
            </>
          )}
          {!datesOk && <p className="muted small">Choose your dates to see availability and the total.</p>}
        </form>
      </div>

      <Reviews roomId={room.id} onPosted={reload} />
    </div>
  );
}
