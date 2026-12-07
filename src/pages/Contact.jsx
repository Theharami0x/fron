import { useLocation } from "react-router-dom";
import { useConfig } from "../hooks/useData.js";
import { useSeo } from "../hooks/useSeo.js";
import { hotelOf } from "../seo.js";
import Icon from "../components/Icon.jsx";

const digits = (s) => String(s || "").replace(/\D/g, "");

export default function Contact() {
  const { pathname } = useLocation();
  const config = useConfig();
  const h = hotelOf(config);
  useSeo(pathname, { config });

  const address = [h.address, h.pincode].filter(Boolean).join(" - ");
  const mapQuery = h.mapQuery || [h.name, h.address, h.city, h.state, h.pincode].filter(Boolean).join(", ");
  const tel = h.phone && (digits(h.phone) ? "+" + digits(h.phone) : h.phone);

  return (
    <div className="section">
      <h1 className="page-title">Contact us</h1>
      <p>Questions about a room, your dates or a booking? Call or WhatsApp us and we will be happy to help.</p>

      <ul className="contact-cards contact-grid">
        <li><span className="ci"><Icon name="pin" /></span><div><strong>Address</strong><br />{address || `${h.city}, ${h.state}`}</div></li>
        {h.phone && <li><span className="ci"><Icon name="phone" /></span><div><strong>Phone</strong><br /><a href={`tel:${tel}`}>{h.phone}</a></div></li>}
        {h.whatsapp && <li><span className="ci"><Icon name="whatsapp" /></span><div><strong>WhatsApp</strong><br /><a href={`https://wa.me/${digits(h.whatsapp)}`} target="_blank" rel="noopener noreferrer">Chat with us</a></div></li>}
        <li><span className="ci"><Icon name="clock" /></span><div><strong>Check-in / Check-out</strong><br />From {h.checkIn || "12:00 PM"} / until {h.checkOut || "11:00 AM"}</div></li>
      </ul>

      <h2 className="section-title">Our location in {h.city}</h2>
      <div className="map-wrap">
        <iframe
          title={`Map showing ${h.name}, ${h.city}`}
          src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
      <p>
        <a className="btn primary pill" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`} target="_blank" rel="noopener noreferrer">
          <Icon name="navigation" size={18} /> Get directions
        </a>
      </p>
    </div>
  );
}
