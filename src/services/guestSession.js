
const TOKEN = "guest_token";
const CONTACTS = "my_contacts";

const safe = (fn, fallback) => { try { return fn(); } catch { return fallback; } };

export const getGuestToken = () => (typeof window === "undefined" ? null : safe(() => localStorage.getItem(TOKEN), null));
export const setGuestToken = (t) => safe(() => localStorage.setItem(TOKEN, t));

/** The mobile number -> its last 10 digits. Returns "" if it is not a valid number. */
export function normalizeContact(input) {
  const d = String(input || "").replace(/\D/g, "");
  return d.length >= 10 ? d.slice(-10) : "";
}

export const getContacts = () => safe(() => JSON.parse(localStorage.getItem(CONTACTS)) || [], []);

export function addContact(c) {
  const list = [c, ...getContacts().filter((x) => x !== c)].slice(0, 3);
  safe(() => localStorage.setItem(CONTACTS, JSON.stringify(list)));
  return list;
}

export function removeContact(c) {
  const list = getContacts().filter((x) => x !== c);
  safe(() => localStorage.setItem(CONTACTS, JSON.stringify(list)));
  return list;
}

export function forgetAll() {
  safe(() => { localStorage.removeItem(TOKEN); localStorage.removeItem(CONTACTS); });
}
