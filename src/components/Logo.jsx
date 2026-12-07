// Logo = a round mark + the hotel name. The mark is HOTEL_LOGO from backend/.env, or the first letter of the name.
export default function Logo({ name = "Hotel", logo = "", light = false }) {
  const letter = (String(name).trim()[0] || "H").toUpperCase();
  return (
    <span className={`logo ${light ? "light" : ""}`}>
      {logo ? <img className="logo-img" src={logo} alt="" width="38" height="38" /> : <span className="logo-mark" aria-hidden="true">{letter}</span>}
      <span className="logo-text">{name}</span>
    </span>
  );
}
