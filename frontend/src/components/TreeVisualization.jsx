import { useState } from "react";

function TreeNode({ name, children, isRoot = false, defaultOpen = true }) {
  const childEntries = Object.entries(children || {});
  const hasChildren = childEntries.length > 0;
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="tree-node">
      <div className="flex items-center gap-2">
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white text-xs font-bold text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-surface-800 dark:text-slate-300"
            aria-label={open ? "Collapse branch" : "Expand branch"}
          >
            {open ? "−" : "+"}
          </button>
        ) : (
          <span className="inline-block h-6 w-6 shrink-0" />
        )}

        <div
          className={`node-pill ${isRoot ? "node-pill-root" : hasChildren ? "node-pill-branch" : "node-pill-leaf"}`}
        >
          <span className="font-mono text-sm font-bold">{name}</span>
          {isRoot && (
            <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider opacity-80">
              root
            </span>
          )}
          {!hasChildren && !isRoot && (
            <span className="ml-2 text-[10px] font-medium uppercase tracking-wider opacity-60">
              leaf
            </span>
          )}
        </div>
      </div>

      {hasChildren && open && (
        <div className="tree-children">
          {childEntries.map(([childName, subtree]) => (
            <TreeNode key={childName} name={childName} children={subtree} />
          ))}
        </div>
      )}
    </div>
  );
}

function CycleVisualization({ root }) {
  return (
    <div className="cycle-viz">
      <div className="flex items-center justify-center gap-4 py-6">
        <div className="cycle-ring">
          <span className="font-mono text-2xl font-bold text-amber-900 dark:text-amber-100">{root}</span>
        </div>
        <svg width="48" height="24" viewBox="0 0 48 24" className="text-amber-500">
          <path
            d="M4 12 H36 M30 6 L38 12 L30 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="cycle-ring cycle-ring-dim">
          <span className="font-mono text-lg font-semibold text-amber-700 dark:text-amber-300">…</span>
        </div>
      </div>
      <p className="text-center text-sm text-amber-700 dark:text-amber-300">
        Directed cycle detected · root = <span className="font-mono font-bold">{root}</span> (lex smallest)
      </p>
    </div>
  );
}

export default function TreeVisualization({ root, tree, hasCycle, depth }) {
  const [expandAll, setExpandAll] = useState(true);

  if (hasCycle) {
    return <CycleVisualization root={root} />;
  }

  if (!root) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">No tree data.</p>;
  }

  const childEntries = Object.entries(tree || {});

  return (
    <div className="tree-viz">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">
            {childEntries.length} direct child{childEntries.length !== 1 ? "ren" : ""}
          </span>
          {depth != null && (
            <span className="badge bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200">
              depth {depth}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setExpandAll((v) => !v)}
          className="text-xs font-medium text-accent hover:text-accent-hover"
        >
          {expandAll ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <div className="tree-canvas" key={expandAll ? "open" : "closed"}>
        <TreeNode name={root} children={tree} isRoot defaultOpen={expandAll} />
      </div>
    </div>
  );
}
