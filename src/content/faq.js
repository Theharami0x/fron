// Shown on the FAQ page AND used as FAQ structured data for Google.
export function getFaqs(hotel = {}, config = {}) {
  const name = hotel.name || "our hotel";
  const city = hotel.city || "Sehore";
  const state = hotel.state || "Madhya Pradesh";
  const hold = config.holdMinutes || 15;
  return [
    {
      q: `Where is ${name} located?`,
      a: `${name} is a hotel in ${city}, ${state}.${hotel.address ? ` Our address is ${hotel.address}.` : ""} You can find our phone number and a map on the Contact page.`,
    },
    {
      q: "How do I book a room?",
      a: "Choose your check-in and check-out dates, pick a room and press Reserve. Enter your name and mobile number, choose how you want to pay, and your room is held for you straight away. No account or sign-up is needed.",
    },
    {
      q: "Can I pay online, or only at the hotel?",
      a: "Both are possible. You can pay online with UPI, cards or netbanking (secured by Razorpay), or choose Pay at hotel and pay when you arrive.",
    },
    {
      q: "How long is my room held if I choose online payment?",
      a: `Your room is held for ${hold} minutes while you complete the payment. If the payment is not completed in time, the room is released for other guests.`,
    },
    {
      q: "What are the check-in and check-out times?",
      a: `Check-in is from ${hotel.checkIn || "12:00 PM"} and check-out is until ${hotel.checkOut || "11:00 AM"}. Please carry a valid photo ID for check-in.`,
    },
    {
      q: "How will I know my booking is confirmed?",
      a: "We send updates on WhatsApp or SMS to the mobile number you gave, whichever you choose while booking. Once your booking is confirmed you also get the Hotel Confirmation PDF, and after payment your Payment Receipt, directly in WhatsApp. You can get them again from My bookings on the device you booked from.",
    },
    {
      q: "How can I view my booking?",
      a: "Open My bookings and enter the mobile number you used while booking. There is no sign-up and no booking ID to remember. Your bookings stay on that page after a refresh on the same device.",
    },
    {
      q: "Can I cancel my booking?",
      a: "Yes. Open My bookings, find your booking and press Cancel booking to send a cancellation request. The hotel reviews it and you are notified. Refunds follow our Cancellation & Refund Policy.",
    },
    {
      q: "What if the room I want is sold out?",
      a: "Try different dates or another room type. Each room type has a limited number of rooms, and once all of them are booked for a night, that room cannot be booked again for that night. You can also contact us and we will help you find a good option.",
    },
  ];
}
