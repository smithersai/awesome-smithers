import assert from "node:assert/strict";
import test from "node:test";
import { checkList } from "./list.mjs";

const list = (entries) => [
  "- [Official](#official)",
  "## Official",
  ...entries,
  "## Research Notes",
  "- Research source.",
].join("\r\n");

test("counts only primary links, including projects with a website or inline references", () => {
  assert.equal(checkList(list([
    "- [Project](https://example.org) ([Docs](https://example.org/docs)) - An app.",
    "## Embedded Workflows",
    "An introduction.",
    "- [Docs](https://example.org/docs) - Workflows for [Project](https://example.org).",
  ])), 2);
});

test("reports both lines of duplicate primary URLs across sections", () => {
  assert.throws(() => checkList(list([
    "- [Project](https://example.org) - An app.",
    "## Embedded Workflows",
    "- [Alias](https://EXAMPLE.org/) - Same app.",
  ])), /README.md:5 duplicate .*first on line 3/);
});

test("rejects malformed entries", () => {
  for (const line of [
    "- [ ](https://example.org) - An app.",
    "- [App](https://invalid:port) - An app.",
    "- [App](./app) - An app.",
    "- [App](https://example.org) ([Docs](https://invalid:port)) - An app.",
    "- [App](https://example.org) - ",
    "* [App](https://example.org) - An app.",
  ]) {
    assert.throws(() => checkList(list([line])), /README.md:3 expected/);
  }
});

test("cannot silently skip the entire list", () => {
  assert.throws(() => checkList(list([])), /No projects/);
  assert.throws(() => checkList("## Official"), /headings/);
});
