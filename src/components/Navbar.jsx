import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useConfig } from "../hooks/useData.js";
import { hotelOf } from "../seo.js";
import Icon from "./Icon.jsx";
import Logo from "./Logo.jsx";

export default function Navbar() {
  const config = useConfig();
  const hotel = hotelOf(config);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); }, [pathname]); // close the menu after choosing a page

  return (
    <header className="site-header">
      <div className="header-bar">
        <Link to="/" className="site-brand" aria-label={`${hotel.name} home`}><Logo name={hotel.name} logo={config.branding?.logo} /></Link>
        <button type="button" className="menu-btn" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <Icon name={open ? "close" : "menu"} size={24} />
        </button>
        <nav className={`site-nav ${open ? "open" : ""}`} aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/rooms">Rooms</NavLink>
          <NavLink to="/my-bookings">My bookings</NavLink>
          <NavLink to="/contact">Contact</NavLink>
          <Link to="/rooms" className="btn primary pill nav-cta">Book now</Link>
        </nav>
      </div>
    </header>
  );
}
