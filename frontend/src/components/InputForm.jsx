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
  const loadSample = () => onChange(SAMPLE_DATA);

  const parseInput = () => {
    const trimmed = value.trim();
    if (!trimmed) return [];

    if (trimmed.startsWith("[")) {
      const parsed = JSON.parse(trimmed);
      if (!Array.isArray(parsed)) throw new Error("JSON must be an array.");
      return parsed;
    }

    return trimmed
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      const data = parseInput();
      onSubmit(data);
    } catch (err) {
      onSubmit(null, err.message || "Failed to parse input.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Edge Input</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            One edge per line (e.g. <code className="font-mono">A-&gt;B</code>) or a JSON array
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
        className="w-full resize-y rounded-lg border border-slate-300 bg-white p-4 font-mono text-sm leading-relaxed focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 dark:border-slate-600 dark:bg-surface-800"
      />

      <div className="mt-4 flex items-center gap-3">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? (
            <>
              <svg
                className="mr-2 h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Processing…
            </>
          ) : (
            "Submit"
          )}
        </button>
      </div>
    </form>
  );
}
