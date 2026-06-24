import { useState } from "react";

function TreeNode({ name, children, depth = 0 }) {
  const childEntries = Object.entries(children || {});
  const hasChildren = childEntries.length > 0;
  const [open, setOpen] = useState(true);

  return (
    <li className="relative">
      <div
        className="flex items-center gap-2 py-1"
        style={{ paddingLeft: `${depth * 20}px` }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 text-xs text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={open ? "Collapse" : "Expand"}
          >
            {open ? "−" : "+"}
          </button>
        ) : (
          <span className="inline-block h-5 w-5 shrink-0" />
        )}
        <span className="inline-flex h-7 min-w-[2rem] items-center justify-center rounded-md bg-indigo-100 px-2 font-mono text-sm font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          {name}
        </span>
      </div>
      {hasChildren && open && (
        <ul className="border-l border-dashed border-slate-300 dark:border-slate-600">
          {childEntries.map(([childName, subtree]) => (
            <TreeNode
              key={childName}
              name={childName}
              children={subtree}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function TreeVisualization({ root, tree, hasCycle }) {
  if (hasCycle) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        Cycle detected — tree visualization unavailable for this component.
      </div>
    );
  }

  if (!root) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">No tree data.</p>
    );
  }

  const childEntries = Object.entries(tree || {});

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-surface-800">
      <ul className="list-none">
        <li>
          <div className="flex items-center gap-2 py-1">
            <span className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-md bg-emerald-100 px-2 font-mono text-sm font-bold text-emerald-700 ring-2 ring-emerald-400 dark:bg-emerald-950 dark:text-emerald-300">
              {root}
            </span>
            <span className="text-xs font-medium uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
              root
            </span>
          </div>
          {childEntries.length > 0 && (
            <ul className="border-l border-dashed border-slate-300 dark:border-slate-600">
              {childEntries.map(([name, children]) => (
                <TreeNode key={name} name={name} children={children} depth={1} />
              ))}
            </ul>
          )}
        </li>
      </ul>
    </div>
  );
}
