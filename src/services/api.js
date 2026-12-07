const API_DOMAIN = import.meta.env.VITE_API_URL;
const BASE = `${API_DOMAIN}/api`;

const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };

function authHeader(path) {
  if (typeof window === "undefined") return {};
  const token = read(path.startsWith("/admin") ? "admin_token" : "guest_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options, asBlob) {
  const isAdmin = path.startsWith("/admin");
  const hadAdminToken = !!read("admin_token");
  const res = await fetch(BASE + path, {
    method: options.method || "GET",
    headers: { "Content-Type": "application/json", ...authHeader(path) },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (res.status === 401 && isAdmin && hadAdminToken) {
    localStorage.removeItem("admin_token");
    window.location.assign("/admin/login");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = new Error(data.message || "Request failed");
    err.status = res.status;
    throw err;
  }
  return asBlob ? res.blob() : res.json().catch(() => ({}));
}

export const api = (path, options = {}) => request(path, options, false);
export const apiBlob = (path, options = {}) => request(path, options, true);

export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Admin: upload one image file into a folder ("rooms", "hero", "logo", "general"). Returns { url, id, folder }.
export async function uploadImage(file, folder = "general") {
  const form = new FormData();
  form.append("folder", folder);
  form.append("image", file);
  const res = await fetch(BASE + "/admin/upload", { method: "POST", headers: authHeader("/admin/upload"), body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Upload failed");
  return data;
}
