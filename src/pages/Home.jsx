import { Link, useLocation, useNavigate } from "react-router-dom";
import { useConfig, useData } from "../hooks/useData.js";
import { useSeo } from "../hooks/useSeo.js";
import { hotelOf } from "../seo.js";
import SearchBar from "../components/SearchBar.jsx";
import RoomCard from "../components/RoomCard.jsx";
import Icon from "../components/Icon.jsx";

const WHY = [
  { icon: "calendar", title: "Guaranteed availability", text: "A live room calendar. Booked means booked, no double bookings." },
  { icon: "card", title: "Secure, flexible payment", text: "Pay online by UPI, card or net banking, or at the hotel." },
  { icon: "bell", title: "Instant confirmation", text: "Confirmation and receipt PDF straight to your WhatsApp." },
  { icon: "lock", title: "Simple and private", text: "No sign-up. Find your booking with just your mobile number." },
];

export default function Home() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const config = useConfig();
  const h = hotelOf(config);
  const { data } = useData("/rooms");
  const safeData = Array.isArray(data)? data:(data?.rooms || data?.data || []);
  const rooms = safeData.slice(0, 3);
  useSeo(pathname, { config });

  const hero = config.branding?.heroImage || "/hero-default.jpg";
  const mapQuery = h.mapQuery || [h.name, h.address, h.city, h.state, h.pincode].filter(Boolean).join(", ");
  const search = ({ checkIn, checkOut, guests }) => navigate(`/rooms?${new URLSearchParams({ checkIn, checkOut, guests })}`);

  return (
    <>
      <section className="hero-photo">
        <img className="hero-bg" src={hero} alt={`${h.name}, hotel in ${h.city}`} />
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="eyebrow light">Welcome to comfortt inn</p>
          <h1>Feel at home, Even when <br/>you're away</h1>
          <p className="lead">At {h.name}, relax in well-kept rooms with friendly service. Choose your dates to see what is available and book in under a minute.</p>
          <SearchBar onSearch={search} label="Search rooms" />
        </div>
      </section>

      <section className="section">
        <div className="row-between">
          <h2 className="section-title">Our rooms</h2>
          <Link to="/rooms">See all rooms</Link>
        </div>
        <div className="room-grid">
          {rooms.map((r) => <RoomCard key={r.id} room={r} />)}
          {!rooms.length && <p className="muted">Rooms will show up here once the hotel adds them.</p>}
        </div>
      </section>

      <section className="why-band">
        <div className="why-inner">
          <h2 className="why-title">Why book with us</h2>
          <div className="why-row">
            {WHY.map((w) => (
              <div className="why-item" key={w.title}>
                <span className="why-icon"><Icon name={w.icon} size={24} /></span>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="find-us">
          <div>
            <h2 className="section-title">Find us in {h.city}</h2>
            <p>{[h.address, h.pincode].filter(Boolean).join(" - ") || `${h.city}, ${h.state}`}</p>
          </div>
          <div className="find-actions">
            <a className="btn primary pill" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`} target="_blank" rel="noopener noreferrer"><Icon name="navigation" size={18} /> Get directions</a>
            <Link className="btn pill" to="/contact">Contact &amp; map</Link>
          </div>
        </div>
      </section>
    </>
  );
}
