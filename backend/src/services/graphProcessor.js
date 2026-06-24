const EDGE_PATTERN = /^[A-Z]->[A-Z]$/;

/**
 * Validate a single edge string.
 * Valid: single uppercase letter X->Y (A-Z only), no self-loops.
 */
export function isValidEdge(entry) {
  if (typeof entry !== "string") return false;
  if (entry.length === 0 || entry !== entry.trim()) return false;
  if (!EDGE_PATTERN.test(entry)) return false;
  const [from, to] = entry.split("->");
  return from !== to;
}

/**
 * Split input into valid unique edges, invalid entries, and duplicate edges.
 */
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

/**
 * Find weakly connected components in a directed edge list.
 */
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

  return { components, edgeList: edges };
}

/**
 * Detect cycle in a directed graph using DFS.
 */
function hasCycle(nodes, edges) {
  const adj = new Map();
  for (const node of nodes) adj.set(node, []);

  for (const edge of edges) {
    const [from, to] = edge.split("->");
    if (nodes.has(from) && nodes.has(to)) {
      adj.get(from).push(to);
    }
  }

  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;
  const color = new Map();
  for (const node of nodes) color.set(node, WHITE);

  const dfs = (node) => {
    color.set(node, GRAY);
    for (const neighbor of adj.get(node)) {
      const state = color.get(neighbor);
      if (state === GRAY) return true;
      if (state === WHITE && dfs(neighbor)) return true;
    }
    color.set(node, BLACK);
    return false;
  };

  for (const node of nodes) {
    if (color.get(node) === WHITE && dfs(node)) return true;
  }

  return false;
}

/**
 * Build parent map using first-encountered parent wins.
 */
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

/**
 * Determine root: node never appearing as child; fallback to lex smallest.
 */
function findRoot(nodes, parent) {
  const children = new Set(parent.keys());
  const roots = [...nodes].filter((node) => !children.has(node));

  if (roots.length > 0) {
    return roots.sort()[0];
  }

  return [...nodes].sort()[0];
}

/**
 * Build children adjacency from parent map.
 */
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

/**
 * Convert children map to nested tree object from root.
 */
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

/**
 * Longest root-to-leaf path measured in number of nodes.
 */
function calculateDepth(root, children) {
  const dfs = (node) => {
    const kids = children.get(node) || [];
    if (kids.length === 0) return 1;
    return 1 + Math.max(...kids.map(dfs));
  };

  return dfs(root);
}

/**
 * Process unique edges into hierarchy objects and summary.
 */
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

  const { components } = findComponents(uniqueEdges);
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

    const cyclic = hasCycle(componentNodes, componentEdges);
    const root = findRoot(componentNodes, buildParentMap(componentEdges));

    if (cyclic) {
      totalCycles += 1;
      hierarchies.push({
        root,
        has_cycle: true,
        tree: {},
      });
      continue;
    }

    const parent = buildParentMap(componentEdges);
    const treeRoot = findRoot(componentNodes, parent);
    const children = buildChildrenMap(componentNodes, parent);
    const depth = calculateDepth(treeRoot, children);
    const tree = buildNestedTree(treeRoot, children);

    totalTrees += 1;
    hierarchies.push({
      root: treeRoot,
      has_cycle: false,
      depth,
      tree,
    });

    if (depth > maxDepth || (depth === maxDepth && (largestTreeRoot === null || treeRoot < largestTreeRoot))) {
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
