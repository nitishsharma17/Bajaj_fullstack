const EDGE_PATTERN = /^[A-Z]->[A-Z]$/;

export function isValidEdgeFormat(value) {
  if (typeof value !== "string") {
    return { valid: false, reason: "Must be a string" };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return { valid: false, reason: "Empty line" };
  }

  if (trimmed !== value) {
    return { valid: false, reason: "No leading/trailing whitespace allowed" };
  }

  if (!EDGE_PATTERN.test(trimmed)) {
    return { valid: false, reason: "Format must be X->Y (single uppercase A–Z letters)" };
  }

  const [from, to] = trimmed.split("->");
  if (from === to) {
    return { valid: false, reason: "Self-loops (X->X) are not allowed" };
  }

  return { valid: true, edge: trimmed };
}

export function parseEdgeInput(raw) {
  if (typeof raw !== "string") {
    raw = "";
  }

  const trimmed = raw.trim();

  if (!trimmed) {
    return {
      entries: [],
      lineResults: [],
      errors: [{ line: 0, value: "", reason: "Input cannot be empty" }],
      blockingErrors: [],
      validCount: 0,
      invalidCount: 0,
      canSubmit: false,
    };
  }

  let entries = [];
  let lineResults = [];

  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (!Array.isArray(parsed)) {
        return {
          entries: null,
          lineResults: [],
          errors: [{ line: 0, value: "", reason: "JSON must be an array" }],
          canSubmit: false,
        };
      }
      entries = parsed.map((item) => String(item));
      lineResults = entries.map((value, index) => ({
        line: index + 1,
        value,
        ...isValidEdgeFormat(String(value)),
      }));
    } catch {
      return {
        entries: null,
        lineResults: [],
        errors: [{ line: 0, value: "", reason: "Invalid JSON syntax" }],
        canSubmit: false,
      };
    }
  } else {
    const lines = trimmed.split(/\r?\n/);
    lineResults = lines
      .map((line, index) => {
        if (!line.trim()) return null;
        return { line: index + 1, value: line, ...isValidEdgeFormat(line) };
      })
      .filter(Boolean);
    entries = lineResults.map((r) => r.value);
  }

  const errors = lineResults
    .filter((r) => !r.valid)
    .map((r) => ({ line: r.line, value: r.value, reason: r.reason }));

  const uniqueNodes = new Set();
  for (const r of lineResults) {
    if (r.valid) {
      const [from, to] = r.edge.split("->");
      uniqueNodes.add(from);
      uniqueNodes.add(to);
    }
  }

  const blockingErrors = [];
  if (uniqueNodes.size > 50) {
    blockingErrors.push({
      line: 0,
      value: "",
      reason: `Too many nodes (${uniqueNodes.size}). Maximum allowed is 50.`,
    });
  }

  return {
    entries,
    lineResults,
    errors,
    blockingErrors,
    validCount: lineResults.filter((r) => r.valid).length,
    invalidCount: errors.length,
    canSubmit: blockingErrors.length === 0 && entries.length > 0,
  };
}
