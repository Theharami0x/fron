import { Link } from "react-router-dom";
import { money } from "../pages/admin/helpers.jsx";
import { Stars } from "./Stars.jsx";

export default function RoomCard({ room, query = "" }) {
  const cover = room.images?.[0] || room.image;
  const soldOut = room.unitsLeft === 0;
  const few = room.unitsLeft != null && room.unitsLeft > 0 && room.unitsLeft <= 2;

  return (
    <Link to={`/rooms/${room.id}${query ? `?${query}` : ""}`} className={`room-card ${soldOut ? "sold" : ""}`}>
      <div className="room-img" style={cover ? { backgroundImage: `url(${cover})` } : undefined}>
        {!cover && <span>{room.type}</span>}
        {soldOut && <em className="tag">Sold out for these dates</em>}
        {few && <em className="tag warn">Only {room.unitsLeft} left</em>}
      </div>
      <h3>{room.name}</h3>
      <p className="muted">{room.type} · up to {room.capacity} guests</p>
      {room.rating?.count > 0 && <p className="card-rating"><Stars value={room.rating.average} size={14} /> <strong>{room.rating.average.toFixed(1)}</strong> <span className="muted">({room.rating.count})</span></p>}
      <p><strong>{money(room.pricePerNight)}</strong> <span className="muted">per night</span></p>
    </Link>
  );
}
