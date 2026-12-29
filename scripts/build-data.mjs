// Regenerate data.js from ../etcp-arena-app-data/standards.json
// Run: node scripts/build-data.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(appDir, "..", "etcp-arena-app-data", "standards.json");
const payload = JSON.parse(readFileSync(src, "utf8"));
// standards.json is the master library; flashcards live in a sibling file upstream.
// Merge them so the app payload is self-contained (window.APP_DATA.flashcards).
if (!payload.flashcards) {
  const cardsSrc = join(appDir, "..", "etcp-arena-app-data", "flashcards.json");
  payload.flashcards = JSON.parse(readFileSync(cardsSrc, "utf8"));
}
// JS syntax gate: a broken app.js must fail the build, not the candidate.
import { execFileSync } from "node:child_process";
try {
  execFileSync("node", ["--check", "app.js"], { cwd: appDir });
  console.log("ok js: app.js parses cleanly");
} catch (e) {
  console.error("FAIL: app.js syntax error — build aborted. " + (e.stderr ? e.stderr.toString().split("\n")[0] : e.message));
  process.exit(1);
}

if (!payload.icoper) {
  const icoperSrc = join(appDir, "..", "etcp-arena-app-data", "icoper.json");
  payload.icoper = JSON.parse(readFileSync(icoperSrc, "utf8"));
}
// Merge (dropped: worked-problem deck; the exam is all multiple choice, so numeric-entry
// practice was removed from the app. problems.json stays in app-data for the record.)
// Merge detailed Q&A flashcards from detailed_flashcards.json into the app payload.
// Detailed cards replace the basic recognition card for the same standard (no duplicates).
// Tags are mapped to module IDs so module filtering works for detailed cards too.
if (!payload.detailed_flashcards) {
  const detailedSrc = join(appDir, "..", "etcp-arena-app-data", "detailed_flashcards.json");
  const detailedCards = JSON.parse(readFileSync(detailedSrc, "utf8"));

  const tagToModule = new Map([
    ["p-a", "module-1-formulas-and-forces"],
    ["p-b", "module-2-principles-and-ratings"],
    ["p-c", "module-3-plots-structures-and-power"],
    ["i-a", "module-3-plots-structures-and-power"],
    ["i-b", "module-4-installation-sequence"],
    ["i-c", "module-4-installation-sequence"],
    ["m-a", "module-6-access-fall-protection-and-law"],
    ["m-b", "module-5-hardware-inspection"],
  ]);

  for (const card of detailedCards) {
    const moduleIds = [];
    for (const tag of card.tags) {
      const mid = tagToModule.get(tag);
      if (mid && !moduleIds.includes(mid)) moduleIds.push(mid);
    }
    card.module_ids = moduleIds;
    // etcp-official stays as a tag only, not a module
  }

  // Build set of standard_ids that have detailed cards, then remove basic cards for those standards
  const detailedStdIds = new Set(detailedCards.map((c) => c.standard_id));
  payload.flashcards = payload.flashcards.filter((c) => !detailedStdIds.has(c.standard_id));

  payload.detailed_flashcards = detailedCards;
  // Append detailed cards to the main flashcards array so they appear in sessions.
  payload.flashcards = [...payload.flashcards, ...detailedCards];
}
// Merge the multiple choice question deck from mcq.json into the app payload.
if (!payload.mcq) {
  const mcqSrc = join(appDir, "..", "etcp-arena-app-data", "mcq.json");
  payload.mcq = JSON.parse(readFileSync(mcqSrc, "utf8"));
}

// Merge the official ETCP Certified Rigger Formula Table for the printable view.
const formulasSrc = join(appDir, "..", "etcp-arena-app-data", "formulas.json");
try {
  payload.formulas = JSON.parse(readFileSync(formulasSrc, "utf8"));
} catch (err) {
  if (err.code !== "ENOENT") throw err;
}

// Merge lessons for the Lessons view (one per scored sub-domain).
const lessonsSrc = join(appDir, "..", "etcp-arena-app-data", "lessons.json");
try {
  payload.lessons = JSON.parse(readFileSync(lessonsSrc, "utf8"));
} catch (err) {
  if (err.code !== "ENOENT") throw err;
}

