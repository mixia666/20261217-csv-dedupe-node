import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry text: a short Node program (main.mjs) that reads the CSV in
// /input, removes exact duplicate data rows keeping first occurrences in
// original order, and writes the result to /output.
const entry = `// CSV dedupe: header once, first occurrence of each data row kept.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const name = readdirSync("/input")[0];
const lines = readFileSync("/input/" + name, "utf8").split("\\n");
// Ignore a single trailing empty line: it is not a row. Any
// earlier empty line is a row like any other.
if (lines.at(-1) === "") lines.pop();

// One pass: the header is printed once, unchanged, and is never
// deduped against data rows. Each data row is compared as a whole
// line; a Set gives O(1) average lookup, so the pass is O(n) and
// first occurrences stay in their original order.
const seen = new Set();
const out = lines.length ? [lines[0]] : [];
for (let i = 1; i < lines.length; i++) {
  const row = lines[i];
  if (!seen.has(row)) {
    seen.add(row);
    out.push(row);
  }
}

// Every output line ends with a newline.
writeFileSync(
  "/output/" + name.replace(/\\.in$/, ".out"),
  out.length ? out.join("\\n") + "\\n" : "",
);
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), entry);
