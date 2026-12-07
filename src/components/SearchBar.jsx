import { useState } from "react";
import { today, addDays } from "../utils/dates.js";

export default function SearchBar({ initial = {}, onSearch, label = "Search" }) {
  const [v, setV] = useState({
    checkIn: initial.checkIn || "",
    checkOut: initial.checkOut || "",
    guests: initial.guests || 2,
  });

  const set = (key) => (e) => {
    const value = e.target.value;
    setV((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "checkIn" && (!next.checkOut || next.checkOut <= value)) next.checkOut = addDays(value, 1);
      return next;
    });
  };

  return (
    <form className="searchbar" onSubmit={(e) => { e.preventDefault(); onSearch(v); }}>
      <label>Check-in
        <input type="date" min={today()} value={v.checkIn} onChange={set("checkIn")} required />
      </label>
      <label>Check-out
        <input type="date" min={addDays(v.checkIn || today(), 1)} value={v.checkOut} onChange={set("checkOut")} required />
      </label>
      <label>Guests
        <input type="number" min="1" max="10" value={v.guests} onChange={set("guests")} />
      </label>
      <button className="btn primary pill" type="submit">{label}</button>
    </form>
  );
}
