import { getFaqs } from "./content/faq.js";

const trim = (s, n) => {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t;
};
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const absolute = (url, siteUrl) => (!url ? "" : /^https?:/.test(url) ? url : siteUrl + url);

export const hotelOf = (config) => ({
  name: "Hotel", city: "Sehore", state: "Madhya Pradesh", address: "", phone: "", ...(config?.hotel || {}),
});

const hotelLd = (h, siteUrl, branding = {}) => ({
  "@context": "https://schema.org",
  "@type": "Hotel",
  name: h.name,
  url: siteUrl || undefined,
  image: absolute(branding.heroImage, siteUrl) || undefined,
  logo: absolute(branding.logo, siteUrl) || undefined,
  telephone: h.phone || undefined,
  address: {
    "@type": "PostalAddress",
    streetAddress: h.address || undefined,
    addressLocality: h.city,
    addressRegion: h.state,
    postalCode: h.pincode || undefined,
    addressCountry: "IN",
  },
  sameAs: [h.facebook, h.instagram].filter(Boolean),
});

const faqLd = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/** Title, description and structured data for a page. Used by the server AND the browser. */
export function getMeta(pathname, { config, room } = {}, siteUrl = "") {
  const h = hotelOf(config);
  const where = `${h.city}, ${h.state}`;
  const p = String(pathname || "/").replace(/\/+$/, "") || "/";
  const base = { path: p, siteName: h.name, robots: "index, follow", image: absolute(config?.branding?.heroImage, siteUrl), jsonLd: [] };

  if (p === "/admin" || p.startsWith("/admin/")) return { ...base, title: `Admin | ${h.name}`, description: "", robots: "noindex, nofollow" };

  if (p === "/")
    return {
      ...base,
      title: `Hotel in ${h.city}, ${h.state} | ${h.name}`,
      description: trim(`${h.name}, hotel in ${where}. Book comfortable rooms online with live availability, secure payment or pay at the hotel, and instant confirmation.`, 160),
      jsonLd: [hotelLd(h, siteUrl, config?.branding)],
    };

  if (p === "/rooms")
    return {
      ...base,
      title: `Rooms & Rates in ${h.city} | ${h.name}`,
      description: trim(`Browse rooms and prices at ${h.name}, a hotel in ${where}. Pick your dates, see what is available and book online in a minute.`, 160),
    };

  if (/^\/rooms\/[^/]+$/.test(p)) {
    if (!room) return { ...base, title: `Room | ${h.name}`, description: `Room details at ${h.name}, ${where}.` };
    const description = trim(
      `${room.name} at ${h.name} in ${where}. ${room.description || `${room.type} room for up to ${room.capacity} guests.`} From Rs. ${Number(room.pricePerNight).toLocaleString("en-IN")} per night.`,
      160
    );
    const image = absolute(room.images?.[0] || room.image, siteUrl);
    return {
      ...base,
      title: `${room.name} in ${h.city} | ${h.name}`,
      description,
      image,
      jsonLd: [{
        "@context": "https://schema.org",
        "@type": "HotelRoom",
        name: room.name,
        description,
        image: image || undefined,
        occupancy: { "@type": "QuantitativeValue", maxValue: room.capacity },
        containedInPlace: { "@type": "Hotel", name: h.name, address: { "@type": "PostalAddress", addressLocality: h.city, addressRegion: h.state, addressCountry: "IN" } },
      }],
    };
  }

  if (p === "/contact")
    return { ...base, title: `Contact ${h.name} | Hotel in ${h.city}`, description: trim(`Call or WhatsApp ${h.name} in ${where}. Questions about rooms, dates or your booking? We are happy to help.`, 160) };
  if (/^\/rooms\/[^/]+\/reviews$/.test(p)) {
    const name = room?.name || "this room";
    return { ...base, title: `Guest reviews: ${name} | ${h.name}`, description: trim(`Read what guests say about ${name} at ${h.name}, a hotel in ${where}.`, 160), robots: "noindex, follow" };
  }
  if (p === "/faq")
    return {
      ...base,
      title: `FAQ: Booking, Payment & Cancellation | ${h.name}`,
      description: trim(`Answers about booking, payment, check-in and cancellation at ${h.name}, a hotel in ${where}.`, 160),
      jsonLd: [faqLd(getFaqs(h, config))],
    };
  if (p === "/privacy-policy")
    return { ...base, title: `Privacy Policy | ${h.name}`, description: `How ${h.name} collects, uses and protects your personal information when you book with us.` };
  if (p === "/refund-policy")
    return { ...base, title: `Cancellation & Refund Policy | ${h.name}`, description: `Cancellation rules, refund timelines and how refunds are paid for bookings at ${h.name}, ${where}.` };
  if (p === "/my-bookings")
    return { ...base, title: `My bookings | ${h.name}`, description: `View or cancel your booking at ${h.name}.`, robots: "noindex, nofollow" };

  return { ...base, title: `Page not found | ${h.name}`, description: "This page could not be found.", robots: "noindex, nofollow" };
}

/** Server side: the <head> HTML string. */
export function headHtml(meta, siteUrl = "") {
  const canonical = siteUrl + (meta.path === "/" ? "/" : meta.path);
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    meta.description && `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${esc(meta.robots)}" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    meta.siteName && `<meta property="og:site_name" content="${esc(meta.siteName)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    meta.description && `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    meta.image && `<meta property="og:image" content="${esc(meta.image)}" />`,
    `<meta name="twitter:card" content="${meta.image ? "summary_large_image" : "summary"}" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    meta.description && `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    ...meta.jsonLd.map((ld) => `<script type="application/ld+json" data-seo-ld>${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`),
  ];
  return tags.filter(Boolean).join("\n    ");
}

/** Browser side: update the head when the visitor moves to another page without reloading. */
export function applyMeta(meta, siteUrl) {
  const set = (selector, tag, attrs) => {
    let el = document.head.querySelector(selector);
    if (!el) { el = document.createElement(tag); document.head.appendChild(el); }
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  };
  const canonical = siteUrl + (meta.path === "/" ? "/" : meta.path);
  document.title = meta.title;
  set('meta[name="description"]', "meta", { name: "description", content: meta.description || "" });
  set('meta[name="robots"]', "meta", { name: "robots", content: meta.robots });
  set('link[rel="canonical"]', "link", { rel: "canonical", href: canonical });
  set('meta[property="og:title"]', "meta", { property: "og:title", content: meta.title });
  set('meta[property="og:description"]', "meta", { property: "og:description", content: meta.description || "" });
  set('meta[property="og:url"]', "meta", { property: "og:url", content: canonical });
  document.head.querySelectorAll("script[data-seo-ld]").forEach((el) => el.remove());
  meta.jsonLd.forEach((ld) => {
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.setAttribute("data-seo-ld", "");
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  });
}
