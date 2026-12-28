import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite configuration.
//
// The provided backend runs on http://localhost:4000 (see server/index.js).
// We proxy every /api/* request from the browser to that server, so the
// frontend always calls same-origin relative URLs (e.g. "/api/city").
//
// Why a proxy instead of calling http://localhost:4000 directly?
//   1. It keeps the API base URL in one place (src/api.js).
//   2. In hosted/preview environments the browser is NOT on the same machine
//      as the server, so "localhost" from the browser would not reach it.
//      The Vite dev server runs inside the same environment as the server and
//      forwards the request for us.
//   3. It avoids cross-origin (CORS) complications during development.
export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0", // bind to all interfaces so the live preview can reach it
    port: 5173,
    // Host allow-list for the dev server. Only loopback and the sandboxed
    // live-preview domain are accepted; any other Host header is rejected.
    // Vite 5.4 matches array entries exactly, and a leading-dot entry acts as
    // a suffix wildcard, so ".e2b.app" matches any *.e2b.app preview host.
    // Safer than `allowedHosts: true` (which accepts every host) while still
    // allowing the preview to load. Dev-server only — no effect on the
    // production build in dist/.
    allowedHosts: ["localhost", ".e2b.app"],
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
});
