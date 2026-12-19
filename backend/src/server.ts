import "dotenv/config";
import express from "express";
import cors from "cors";
import { gate } from "./gate.js";
import { storesRouter } from "./routes/stores.js";
import { aiRouter } from "./routes/ai.js";
import { importRouter } from "./routes/import.js";
import { reportsRouter } from "./routes/reports.js";

const app = express();
app.use(gate);
app.use(cors());
app.use(express.json());

app.use("/api/stores", storesRouter);
app.use("/api", aiRouter); // exposes /api/reviews/:id/reply-draft
app.use("/api/import", importRouter);
app.use("/api/reports", reportsRouter);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

const port = Number(process.env.PORT) || 4000;
// 127.0.0.1 only: without a host Express listens on every network interface.
app.listen(port, "127.0.0.1", () => {
  console.log(`backend listening on http://127.0.0.1:${port}`);
});
