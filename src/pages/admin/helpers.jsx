export const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export const BOOKING_STATUS = ["pending", "confirmed", "cancelled", "completed"];
export const PAYMENT_STATUS = ["unpaid", "partial", "paid", "refunded"];

export function StatusBadge({ value }) {
  return <span className={`badge ${value}`}>{value}</span>;
}
