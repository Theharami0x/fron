
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";

const root = path.dirname(fileURLToPath(import.meta.url));
const isProd = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT || 5173);
const API_URL = process.env.VITE_API_URL || "https://backend-nwig.onrender.com";

const app = express();
app.set("trust proxy", true);
app.disable("x-powered-by");

// 1) forward API + uploaded images to the backend
app.use(
  createProxyMiddleware({
    target: API_URL,
    changeOrigin: true,
    xfwd: true, // pass the visitor's real IP to the backend
    pathFilter: (pathname) => pathname.startsWith("/api") || pathname.startsWith("/uploads"),
  })
);

// 2) static files (production) or Vite dev middleware (development)
let vite;
if (isProd) {
  app.use(express.static(path.join(root, "dist/client"), { index: false }));
} else {
  const { createServer } = await import("vite");
  vite = await createServer({ root, server: { middlewareMode: true }, appType: "custom" });
  app.use(vite.middlewares);
}

const siteUrl = (req) => (process.env.SITE_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");

let prodTemplate, prodServer;
async function getTemplate(url) {
  if (isProd) return (prodTemplate ||= fs.readFileSync(path.join(root, "dist/client/index.html"), "utf-8"));
  return vite.transformIndexHtml(url, fs.readFileSync(path.join(root, "index.html"), "utf-8"));
}
async function getServerModule() {
  if (isProd) return (prodServer ||= await import("./dist/server/entry-server.js"));
  return vite.ssrLoadModule("/src/entry-server.jsx");
}

// load the data a page needs, so the HTML already contains rooms, hotel details, etc.
async function prefetch(keys) {
  const data = {};
  let notFound = false;
  await Promise.all(
    keys.map(async (key) => {
      try {
        const r = await fetch(`${API_URL}/api${key}`);
        if (r.status === 404) notFound = true;
        else if (r.ok) data[key] = await r.json();
      } catch {
        /* backend down: the page will try again in the browser */
      }
    })
  );
  return { data, notFound };
}

// robots.txt and sitemap.xml for search engines
app.get("/robots.txt", (req, res) => {
  res.type("text/plain").send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /my-bookings\n\nSitemap: ${siteUrl(req)}/sitemap.xml\n`
  );
});

app.get("/sitemap.xml", async (req, res) => {
  const site = siteUrl(req);
  let rooms = [];
  try {
    rooms = await (await fetch(`${API_URL}/api/rooms`)).json();
  } catch {
    /* ignore */
  }
  const paths = ["/", "/rooms", "/contact", "/faq", "/privacy-policy", "/refund-policy", ...rooms.map((r) => `/rooms/${r.id}`)];
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    paths.map((p) => `  <url><loc>${site}${p}</loc></url>`).join("\n") +
    `\n</urlset>\n`;
  res.type("application/xml").send(xml);
});

// 3) every page request: render React to HTML on the server
app.use(async (req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") return next();
  const url = req.originalUrl;
  try {
    const [template, mod] = await Promise.all([getTemplate(url), getServerModule()]);
    const info = mod.routeInfo(url);

    let data = {};
    let status = info.known ? 200 : 404;
    if (!info.admin) {
      const r = await prefetch(info.keys);
      data = r.data;
      if (r.notFound) status = 404;
    }

    const appHtml = info.admin ? "" : mod.render(url, data); // admin pages render in the browser
    const html = template
      .replace("<!--app-head-->", () => mod.head(url, data, siteUrl(req)))
      .replace("<!--app-html-->", () => appHtml)
      .replace("<!--app-data-->", () => `<script>window.__INITIAL_DATA__=${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`);

    res.status(status).set({ "Content-Type": "text/html; charset=utf-8" }).end(html);
  } catch (err) {
    vite?.ssrFixStacktrace(err);
    console.error(err);
    res.status(500).set({ "Content-Type": "text/plain" }).end("Something went wrong. Please try again.");
  }
});

app.listen(port, () => console.log(`Website running on http://localhost:${port} (${isProd ? "production" : "development"})`));
