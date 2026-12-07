import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // bundle the router into the server build so Node does not have to resolve its ESM files
  ssr: { noExternal: ["react-router-dom", "react-router", "@remix-run/router"] },
  // only used by `npm run dev:spa` (plain client-only mode); the SSR server has its own proxy
  server: { proxy: { "/api": "http://localhost:5000", "/uploads": "http://localhost:5000" } },
});
