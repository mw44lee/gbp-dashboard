import { timingSafeEqual } from "node:crypto";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Same check as backend/src/gate.ts: when HQ starts the dashboard it sets
// HQ_GATE_KEY, and only requests carrying that key (added by HQ) are served.
function hqGate(): Plugin {
  const want = Buffer.from(process.env.HQ_GATE_KEY ?? "");
  return {
    name: "hq-gate",
    configureServer(server) {
      if (!want.length) return;
      server.middlewares.use((req, res, next) => {
        const got = Buffer.from(String(req.headers["x-hq-gate"] ?? ""));
        if (got.length === want.length && timingSafeEqual(got, want)) return next();
        res.statusCode = 403;
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.end("Open this dashboard from HQ.");
      });
    },
  };
}

// Dev-only proxy: the frontend calls fetch("/api/...") and Vite forwards it
// to the Express backend, so the browser never needs to know a different
// port/origin exists (and it matches how the app will be served in prod,
// behind a single reverse proxy).
export default defineConfig({
  plugins: [hqGate(), react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://127.0.0.1:4000",
    },
  },
});
