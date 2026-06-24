import { isValidEdge, partitionEdges, processGraph } from "../services/graphProcessor.js";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function runTests() {
  const tests = [];
  const test = (name, fn) => tests.push({ name, fn });

  test("validates single-letter edges", () => {
    assert(isValidEdge("A->B") === true);
    assert(isValidEdge("A->A") === false);
    assert(isValidEdge("AB->C") === false);
    assert(isValidEdge("A-B") === false);
    assert(isValidEdge(" A->B") === false);
    assert(isValidEdge("") === false);
  });

  test("deduplicates edges preserving first occurrence", () => {
    const { uniqueEdges, duplicateEdges, invalidEntries } = partitionEdges([
      "A->B",
      "A->B",
      "C->D",
      "bad",
    ]);
    assert(uniqueEdges.length === 2);
    assert(duplicateEdges.length === 1);
    assert(duplicateEdges[0] === "A->B");
    assert(invalidEntries.length === 1);
  });

  test("builds simple tree with depth", () => {
    const { uniqueEdges } = partitionEdges(["A->B", "B->C"]);
    const { hierarchies, summary } = processGraph(uniqueEdges);
    assert(hierarchies.length === 1);
    assert(hierarchies[0].has_cycle === false);
    assert(hierarchies[0].root === "A");
    assert(hierarchies[0].depth === 3);
    assert(summary.total_trees === 1);
    assert(summary.largest_tree_root === "A");
  });

  test("detects 3-node directed cycle", () => {
    const { uniqueEdges } = partitionEdges(["A->B", "B->C", "C->A"]);
    const { hierarchies, summary } = processGraph(uniqueEdges);
    assert(hierarchies.length === 1);
    assert(hierarchies[0].has_cycle === true);
    assert(hierarchies[0].root === "A");
    assert(Object.keys(hierarchies[0].tree).length === 0);
    assert(hierarchies[0].depth === undefined);
    assert(summary.total_cycles === 1);
    assert(summary.total_trees === 0);
  });

  test("detects 2-node directed cycle", () => {
    const { uniqueEdges } = partitionEdges(["A->B", "B->A"]);
    const { hierarchies } = processGraph(uniqueEdges);
    assert(hierarchies[0].has_cycle === true);
    assert(hierarchies[0].root === "A");
  });

  test("diamond is not a cycle", () => {
    const { uniqueEdges } = partitionEdges(["A->B", "A->C", "B->D", "C->D"]);
    const { hierarchies, summary } = processGraph(uniqueEdges);
    assert(hierarchies[0].has_cycle === false);
    assert(summary.total_cycles === 0);
    assert(hierarchies[0].tree.B.D !== undefined);
  });

  test("handles disconnected components", () => {
    const { uniqueEdges } = partitionEdges(["A->B", "C->D"]);
    const { hierarchies, summary } = processGraph(uniqueEdges);
    assert(hierarchies.length === 2);
    assert(summary.total_trees === 2);
  });

  test("first parent wins in diamond", () => {
    const { uniqueEdges } = partitionEdges(["A->B", "A->C", "B->D", "C->D"]);
    const { hierarchies } = processGraph(uniqueEdges);
    assert(hierarchies[0].root === "A");
    assert(hierarchies[0].tree.B.D !== undefined);
    assert(hierarchies[0].tree.C && Object.keys(hierarchies[0].tree.C).length === 0);
  });

  test("cycle with tree tail marks component cyclic", () => {
    const { uniqueEdges } = partitionEdges(["D->A", "A->B", "B->C", "C->A"]);
    const { hierarchies } = processGraph(uniqueEdges);
    assert(hierarchies[0].has_cycle === true);
    assert(hierarchies[0].root === "D");
  });

  let passed = 0;
  for (const { name, fn } of tests) {
    fn();
    passed += 1;
    console.log(`✓ ${name}`);
  }

  console.log(`\n${passed}/${tests.length} tests passed`);
}

runTests();
