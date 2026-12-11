// Apply data/mcq-fixes.json to the already-built data.js and data/standards.json.
// Use this when the upstream ../etcp-arena-app-data folder isn't available.
// (build-data.mjs applies the same fixes automatically on a full rebuild.)
// Run: node scripts/apply-mcq-fixes.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { applyFlashcardFixes, applyMcqFixes, loadMcqFixes } from "./mcq-fixes.mjs";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataJs = join(appDir, "data.js");
const src = readFileSync(dataJs, "utf8");
const marker = "window.APP_DATA = ";
const start = src.indexOf(marker);
if (start < 0) throw new Error("data.js: APP_DATA assignment not found");
const header = src.slice(0, start);
const json = src.slice(start + marker.length).trim().replace(/;$/, "");
const payload = JSON.parse(json);

const cardsBefore = payload.flashcards.length;
payload.flashcards = applyFlashcardFixes(payload.flashcards, loadMcqFixes());
const before = payload.mcq.length;
const { mcq, problems } = applyMcqFixes(payload.mcq, loadMcqFixes(), { rotateAdded: true });
if (problems.length) {
  console.error("FAIL:\n  " + problems.join("\n  "));
  process.exit(1);
}
payload.mcq = mcq;

writeFileSync(dataJs, `${header}${marker}${JSON.stringify(payload)};\n`);
writeFileSync(join(appDir, "data", "standards.json"), JSON.stringify(payload, null, 2) + "\n");
console.log(`fixes: ${before} -> ${mcq.length} questions, ${cardsBefore} -> ${payload.flashcards.length} flashcards; wrote data.js and data/standards.json`);
