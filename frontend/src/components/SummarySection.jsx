export default function SummarySection({ summary }) {
  if (!summary) return null;

  const items = [
    { label: "Total Trees", value: summary.total_trees, color: "emerald" },
    { label: "Total Cycles", value: summary.total_cycles, color: "amber" },
    {
      label: "Largest Tree Root",
      value: summary.largest_tree_root ?? "—",
      color: "indigo",
    },
  ];

  return (
    <section className="card">
      <h2 className="mb-4 text-xl font-semibold">Summary</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {items.map(({ label, value, color }) => (
          <div
            key={label}
            className={`rounded-lg border p-4 ${
              color === "emerald"
                ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
                : color === "amber"
                  ? "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
                  : "border-indigo-200 bg-indigo-50 dark:border-indigo-800 dark:bg-indigo-950/30"
            }`}
          >
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {label}
            </p>
            <p className="mt-1 font-mono text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
