import { timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";

// When a parent app starts this dashboard it passes a secret in HQ_GATE_KEY and
// sends the same value as the X-HQ-Gate header, so only requests that came
// through that app's own login check are answered. Without it, any other
// Windows account on the same PC could open localhost and read everything.
// Running `npm run dev` by hand leaves the variable unset and the check off.
const key = process.env.HQ_GATE_KEY ?? "";

export const gate: RequestHandler = (req, res, next) => {
  if (!key) return next();
  const got = Buffer.from(req.get("x-hq-gate") ?? "");
  const want = Buffer.from(key);
  if (got.length === want.length && timingSafeEqual(got, want)) return next();
  res.status(403).json({ error: "Open this dashboard from HQ." });
};
