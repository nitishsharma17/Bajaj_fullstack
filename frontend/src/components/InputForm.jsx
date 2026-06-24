import { useMemo } from "react";
import { parseEdgeInput } from "../utils/validation.js";

const SAMPLE_DATA = `A->B
A->C
B->D
C->D
E->F
X->Y
X->Y
A->A
invalid
Z->`;

export default function InputForm({ value, onChange, onSubmit, loading }) {
  const validation = useMemo(() => parseEdgeInput(value), [value]) ?? {
    entries: [],
    lineResults: [],
    errors: [],
    blockingErrors: [],
    validCount: 0,
    invalidCount: 0,
    canSubmit: false,
  };

  const loadSample = () => onChange(SAMPLE_DATA);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (validation.entries === null) {
      onSubmit(null, validation.errors[0]?.reason || validation.blockingErrors[0]?.reason || "Invalid input.");
      return;
    }

    if (!validation.canSubmit) {
      const msg =
        validation.blockingErrors[0]?.reason ||
        ((validation.entries?.length ?? 0) === 0 ? "Input cannot be empty." : "Cannot submit.");
      onSubmit(null, msg);
      return;
    }

    onSubmit(validation.entries);
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Edge Input</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            One edge per line (<code className="font-mono">A-&gt;B</code>) or JSON array · max 50 nodes
          </p>
        </div>
        <button
          type="button"
          onClick={loadSample}
          className="text-sm font-medium text-accent hover:text-accent-hover"
        >
          Load sample
        </button>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={10}
        placeholder={'A->B\nA->C\nB->D'}
        aria-invalid={validation.invalidCount > 0}
        className={`w-full resize-y rounded-lg border bg-white p-4 font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 dark:bg-surface-800 ${
          validation.invalidCount > 0
            ? "border-amber-400 focus:border-amber-500 focus:ring-amber-500/30"
            : "border-slate-300 focus:border-accent focus:ring-accent/30 dark:border-slate-600"
        }`}
      />

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <span className="text-emerald-600 dark:text-emerald-400">
          {validation.validCount} valid edge{validation.validCount !== 1 ? "s" : ""}
        </span>
        {validation.invalidCount > 0 && (
          <span className="text-amber-600 dark:text-amber-400">
            {validation.invalidCount} invalid (sent to API for reporting)
          </span>
        )}
      </div>

      {validation.errors.length > 0 && (
        <ul className="mt-3 max-h-36 space-y-1 overflow-y-auto rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
          {validation.errors.map((err) => (
            <li key={`${err.line}-${err.value}`}>
              <span className="font-mono font-semibold">Line {err.line}</span>
              {err.value && (
                <span className="mx-1 font-mono">"{err.value}"</span>
              )}
              — {err.reason}
            </li>
          ))}
        </ul>
      )}

      {validation.blockingErrors.length > 0 && (
        <ul className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/30 dark:text-red-200">
          {validation.blockingErrors.map((err) => (
            <li key={err.reason}>{err.reason}</li>
          ))}
        </ul>
      )}

      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-surface-800 dark:text-slate-400">
        <p className="font-semibold text-slate-700 dark:text-slate-300">Validation rules</p>
        <ul className="mt-1 list-inside list-disc space-y-0.5">
          <li>Single uppercase letters A–Z only</li>
          <li>Format: <code className="font-mono">X-&gt;Y</code> with arrow separator</li>
          <li>No self-loops, whitespace, or multi-character nodes</li>
          <li>Invalid & duplicate entries are classified by the API in the response</li>
        </ul>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button type="submit" disabled={loading || !validation.canSubmit} className="btn-primary">
          {loading ? (
            <>
              <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Processing…
            </>
          ) : (
            "Submit"
          )}
        </button>
        {!validation.canSubmit && value.trim() && (
          <span className="text-sm text-red-600 dark:text-red-400">
            {validation.blockingErrors[0]?.reason || "Add at least one edge to submit"}
          </span>
        )}
      </div>
    </form>
  );
}
