import { partitionEdges, processGraph } from "../backend/src/services/graphProcessor.js";

export function buildUserId() {
  const fullName = (process.env.FULL_NAME || "student").toLowerCase().replace(/\s+/g, "");
  const dob = process.env.DATE_OF_BIRTH || "01012000";
  return `${fullName}_${dob}`;
}

export function processBfhlRequest(data) {
  if (data === undefined || data === null) {
    return { status: 400, body: { error: 'Request body must include a "data" array.' } };
  }

  if (!Array.isArray(data)) {
    return { status: 400, body: { error: '"data" must be an array of edge strings.' } };
  }

  const { uniqueEdges, invalidEntries, duplicateEdges } = partitionEdges(data);
  const { hierarchies, summary } = processGraph(uniqueEdges);

  return {
    status: 200,
    body: {
      user_id: buildUserId(),
      email_id: process.env.EMAIL_ID || "student@chitkara.edu.in",
      college_roll_number: process.env.COLLEGE_ROLL_NUMBER || "0000000000",
      hierarchies,
      invalid_entries: invalidEntries,
      duplicate_edges: duplicateEdges,
      summary,
    },
  };
}

export function parseRequestBody(body) {
  if (body && typeof body === "object" && !Buffer.isBuffer(body)) {
    return body;
  }

  if (typeof body === "string" && body.trim()) {
    return JSON.parse(body);
  }

  return {};
}

export function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS, GET");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}
