import { api } from "./api.js";

function loadCheckout() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = resolve;
    s.onerror = () => reject(new Error("Could not load the payment window. Please check your internet."));
    document.body.appendChild(s);
  });
}

/**
 * Opens Razorpay for a booking. Resolves with the updated booking after the payment is verified.
 * Rejects with Error("PAYMENT_CANCELLED") if the guest closes the window.
 */
export async function payOnline(booking) {
  await loadCheckout();
  const order = await api("/payments/razorpay/order", { method: "POST", body: { bookingId: booking.id } });

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: order.hotelName,
      description: `Booking ${booking.reference}`,
      order_id: order.orderId,
      prefill: { name: booking.guestName, contact: booking.phone },
      theme: { color: "#17282e" },
      handler: async (response) => {
        try {
          const updated = await api("/payments/razorpay/verify", {
            method: "POST",
            body: { bookingId: booking.id, ...response },
          });
          resolve(updated);
        } catch (err) { reject(err); }
      },
      modal: { ondismiss: () => reject(new Error("PAYMENT_CANCELLED")) },
    });
    rzp.on("payment.failed", (r) => reject(new Error(r.error?.description || "Payment failed. Please try again.")));
    rzp.open();
  });
}
