import {
  parseRequestBody,
  processBfhlRequest,
  setCorsHeaders,
} from "../lib/bfhlHandler.js";

export default function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  try {
    const payload = parseRequestBody(req.body);
    const result = processBfhlRequest(payload.data);

    return res.status(result.status).json(result.body);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return res.status(400).json({ error: "Invalid JSON in request body." });
    }

    console.error("BFHL processing error:", error);
    return res.status(500).json({
      error: "Internal server error while processing hierarchy data.",
    });
  }
}
