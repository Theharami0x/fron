// The server and the browser must build identical keys for the same data.
export const roomsKey = (params) => {
  const q = new URLSearchParams(params).toString();
  return "/rooms" + (q ? "?" + q : "");
};

export function roomKey(id, params) {
  const p = new URLSearchParams(params);
  const ci = p.get("checkIn");
  const co = p.get("checkOut");
  return `/rooms/${id}` + (ci && co && co > ci ? `?checkIn=${ci}&checkOut=${co}` : "");
}
