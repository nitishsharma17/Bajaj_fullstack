import { Router } from "express";
import { processBfhlRequest } from "../../../lib/bfhlHandler.js";

const router = Router();

router.post("/", (req, res) => {
  try {
    const result = processBfhlRequest(req.body?.data);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error("BFHL processing error:", error);
    return res.status(500).json({
      error: "Internal server error while processing hierarchy data.",
    });
  }
});

export default router;
