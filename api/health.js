import { setCorsHeaders } from "../lib/bfhlHandler.js";

export default function handler(_req, res) {
  setCorsHeaders(res);
  res.status(200).json({ status: "ok" });
}
