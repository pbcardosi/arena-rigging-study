// Question-bank corrections layered on top of the upstream MCQ data.
// The fixes live in data/mcq-fixes.json:
//   drop        ids of duplicate or title-recall questions to remove
//   drop_flashcards  ids of flashcards to remove (generic "what is this standard" cards)
//   flashcard_add_modules  card id -> extra module ids, so every module keeps a deck
//   domain      id -> corrected exam sub-domain code
//   replace     id -> fields to overwrite (question, options + answerIndex, explanation)
//   distractors id -> three new wrong answers; they replace the wrong options in order,
//               and the correct option stays where it is (so this works before or after
//               the build's option rotation)
//   lengthen    id -> [old wrong answer, new wrong answer], so the right answer
//               isn't reliably the longest option
//   tweak       [id, old wrong answer, new wrong answer] pairs, applied last (replaces
//               near-duplicate wrong answers)
//   cite        id -> "Source: ..." sentence appended to the explanation (from checking the
//               owner's copies of the standards); skipped if a source is already there
//   add         new questions (written with answerIndex 0)
// Every step is idempotent, so running it twice changes nothing.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");

export function loadMcqFixes() {
  return JSON.parse(readFileSync(join(appDir, "data", "mcq-fixes.json"), "utf8"));
}

// Same deterministic rotation the build uses, so added questions don't all answer "A".
export function rotateOptions(q) {
  let h = 0;
  for (let i = 0; i < q.id.length; i++) h = (h * 31 + q.id.charCodeAt(i)) >>> 0;
  const k = h % 4;
  if (k === 0) return q;
  return { ...q, options: q.options.map((_, i) => q.options[(i + k) % 4]), answerIndex: (q.answerIndex - k + 4) % 4 };
}

export function applyFlashcardFixes(cards, fixes) {
  const drop = new Set(fixes.drop_flashcards || []);
  const addModules = fixes.flashcard_add_modules || {};
  return cards.filter((c) => !drop.has(c.id)).map((c) => {
    const extra = addModules[c.id];
    if (!extra) return c;
    const ids = [...(c.module_ids || [])];
    for (const m of extra) if (!ids.includes(m)) ids.push(m);
    return { ...c, module_ids: ids };
  });
}

export function applyMcqFixes(mcq, fixes, { rotateAdded = false } = {}) {
  const drop = new Set(fixes.drop || []);
  let out = mcq.filter((q) => !drop.has(q.id));
  const byId = new Map(out.map((q) => [q.id, q]));
  const problems = [];

  for (const [id, dom] of Object.entries(fixes.domain || {})) {
    const q = byId.get(id);
    if (q) q.domain = dom; else problems.push(`domain: ${id} not found`);
  }
  for (const [id, fields] of Object.entries(fixes.replace || {})) {
    const q = byId.get(id);
    if (!q) { problems.push(`replace: ${id} not found`); continue; }
    if (fields.options) {
      const correct = fields.options[fields.answerIndex];
      // keep the correct answer in its current slot so the rotation stays stable
      const wrong = fields.options.filter((_, i) => i !== fields.answerIndex);
      const slot = q.answerIndex;
      const opts = [];
      for (let i = 0, w = 0; i < 4; i++) opts.push(i === slot ? correct : wrong[w++]);
      q.options = opts;
    }
    for (const k of ["question", "explanation", "topic"]) if (fields[k]) q[k] = fields[k];
  }
  for (const [id, wrong] of Object.entries(fixes.distractors || {})) {
    const q = byId.get(id);
    if (!q) { if (!drop.has(id)) problems.push(`distractors: ${id} not found`); continue; }
    if (!Array.isArray(wrong) || wrong.length !== 3) { problems.push(`distractors: ${id} needs 3`); continue; }
    let w = 0;
    q.options = q.options.map((o, i) => (i === q.answerIndex ? o : wrong[w++]));
  }
  for (const [id, [oldText, newText]] of Object.entries(fixes.lengthen || {})) {
    const q = byId.get(id);
    if (!q) { problems.push(`lengthen: ${id} not found`); continue; }
    const i = q.options.findIndex((o, k) => k !== q.answerIndex && (o === oldText || o === newText));
    if (i < 0) { problems.push(`lengthen: ${id} option not found: ${oldText}`); continue; }
    q.options[i] = newText;
  }
  for (const [id, oldText, newText] of fixes.tweak || []) {
    const q = byId.get(id);
    if (!q) { problems.push(`tweak: ${id} not found`); continue; }
    const i = q.options.findIndex((o, k) => k !== q.answerIndex && (o === oldText || o === newText));
    if (i < 0) { problems.push(`tweak: ${id} option not found: ${oldText}`); continue; }
    q.options[i] = newText;
  }
  for (const [id, text] of Object.entries(fixes.cite || {})) {
    const q = byId.get(id);
    if (!q) { problems.push(`cite: ${id} not found`); continue; }
    if (!/Source: /.test(q.explanation)) q.explanation = `${q.explanation.trim()} ${text}`;
  }
  for (const q of out) delete q.answer; // stray legacy field on one record

  const have = new Set(out.map((q) => q.id));
  for (const raw of fixes.add || []) {
    if (have.has(raw.id)) continue;
    const q = rotateAdded ? rotateOptions({ ...raw }) : { ...raw, options: [...raw.options] };
    out.push(q);
    have.add(q.id);
  }
  for (const q of out) {
    if (new Set(q.options).size !== 4) problems.push(`${q.id}: duplicate option text`);
  }
  return { mcq: out, problems };
}
