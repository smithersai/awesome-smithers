import { readFileSync } from "node:fs";
import { checkList } from "./list.mjs";

const markdown = readFileSync(new URL("../README.md", import.meta.url), "utf8");
console.log(`Checked ${checkList(markdown)} projects`);
