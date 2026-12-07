import { api } from "./api.js";

export async function openWhatsApp(path, type) {
  const tab = window.open("", "_blank");
  try {
    const { whatsapp } = await api(path, { method: "POST", body: { type } });
    if (tab) tab.location.href = whatsapp; else window.location.href = whatsapp;
  } catch (err) {
    if (tab) tab.close();
    throw err;
  }
}
