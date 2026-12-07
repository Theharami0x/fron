import { useLocation, useSearchParams } from "react-router-dom";
import { useConfig, useData } from "../hooks/useData.js";
import { useSeo } from "../hooks/useSeo.js";
import { roomsKey } from "../dataKeys.js";
import SearchBar from "../components/SearchBar.jsx";
import RoomCard from "../components/RoomCard.jsx";

export default function Rooms() {
  const [params, setParams] = useSearchParams();
  const { pathname } = useLocation();
  const config = useConfig();
  const key = roomsKey(params);
  const { data: rooms, error } = useData(key);
  useSeo(pathname, { config });

  const query = params.toString();
  const search = ({ checkIn, checkOut, guests }) => setParams({ checkIn, checkOut, guests });
  const hasDates = params.get("checkIn") && params.get("checkOut");

  return (
    <div className="section">
      <h1 className="page-title">Rooms</h1>
      <SearchBar key={query} initial={Object.fromEntries(params)} onSearch={search} label="Update" />
      {error && <p className="error">{error}</p>}
      {!rooms && !error && <p className="muted">Loading rooms...</p>}
      {rooms && (
        <>
          <p className="muted">
            {rooms.length} room type{rooms.length === 1 ? "" : "s"}
            {hasDates ? " for your dates" : ". Choose dates to see what is available."}
          </p>
          <div className="room-grid">
            {(Array.isArray(rooms)?rooms:[]).map((r) => <RoomCard key={r.id} room={r} query={query} />)}
          </div>
        </>
      )}
    </div>
  );
}
