import assert from "node:assert/strict";
import { projectRange } from "./list.mjs";

// Keep bullet recognition independent of the parser so omissions fail the benchmark.
export function verifyProjectCount(markdown, parsed) {
  const { lines, start, end } = projectRange(markdown);
  const external = /^\s*(?:[-*+]|\d+[.)])\s+\[[^\]]+\]\(https?:\/\//;
  const projects = lines.slice(start + 1, end).filter(line => external.test(line)).length;
  assert.ok(projects > 0);
  assert.equal(parsed, projects, "Project count differs from external link bullets");
}
