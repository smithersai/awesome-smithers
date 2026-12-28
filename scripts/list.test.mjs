import assert from "node:assert/strict";
import test from "node:test";
import { verifyProjectCount } from "./bench-count.mjs";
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

test("rejects numbered projects after a valid project", () => {
  for (const marker of ["1.", "  12)"]) {
    const markdown = list([
      "- [Project](https://example.org) - An app.",
      "## Embedded Workflows",
      "2.0 examples follow.",
      `${marker} [Alias](https://example.org) - Duplicate.`,
    ]);
    assert.throws(() => checkList(markdown), /README.md:6 expected - \[Name\]/);
    assert.throws(() => verifyProjectCount(markdown, 1), /Project count differs/);
  }
});

test("benchmark checks only projects and detects a skipped entry", () => {
  const markdown = [
    "- [Introduction](https://example.org/intro)",
    list([
      "- [First](https://example.org) - An app.",
      "## Embedded Workflows",
      "- [Second](https://example.org/second) - Another app.",
    ]),
    "- [Source](https://example.org/source)",
  ].join("\n");
  verifyProjectCount(markdown, checkList(markdown));
  assert.throws(() => verifyProjectCount(markdown, 1), /Project count differs/);
});

test("case and trailing slashes cannot hide duplicate GitHub repositories", () => {
  assert.throws(() => checkList(list([
    "- [Demo](https://github.com/SmithersAI/Demo) - First.",
    "- [Same](https://github.com/smithersai/demo/) - Second.",
  ])), /duplicate.*first on line 3/);
  assert.equal(checkList(list([
    "- [A](https://example.org/A) - Upper.",
    "- [B](https://example.org/a) - Lower.",
  ])), 2);
});
