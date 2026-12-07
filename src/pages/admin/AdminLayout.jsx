import { useCallback, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { api } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { dateTime } from "../../utils/dates.js";
import Icon from "../../components/Icon.jsx";

// short two-tone "ding" so the admin notices a new booking even when this tab is in the background
function ding() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    [660, 880].forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = freq;
      const t = ctx.currentTime + i * 0.18;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.start(t); o.stop(t + 0.4);
    });
  } catch { /* sound is optional */ }
}

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false); // phone: the menu slides in from the left
  const [newList, setNewList] = useState(null); // null = still loading
  const [toast, setToast] = useState(null);
  const known = useRef(null);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  // Checks for new bookings now and then every 20 seconds while the admin panel is open.
  const refreshNew = useCallback(async () => {
    try {
      const list = await api("/admin/new-bookings");
      setNewList(list);
      if (known.current === null) { known.current = new Set(list.map((b) => b.id)); return; }
      const fresh = list.filter((b) => !known.current.has(b.id));
      list.forEach((b) => known.current.add(b.id));
      if (fresh.length) { setToast(fresh[0]); ding(); }
    } catch { /* try again next time */ }
  }, []);

  useEffect(() => {
    refreshNew();
    const t = setInterval(refreshNew, 20000);
    return () => clearInterval(t);
  }, [refreshNew]);

  const count = newList?.length || 0;
  useEffect(() => { document.title = count ? `(${count}) New booking${count > 1 ? "s" : ""} | Hotel admin` : "Hotel admin"; }, [count]);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 15000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className={`admin ${menuOpen ? "menu-open" : ""}`}>
      <header className="admin-topbar">
        <button type="button" className="admin-menu-btn" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
          <Icon name={menuOpen ? "close" : "menu"} size={24} />
        </button>
        <span className="brand">Hotel admin</span>
        {count > 0 && <NavLink to="/admin/new-bookings" className="topbar-badge">{count} new</NavLink>}
      </header>

      <aside className="sidebar">
        <div className="brand">Hotel admin</div>
        <nav>
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/new-bookings">New bookings{count > 0 && <span className="nav-badge">{count}</span>}</NavLink>
          <NavLink to="/admin/bookings">All bookings</NavLink>
          <NavLink to="/admin/revenue">Revenue</NavLink>
          <NavLink to="/admin/rooms">Rooms</NavLink>
          <NavLink to="/admin/reviews">Reviews</NavLink>
        </nav>
        <div className="sidebar-foot">
          <a href="/" target="_blank" rel="noreferrer">View website</a>
          <button className="btn ghost" onClick={() => { logout(); navigate("/admin/login"); }}>Log out</button>
        </div>
      </aside>
      {menuOpen && <div className="admin-overlay" onClick={() => setMenuOpen(false)} />}

      <section className="admin-main"><Outlet context={{ newList, refreshNew }} /></section>

      {toast && (
        <div className="toast" role="status">
          <button type="button" className="toast-body" onClick={() => { setToast(null); navigate("/admin/new-bookings"); }}>
            <strong>New booking!</strong>
            <span>{toast.guestName} · {toast.roomName}</span>
            <span className="small">Booked {dateTime(toast.createdAt)} · {toast.reference}</span>
          </button>
          <button type="button" className="toast-close" aria-label="Close" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </div>
  );
}