// Add the extra core-lesson sections kept in this repo (data/lesson-sections.json).
// Each group goes after a named section; sections already present are left alone.
if (payload.lessons) {
  const extra = JSON.parse(readFileSync(join(appDir, "data", "lesson-sections.json"), "utf8"));
  for (const l of payload.lessons.lessons) {
    const p = extra[l.id];
    if (!p || l.sections.some((s) => s.heading === p.sections[0].add[0].heading)) continue;
    for (const g of p.sections) {
      const at = l.sections.findIndex((s) => s.heading === g.after);
      if (at < 0) throw new Error(`lesson-sections: ${l.id} has no section "${g.after}"`);
      l.sections.splice(at + 1, 0, ...g.add);
    }
    l.key_points.push(...p.key_points);
    l.minutes += p.add_minutes;
  }
}

// Merge supplementary MCQ questions from mcq-extra.json (skipping duplicate ids).
const mcqExtraSrc = join(appDir, "..", "etcp-arena-app-data", "mcq-extra.json");
let extraLoaded = 0;
try {
  const extra = JSON.parse(readFileSync(mcqExtraSrc, "utf8"));
  const seen = new Set(payload.mcq.map((q) => q.id));
  for (const q of extra) {
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    payload.mcq.push(q);
    extraLoaded++;
  }
} catch (err) {
  if (err.code !== "ENOENT") throw err;
}

// Drop entries that fail the MCQ schema (4-option string array with a valid answerIndex).
const before = payload.mcq.length;
const valid = payload.mcq.filter(
  (q) =>
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.options.every((o) => typeof o === "string") &&
    Number.isInteger(q.answerIndex) &&
    q.answerIndex >= 0 &&
    q.answerIndex <= 3 &&
    typeof q.question === "string"
);
const dropped = before - valid.length;
if (dropped) {
  payload.mcq = valid;
  console.log(`mcq: dropped ${dropped} malformed entr${dropped === 1 ? "y" : "ies"}`);
}

// Layer the app-side question-bank corrections (duplicates, distractors, new math items).
import { applyFlashcardFixes, applyMcqFixes, loadMcqFixes } from "./mcq-fixes.mjs";
{
  payload.flashcards = applyFlashcardFixes(payload.flashcards, loadMcqFixes());
  // Core-lesson flashcards kept in this repo; ids already present are skipped.
  const extraCards = JSON.parse(readFileSync(join(appDir, "data", "flashcards-extra.json"), "utf8"));
  const haveCards = new Set(payload.flashcards.map((c) => c.id));
  payload.flashcards.push(...extraCards.filter((c) => !haveCards.has(c.id)));
  const { mcq, problems } = applyMcqFixes(payload.mcq, loadMcqFixes());
  if (problems.length) {
    console.error("FAIL: mcq fixes\n  " + problems.join("\n  "));
    process.exit(1);
  }
  payload.mcq = mcq;
}

// Take out material outside the Arena outline.
import { applyScopeRemovals, loadScopeRemovals } from "./scope-removals.mjs";
applyScopeRemovals(payload, loadScopeRemovals());

// Deterministically rotate each question's options so the correct answer is not
// always in the same slot (writer convention was answerIndex 0). Rotation amount
// comes from the question id, so builds are reproducible.
for (const q of payload.mcq) {
  let h = 0;
  for (let i = 0; i < q.id.length; i++) h = (h * 31 + q.id.charCodeAt(i)) >>> 0;
  const k = h % 4;
  if (k === 0) continue;
  q.options = q.options.map((_, i) => q.options[(i + k) % 4]);
  q.answerIndex = (q.answerIndex - k + 4) % 4;
}

console.log(`mcq: ${payload.mcq.length} questions (incl. ${extraLoaded} extra)`);

mkdirSync(join(appDir, "data"), { recursive: true });
writeFileSync(join(appDir, "data", "standards.json"), JSON.stringify(payload, null, 2) + "\n");
writeFileSync(
  join(appDir, "data.js"),
  `"use strict";\n/* Generated by scripts/build-data.mjs from ../etcp-arena-app-data/standards.json — do not hand-edit. */\nwindow.APP_DATA = ${JSON.stringify(payload)};\n`
);
console.log(`standards: ${payload.standards.length}, modules: ${payload.modules.length}, conflicts: ${payload.conflicts_and_gaps.length}, icoper sections: ${payload.icoper?.sections?.length ?? 0}`);
console.log("wrote data.js and data/standards.json");
