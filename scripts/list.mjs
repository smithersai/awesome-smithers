// A project may also have a parenthesized website link before its description.
const entry = /^- \[([^\]]+)\]\((https?:\/\/[^\s)]+)\)(?: \(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)\))? - \S/;

export function projectRange(markdown) {
  const lines = markdown.split(/\r?\n/);
  const start = lines.indexOf("## Official");
  const end = lines.indexOf("## Research Notes", start + 1);
  if (start < 0 || end < 0) {
    throw new Error("Expected Official and Research Notes headings in README.md");
  }

  return { lines, start, end };
}

export function checkList(markdown) {
  const { lines, start, end } = projectRange(markdown);
  const seen = new Map();
  for (let i = start + 1; i < end; i++) {
    const line = lines[i];
    if (!/^\s*(?:[-*+]|\[|\d+[.)](?=\s|$))/.test(line)) continue;

    const match = entry.exec(line);
    const [, name, primary, siteName, siteURL] = match ?? [];
    if (!name?.trim() || !URL.canParse(primary) ||
        (siteURL && (!siteName.trim() || !URL.canParse(siteURL)))) {
      throw new Error(`README.md:${i + 1} expected - [Name](https://...) - Description`);
    }
    const parsed = new URL(primary);
    // GitHub repository links are case-insensitive. Keep paths on other hosts intact.
    if (parsed.hostname === "github.com" && /^\/[^/]+\/[^/]+\/?$/.test(parsed.pathname)) {
      parsed.pathname = parsed.pathname.replace(/\/$/, "").toLowerCase();
    }
    const url = parsed.href;
    if (seen.has(url)) {
      throw new Error(`README.md:${i + 1} duplicate ${url} (first on line ${seen.get(url)})`);
    }
    seen.set(url, i + 1);
  }
  if (!seen.size) throw new Error("No projects found in README.md");
  return seen.size;
}
