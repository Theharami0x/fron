import { useEffect, useState } from "react";
import { api, saveBlob } from "../../services/api.js";
import { money } from "./helpers.jsx";

const shift = (day, n) => { const d = new Date(day + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const todayIST = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const signed = (n) => (n < 0 ? `- ${money(-n)}` : money(n)); // -2500 -> "- ₹2,500"
const label = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const short = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export default function AdminRevenue() {
  const t = todayIST();
  const [range, setRange] = useState({ from: shift(t, -29), to: t });
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    api(`/admin/revenue?from=${range.from}&to=${range.to}`).then(setData).catch((e) => setError(e.message));
  }, [range.from, range.to]);

  const lastMonthEnd = shift(t.slice(0, 8) + "01", -1);
  const presets = [
    ["Today", t, t],
    ["Last 7 days", shift(t, -6), t],
    ["Last 30 days", shift(t, -29), t],
    ["This month", t.slice(0, 8) + "01", t],
    ["Last month", lastMonthEnd.slice(0, 8) + "01", lastMonthEnd],
  ];

  const exportCsv = () => {
    const rows = [["Date", "Bookings made", "Payments received", "Online (Rs)", "At hotel (Rs)", "Refunds (Rs)", "Net revenue (Rs)"],
      ...data.days.map((d) => [d.date, d.bookings, d.payments, d.online, d.hotel, d.refunds, d.net]),
      ["Total", data.totals.bookings, data.totals.payments, data.totals.online, data.totals.hotel, data.totals.refunds, data.totals.net]];
    saveBlob(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }), `revenue-${data.from}-to-${data.to}.csv`);
  };

  const days = data?.days || [];
  const peak = Math.max(1, ...days.map((d) => Math.abs(d.net)));
  const x = data?.totals;

  const cards = x && [
    ["Net revenue", signed(x.net), "strong"],
    ["Received", money(x.gross)],
    ["Refunded", money(x.refunds)],
    ["Paid online", money(x.online)],
    ["Paid at hotel", money(x.hotel)],
    ["Payments", x.payments],
    ["Bookings made", x.bookings],
    ["Still to collect", money(data.toCollect)],
  ];

  return (
    <>
      <div className="row-between">
        <h1>Revenue</h1>
        {data && <button className="btn" onClick={exportCsv}>Download CSV</button>}
      </div>
      <p className="muted">Money received each day, counted on the day the booking was marked paid. Refunds are taken off on the day they were marked refunded. Partly paid bookings are not counted.</p>

      <div className="presets">
        {presets.map(([name, from, to]) => (
          <button key={name} type="button" className={`chip-btn ${range.from === from && range.to === to ? "on" : ""}`} onClick={() => setRange({ from, to })}>{name}</button>
        ))}
        <label className="range-input">From <input type="date" value={range.from} max={range.to} onChange={(e) => e.target.value && setRange({ ...range, from: e.target.value })} /></label>
        <label className="range-input">To <input type="date" value={range.to} min={range.from} onChange={(e) => e.target.value && setRange({ ...range, to: e.target.value })} /></label>
      </div>

      {error && <p className="error">{error}</p>}
      {!data && !error && <p className="muted">Loading...</p>}

      {data && (
        <>
          <div className="cards rev-cards">
            {cards.map(([name, value, kind]) => (
              <div className={`card ${kind || ""}`} key={name}><span className="muted">{name}</span><strong>{value}</strong></div>
            ))}
          </div>

          <h2>Net revenue per day</h2>
          <div className="rev-chart" role="img" aria-label="Bar chart of net revenue per day">
            {days.map((d) => (
              <div className="rev-col" key={d.date} title={`${label(d.date)}: ${money(d.net)}`}>
                <div className={`rev-bar ${d.net < 0 ? "neg" : ""}`} style={{ height: `${(Math.abs(d.net) / peak) * 100}%` }} />
              </div>
            ))}
          </div>
          <div className="rev-axis"><span>{short(days[0].date)}</span><span>{short(days[Math.floor(days.length / 2)].date)}</span><span>{short(days[days.length - 1].date)}</span></div>

          <h2>Day by day</h2>
          <div className="table-wrap">
            <table className="stack">
              <thead><tr><th>Date</th><th>Bookings made</th><th>Payments</th><th>Online</th><th>At hotel</th><th>Refunds</th><th>Net revenue</th></tr></thead>
              <tbody>
                {[...days].reverse().map((d) => (
                  <tr key={d.date} className={`${d.date === data.today ? "row-today" : ""} ${!d.bookings && !d.payments && !d.refunds ? "row-zero" : ""}`}>
                    <td data-label="Date">{label(d.date)}{d.date === data.today && <span className="new-tag">TODAY</span>}</td>
                    <td data-label="Bookings made">{d.bookings}</td><td data-label="Payments">{d.payments}</td>
                    <td data-label="Online">{money(d.online)}</td><td data-label="At hotel">{money(d.hotel)}</td>
                    <td data-label="Refunds">{d.refunds ? `- ${money(d.refunds)}` : money(0)}</td>
                    <td data-label="Net revenue"><strong>{signed(d.net)}</strong></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td data-label="Total">All days</td><td data-label="Bookings made">{x.bookings}</td><td data-label="Payments">{x.payments}</td><td data-label="Online">{money(x.online)}</td><td data-label="At hotel">{money(x.hotel)}</td><td data-label="Refunds">{x.refunds ? `- ${money(x.refunds)}` : money(0)}</td><td data-label="Net revenue">{signed(x.net)}</td></tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </>
  );
}
