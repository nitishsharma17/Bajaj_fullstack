import TreeVisualization from "./TreeVisualization.jsx";

export default function HierarchyCard({ hierarchy, index }) {
  const { root, has_cycle, depth, tree } = hierarchy;

  return (
    <article className="card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">
            Hierarchy {index + 1}
            <span className="ml-2 font-mono text-accent">({root})</span>
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {has_cycle ? "Cyclic component" : "Acyclic tree"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {has_cycle ? (
            <span className="badge bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
              Cycle
            </span>
          ) : (
            <>
              <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">
                Tree
              </span>
              <span className="badge bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200">
                Depth: {depth}
              </span>
            </>
          )}
        </div>
      </div>
      <TreeVisualization root={root} tree={tree} hasCycle={has_cycle} depth={depth} />
    </article>
  );
}
