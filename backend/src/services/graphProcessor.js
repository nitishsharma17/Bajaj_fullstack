const EDGE_PATTERN = /^[A-Z]->[A-Z]$/;

export function isValidEdge(entry) {
  if (typeof entry !== "string") return false;
  if (entry.length === 0 || entry !== entry.trim()) return false;
  if (!EDGE_PATTERN.test(entry)) return false;
  const [from, to] = entry.split("->");
  return from !== to;
}

export function partitionEdges(data) {
  const invalidEntries = [];
  const duplicateEdges = [];
  const uniqueEdges = [];
  const seen = new Set();

  if (!Array.isArray(data)) {
    return { uniqueEdges, invalidEntries, duplicateEdges };
  }

  for (const entry of data) {
    if (!isValidEdge(entry)) {
      invalidEntries.push(String(entry));
      continue;
    }

    if (seen.has(entry)) {
      duplicateEdges.push(entry);
      continue;
    }

    seen.add(entry);
    uniqueEdges.push(entry);
  }

  return { uniqueEdges, invalidEntries, duplicateEdges };
}

function findComponents(edges) {
  const adj = new Map();

  const addNode = (node) => {
    if (!adj.has(node)) adj.set(node, new Set());
  };

  for (const edge of edges) {
    const [from, to] = edge.split("->");
    addNode(from);
    addNode(to);
    adj.get(from).add(to);
    adj.get(to).add(from);
  }

  const visited = new Set();
  const components = [];

  for (const node of adj.keys()) {
    if (visited.has(node)) continue;

    const component = new Set();
    const stack = [node];

    while (stack.length > 0) {
      const current = stack.pop();
      if (visited.has(current)) continue;
      visited.add(current);
      component.add(current);

      for (const neighbor of adj.get(current)) {
        if (!visited.has(neighbor)) stack.push(neighbor);
      }
    }

    components.push(component);
  }

  return components;
}

/**
 * Directed cycle detection via Kahn's topological sort.
 * A component is cyclic iff not all nodes can be topologically ordered.
 */
function hasDirectedCycle(nodes, edges) {
  if (nodes.size === 0) return false;

  const adj = new Map();
  const inDegree = new Map();

  for (const node of nodes) {
    adj.set(node, []);
    inDegree.set(node, 0);
  }

  for (const edge of edges) {
    const [from, to] = edge.split("->");
    if (nodes.has(from) && nodes.has(to)) {
      adj.get(from).push(to);
      inDegree.set(to, inDegree.get(to) + 1);
    }
  }

  const queue = [...nodes].filter((n) => inDegree.get(n) === 0);
  let processed = 0;

  while (queue.length > 0) {
    const node = queue.shift();
    processed += 1;

    for (const next of adj.get(node)) {
      inDegree.set(next, inDegree.get(next) - 1);
      if (inDegree.get(next) === 0) queue.push(next);
    }
  }

  return processed !== nodes.size;
}

function buildParentMap(edges) {
  const parent = new Map();

  for (const edge of edges) {
    const [from, to] = edge.split("->");
    if (!parent.has(to)) {
      parent.set(to, from);
    }
  }

  return parent;
}

function findRoot(nodes, parent) {
  const children = new Set(parent.keys());
  const roots = [...nodes].filter((node) => !children.has(node));

  if (roots.length > 0) {
    return roots.sort()[0];
  }

  return [...nodes].sort()[0];
}

function findAllRoots(nodes, parent) {
  const children = new Set(parent.keys());
  return [...nodes].filter((node) => !children.has(node)).sort();
}

function buildChildrenMap(nodes, parent) {
  const children = new Map();
  for (const node of nodes) children.set(node, []);

  for (const [child, par] of parent) {
    if (children.has(par)) {
      children.get(par).push(child);
    }
  }

  for (const list of children.values()) {
    list.sort();
  }

  return children;
}

function buildNestedTree(root, children) {
  const build = (node) => {
    const subtree = {};
    for (const child of children.get(node) || []) {
      subtree[child] = build(child);
    }
    return subtree;
  };

  const tree = {};
  for (const child of children.get(root) || []) {
    tree[child] = build(child);
  }

  return tree;
}

function calculateDepth(root, children) {
  const dfs = (node) => {
    const kids = children.get(node) || [];
    if (kids.length === 0) return 1;
    return 1 + Math.max(...kids.map(dfs));
  };

  return dfs(root);
}

function calculateForestDepth(roots, children) {
  if (roots.length === 0) return 0;
  return Math.max(...roots.map((r) => calculateDepth(r, children)));
}

export function processGraph(uniqueEdges) {
  if (uniqueEdges.length === 0) {
    return {
      hierarchies: [],
      summary: {
        total_trees: 0,
        total_cycles: 0,
        largest_tree_root: null,
      },
    };
  }

  const components = findComponents(uniqueEdges);
  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;
  let largestTreeRoot = null;
  let maxDepth = -1;

  for (const componentNodes of components) {
    const componentEdges = uniqueEdges.filter((edge) => {
      const [from, to] = edge.split("->");
      return componentNodes.has(from) && componentNodes.has(to);
    });

    const parent = buildParentMap(componentEdges);
    const cyclic = hasDirectedCycle(componentNodes, componentEdges);
    const root = findRoot(componentNodes, parent);

    if (cyclic) {
      totalCycles += 1;
      hierarchies.push({
        root,
        has_cycle: true,
        tree: {},
      });
      continue;
    }

    const children = buildChildrenMap(componentNodes, parent);
    const roots = findAllRoots(componentNodes, parent);
    const treeRoot = roots[0];
    const depth = calculateForestDepth(roots, children);
    const tree = buildNestedTree(treeRoot, children);

    totalTrees += 1;
    hierarchies.push({
      root: treeRoot,
      has_cycle: false,
      depth,
      tree,
    });

    if (
      depth > maxDepth ||
      (depth === maxDepth && (largestTreeRoot === null || treeRoot < largestTreeRoot))
    ) {
      maxDepth = depth;
      largestTreeRoot = treeRoot;
    }
  }

  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  return {
    hierarchies,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot,
    },
  };
}
