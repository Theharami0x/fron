import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { InitialData } from "./context/InitialData.jsx";
import { ConfirmProvider } from "./components/ConfirmDialog.jsx";
import { ToastProvider } from "./components/Toast.jsx";
import { roomsKey, roomKey } from "./dataKeys.js";
import { getMeta, headHtml } from "./seo.js";

const PLAIN_PAGES = ["/my-bookings", "/contact", "/faq", "/privacy-policy", "/refund-policy"];

/** What does this URL need? (is it a real page, is it admin, which API data to load first) */
export function routeInfo(url) {
  const u = new URL(url, "http://localhost");
  const pathname = u.pathname.replace(/\/+$/, "") || "/";
  const params = u.searchParams;
  const admin = pathname === "/admin" || pathname.startsWith("/admin/");
  const keys = ["/config"];
  let known = admin;

  if (pathname === "/") {
    known = true;
    keys.push("/rooms");
  } else if (pathname === "/rooms") {
    known = true;
    keys.push(roomsKey(params));
  } else {
    const rv = pathname.match(/^\/rooms\/([^/]+)\/reviews$/);
    const m = rv || pathname.match(/^\/rooms\/([^/]+)$/);
    if (m) {
      known = true;
      let id = m[1];
      try { id = decodeURIComponent(id); } catch { /* keep as is */ }
      keys.push(roomKey(id, params));
    } else if (PLAIN_PAGES.includes(pathname)) {
      known = true;
    }
  }
  return { pathname, admin, known, keys };
}

export function render(url, data) {
  return renderToString(
    <InitialData.Provider value={data}>
      <StaticRouter location={url}>
        <AuthProvider>
          <ToastProvider>
            <ConfirmProvider>
              <App />
            </ConfirmProvider>
          </ToastProvider>
        </AuthProvider>
      </StaticRouter>
    </InitialData.Provider>
  );
}

/** The <head> tags (title, description, social preview, structured data) for this page. */
export function head(url, data, siteUrl) {
  const { pathname } = routeInfo(url);
  const room = Object.keys(data).find((k) => k.startsWith("/rooms/")) ? data[Object.keys(data).find((k) => k.startsWith("/rooms/"))] : null;
  return headHtml(getMeta(pathname, { config: data["/config"], room }, siteUrl), siteUrl);
}
