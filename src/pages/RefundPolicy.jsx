import { Link, useLocation } from "react-router-dom";
import { useConfig } from "../hooks/useData.js";
import { useSeo } from "../hooks/useSeo.js";
import { hotelOf } from "../seo.js";

// Change these numbers/words here if the hotel's rules are different.
const FREE_CANCEL_HOURS = 48;
const REFUND_DAYS = "5 to 7 working days";

export default function RefundPolicy() {
  const { pathname } = useLocation();
  const config = useConfig();
  const h = hotelOf(config);
  useSeo(pathname, { config });
  const hold = config.holdMinutes || 15;
  const contact = h.phone || "the details on our Contact page";

  return (
    <article className="section policy">
      <h1 className="page-title">Cancellation &amp; Refund Policy</h1>
      <p className="muted">Last updated: 23 November 2026</p>
      <p>This policy explains how cancellations and refunds work for bookings made on this website for {h.name}, {h.city}.</p>

      <h2>1. Paying for your booking</h2>
      <ul>
        <li><strong>Pay online:</strong> your room is held for {hold} minutes while you pay. If the payment is not completed in time, the room is released automatically and you are not charged.</li>
        <li><strong>Pay at hotel:</strong> nothing is charged online. You pay when you arrive.</li>
      </ul>

      <h2>2. How to cancel</h2>
      <p>Go to <Link to="/my-bookings">My bookings</Link>, enter the mobile number you booked with, and press <strong>Cancel booking</strong>. This sends a cancellation request to the hotel. Your booking stays active until the hotel approves the request, and we notify you by WhatsApp or SMS when it is reviewed. If you cannot use the website, please contact us at {contact}.</p>

      <h2>3. Refund amounts</h2>
      <div className="table-wrap policy-table">
        <table>
          <thead><tr><th>When you cancel</th><th>What you get back</th></tr></thead>
          <tbody>
            <tr><td>{FREE_CANCEL_HOURS} hours or more before check-in</td><td>Full refund of the amount you paid</td></tr>
            <tr><td>Less than {FREE_CANCEL_HOURS} hours before check-in</td><td>Amount paid, minus the charge for the first night</td></tr>
            <tr><td>No-show, or after check-in has started</td><td>No refund</td></tr>
          </tbody>
        </table>
      </div>
      <p>For bookings with Pay at hotel, nothing has been charged, so there is nothing to refund. For late cancellations or no-shows, the hotel may ask you to pay the first night's charge.</p>

      <h2>4. If the hotel cancels</h2>
      <p>If we have to cancel your booking, you receive a full refund of anything you paid, or we will offer you other dates if you prefer.</p>

      <h2>5. How and when refunds are paid</h2>
      <p>Approved refunds are processed by the hotel to the same payment method you used. They usually show in your account within {REFUND_DAYS}, depending on your bank. We message you when the refund has been processed.</p>

      <h2>6. Payment problems</h2>
      <ul>
        <li>If money was deducted but your booking was not confirmed, it is normally reversed automatically by your bank or payment provider within {REFUND_DAYS}. If it is not, contact us with your booking ID and payment ID.</li>
        <li>If you pay just as the room hold ends and the room is no longer available, we refund the full amount.</li>
      </ul>

      <h2>7. Changing your dates</h2>
      <p>Dates cannot be changed online. Contact us and we will help if rooms are available, or cancel and make a new booking.</p>

      <h2>8. Contact us</h2>
      <p>{h.name}, {[h.address, h.city, h.state, h.pincode].filter(Boolean).join(", ")}. Call: {contact}.</p>
      <p className="muted">See also our <Link to="/privacy-policy">Privacy Policy</Link>.</p>
    </article>
  );
}
