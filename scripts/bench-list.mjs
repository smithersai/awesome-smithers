import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { checkList } from "./list.mjs";

const markdown = readFileSync(new URL("../README.md", import.meta.url), "utf8");
// Count external link bullets independently so a skipped section fails the run.
const projects = markdown.match(/^- \[[^\]]+\]\(https?:\/\//gm)?.length ?? 0;
assert.ok(projects > 0);
assert.equal(checkList(markdown), projects);

const runs = 100;
function batch() {
  let checked = 0;
  const start = performance.now();
  for (let i = 0; i < runs; i++) checked += checkList(markdown);
  const elapsed = performance.now() - start;
  assert.equal(checked, projects * runs);
  return elapsed * 1000 / runs;
}

batch(); // Warm up the parser and URL handling.
const samples = Array.from({ length: 9 }, batch);
const sorted = samples.toSorted((a, b) => a - b);
console.log(JSON.stringify({
  benchmark: "check-list",
  node: process.version,
  platform: process.platform,
  arch: process.arch,
  readmeSha256: createHash("sha256").update(markdown).digest("hex"),
  projects,
  runsPerSample: runs,
  usPerReadme: samples,
  medianUs: sorted[Math.floor(sorted.length / 2)],
  minUs: sorted[0],
  maxUs: sorted.at(-1),
}));
