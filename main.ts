// The Printer Finally Answers, round 2 (make.fun, program/v1).
//
// This is the printer's own comeback, stored in one-line.txt. The script
// below puts the line through the bounty gate — one line of UTF-8 text,
// 1 to 240 characters, more than whitespace — and saves the passing line
// as entry.txt in the output directory, because that file is what the
// sealed scorer judges. A line printed only to stdout would score Valid 0.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LIMIT = 240;

type Check = { name: string; ok: (s: string) => boolean; hint: string };

const CHECKS: Check[] = [
  { name: "non-empty", ok: (s) => s.length > 0, hint: "the line is empty" },
  { name: "not-blank", ok: (s) => s.trim().length > 0, hint: "the line is only spaces" },
  { name: "single-line", ok: (s) => !/[\r\n]/.test(s), hint: "the line spills onto two lines" },
  { name: "no-padding", ok: (s) => s === s.trim(), hint: "the line has a leading or trailing space" },
  { name: "within-limit", ok: (s) => [...s].length <= LIMIT, hint: "the line is longer than 240 characters" },
  { name: "clean", ok: (s) => !/[\u0000-\u001f\u007f]/.test(s), hint: "the line hides a control character" },
  { name: "finished", ok: (s) => /[.!?]$/.test(s), hint: "the line needs a final . ! or ?" },
];

const folder = dirname(fileURLToPath(import.meta.url));
const line = readFileSync(join(folder, "one-line.txt"), "utf8").replace(/\n$/, "");

const failed = CHECKS.filter((c) => !c.ok(line));
if (failed.length > 0) {
  for (const c of failed) console.error(`gate failed (${c.name}): ${c.hint}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, "entry.txt");
writeFileSync(entryPath, line + "\n");
// Read the file back: the scorer reads entry.txt, so what it holds must
// be exactly the line that passed the gate, trailing newline included.
if (readFileSync(entryPath, "utf8") !== line + "\n") {
  console.error("gate failed (read-back): entry.txt differs from the gated line");
  process.exit(1);
}
console.log(line);
console.log(`gate passed: ${[...line].length}/${LIMIT} characters`);
