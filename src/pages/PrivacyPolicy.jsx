import { useLocation } from "react-router-dom";
import { useConfig } from "../hooks/useData.js";
import { useSeo } from "../hooks/useSeo.js";
import { hotelOf } from "../seo.js";

export default function PrivacyPolicy() {
  const { pathname } = useLocation();
  const config = useConfig();
  const h = hotelOf(config);
  useSeo(pathname, { config });
  const contact = h.phone || "the contact details on our Contact page";

  return (
    <article className="section policy">
      <h1 className="page-title">Privacy Policy</h1>
      <p className="muted">Last updated: 23 November 2026</p>
      <p>This policy explains what personal information {h.name} ("we", "us") collects when you use this website to book a room, why we collect it, and how we use and protect it. By using the website you agree to this policy.</p>

      <h2>1. Information we collect</h2>
      <ul>
        <li><strong>Booking details:</strong> your name, mobile number, number of guests, the room and dates you book, the amount, and the status of your booking and payment.</li>
        <li><strong>Payment information:</strong> online payments are handled by Razorpay. We receive only the payment status and reference numbers (such as the order and payment ID). We do <strong>not</strong> see or store your card, UPI or bank details.</li>
        <li><strong>Cancellation requests:</strong> the reason you give when you ask to cancel a booking.</li>
        <li><strong>Reviews you post:</strong> your name, city, star rating and comment. These are shown publicly on the room page.</li>
        <li><strong>Technical information:</strong> your IP address and browser details, which our servers record in normal logs and which we use to keep the website secure (for example, to limit repeated wrong attempts to open someone else's booking).</li>
        <li><strong>Browser storage:</strong> so that My bookings still works after you refresh the page, your browser stores the mobile number you looked up, and a booking pass for bookings made on that device (kept for 30 days, or until you clear it from the My bookings page). We do not use advertising or tracking cookies at present. If we add analytics later, we will update this policy.</li>
      </ul>

      <h2>2. How we use your information</h2>
      <ul>
        <li>to create, manage and confirm your booking and to make sure a room is not booked twice;</li>
        <li>to take payment, issue your payment receipt and hotel confirmation, and process refunds;</li>
        <li>to send you messages about your booking (received, confirmed, paid, cancelled, refunded and a thank-you after your stay) by WhatsApp or SMS on the mobile number you gave, on the channel you choose while booking. Your hotel confirmation and payment receipt are sent as PDF documents, directly in WhatsApp;</li>
        <li>to let you look up your booking with your mobile number, pay for it and request cancellation;</li>
        <li>to show guest reviews and star ratings on our room pages;</li>
        <li>to reply to your questions and requests;</li>
        <li>to keep records required for accounting, tax and legal reasons, and to prevent fraud and misuse.</li>
      </ul>

      <h2>3. Who we share it with</h2>
      <p>We do not sell your personal information. We share it only with the services that help us run the booking, and only what they need:</p>
      <ul>
        <li>Razorpay, to process online payments;</li>
        <li>our SMS and WhatsApp provider, to deliver your booking messages and PDF documents;</li>
        <li>our website hosting and technology providers;</li>
        <li>government or law-enforcement authorities when the law requires it.</li>
      </ul>
      <p>The map on our Contact page is provided by Google Maps. When you load it, Google may collect information as described in Google's own privacy policy.</p>

      <h2>4. How long we keep it</h2>
      <p>We keep booking and payment records for as long as needed to provide the service and to meet legal, tax and accounting requirements.</p>

      <h2>5. How we protect it</h2>
      <p>Access to booking records is limited to authorised hotel staff. When a booking is looked up with only a mobile number, the name and number shown are partly hidden, PDF documents are available only on the device that made the booking, and repeated lookups from one device are limited. No method of storing or sending information is completely secure, but we take reasonable steps to protect yours.</p>

      <h2>6. Your choices and rights</h2>
      <p>You can ask us to show you the information we hold about you, correct it, or delete it (we may need to keep some records where the law requires). You can also choose which channel (WhatsApp or SMS) we use for booking messages when you book, and ask us to stop using a channel. To make a request, contact us at {contact}.</p>

      <h2>7. Children</h2>
      <p>Bookings must be made by adults (18 or older). We do not knowingly collect information from children.</p>

      <h2>8. Changes to this policy</h2>
      <p>We may update this policy from time to time. The "last updated" date at the top shows when it last changed.</p>

      <h2>9. Contact us</h2>
      <p>{h.name}, {[h.address, h.city, h.state, h.pincode].filter(Boolean).join(", ")}. Call or WhatsApp: {contact}.</p>
    </article>
  );
}
