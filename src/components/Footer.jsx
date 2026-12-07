import { Link } from "react-router-dom";
import { useConfig } from "../hooks/useData.js";
import { hotelOf } from "../seo.js";
import Icon from "./Icon.jsx";
import Logo from "./Logo.jsx";

const digits = (s) => String(s || "").replace(/\D/g, "");

export default function Footer() {
  const config = useConfig();
  const h = hotelOf(config);
  const place = [h.city, h.state].filter(Boolean).join(", ");
  const address = [h.address, h.pincode].filter(Boolean).join(" - ");

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <Link to="/" className="footer-brand"><Logo name={h.name} logo={config.branding?.logo} light /></Link>
          <p className="footer-about">A comfortable hotel in {place}. Check live availability, book in a minute, and pay online or at the hotel.</p>
          <div className="socials">
            {h.facebook && <a href={h.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Icon name="facebook" /></a>}
            {h.instagram && <a href={h.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon name="instagram" /></a>}
            {h.whatsapp && <a href={`https://wa.me/${digits(h.whatsapp)}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"><Icon name="whatsapp" /></a>}
          </div>
        </div>

        <div>
          <h3>Explore</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/rooms">Rooms</Link></li>
            <li><Link to="/my-bookings">My bookings</Link></li>
            <li><Link to="/contact">Contact &amp; location</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
          </ul>
        </div>

        <div>
          <h3>Policies</h3>
          <ul>
            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            <li><Link to="/refund-policy">Cancellation &amp; Refund Policy</Link></li>
          </ul>
          <p className="secure"><Icon name="shield" size={16} /> Payments secured by Razorpay</p>
        </div>

        <div>
          <h3>Contact</h3>
          <ul className="contact-list">
            <li><Icon name="pin" size={18} /><span>{address || place}</span></li>
            {h.phone && <li><Icon name="phone" size={18} /><a href={`tel:${digits(h.phone) ? "+" + digits(h.phone) : h.phone}`}>{h.phone}</a></li>}
            <li><Icon name="clock" size={18} /><span>Check-in {h.checkIn || "12:00 PM"} · Check-out {h.checkOut || "11:00 AM"}</span></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} {h.name}, {place}. All rights reserved.</div>
    </footer>
  );
}
