import { Router } from "express";
import { partitionEdges, processGraph } from "../services/graphProcessor.js";

const router = Router();

function buildUserId() {
  const fullName = (process.env.FULL_NAME || "student").toLowerCase().replace(/\s+/g, "");
  const dob = process.env.DATE_OF_BIRTH || "01012000";
  return `${fullName}_${dob}`;
}

router.post("/", (req, res) => {
  try {
    const { data } = req.body;

    if (!data) {
      return res.status(400).json({
        error: 'Request body must include a "data" array.',
      });
    }

    if (!Array.isArray(data)) {
      return res.status(400).json({
        error: '"data" must be an array of edge strings.',
      });
    }

    const { uniqueEdges, invalidEntries, duplicateEdges } = partitionEdges(data);
    const { hierarchies, summary } = processGraph(uniqueEdges);

    return res.status(200).json({
      user_id: buildUserId(),
      email_id: process.env.EMAIL_ID || "student@chitkara.edu.in",
      college_roll_number: process.env.COLLEGE_ROLL_NUMBER || "0000000000",
      hierarchies,
      invalid_entries: invalidEntries,
      duplicate_edges: duplicateEdges,
      summary,
    });
  } catch (error) {
    console.error("BFHL processing error:", error);
    return res.status(500).json({
      error: "Internal server error while processing hierarchy data.",
    });
  }
});

export default router;
