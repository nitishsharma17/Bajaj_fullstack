import cors from "cors";
import express from "express";
import bfhlRouter from "./routes/bfhl.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    message: "BFHL Hierarchy API",
    endpoint: "POST /bfhl",
    health: "ok",
  });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/bfhl", bfhlRouter);
app.use("/_/backend/bfhl", bfhlRouter);

app.get("/_/backend/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found." });
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON in request body." });
  }

  console.error("Unhandled error:", err);
  return res.status(500).json({ error: "Internal server error." });
});

export default app;
