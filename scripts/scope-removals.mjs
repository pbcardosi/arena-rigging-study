// Takes material outside the ETCP Arena outline out of the app payload.
// The lists live in data/scope-removals.json. Questions are dropped through
// data/mcq-fixes.json ("drop"). Safe to run twice.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");

export function loadScopeRemovals() {
  return JSON.parse(readFileSync(join(appDir, "data", "scope-removals.json"), "utf8"));
}

function swapText(node, oldText, newText) {
  for (const k of Object.keys(node)) {
    if (typeof node[k] === "string") node[k] = node[k].split(oldText).join(newText);
    else if (node[k] && typeof node[k] === "object") swapText(node[k], oldText, newText);
  }
}

export function applyScopeRemovals(payload, cfg) {
  const without = (list, ids) => list.filter((x) => !ids.includes(x.id));
  payload.flashcards = without(payload.flashcards, cfg.flashcards);
  payload.detailed_flashcards = without(payload.detailed_flashcards, cfg.flashcards);
  payload.lessons.lessons = without(payload.lessons.lessons, cfg.lessons);
  payload.standards = without(payload.standards, cfg.standards);
  payload.conflicts_and_gaps = without(payload.conflicts_and_gaps, cfg.conflicts);
  payload.modules = without(payload.modules, cfg.modules);
  for (const item of [...payload.standards, ...payload.flashcards, ...payload.detailed_flashcards]) {
    item.module_ids = (item.module_ids || []).filter((m) => !cfg.modules.includes(m));
    const extra = cfg.standard_modules[item.id];
    if (extra && !item.module_ids.length) item.module_ids = [...extra];
  }
  for (const m of payload.modules) {
    const now = payload.standards.filter((s) => s.module_ids.includes(m.id)).map((s) => s.id);
    m.standard_ids = [...m.standard_ids.filter((id) => now.includes(id)), ...now.filter((id) => !m.standard_ids.includes(id))];
    m.standard_count = m.standard_ids.length;
  }
  payload.metadata.standard_count = payload.standards.length;
  payload.metadata.needs_reverification_count = payload.standards.filter((s) => s.needs_reverification).length;
  const all = [payload.metadata, ...payload.lessons.lessons, ...payload.flashcards, ...payload.detailed_flashcards, ...payload.mcq, ...payload.standards];
  for (const [id, oldText, newText] of cfg.text) {
    all.filter((x) => (x.id || "metadata") === id).forEach((x) => swapText(x, oldText, newText));
  }
  for (const l of payload.lessons.lessons) {
    l.key_points = l.key_points.filter((k) => k);
    l.sections = l.sections.filter((s) => !(cfg.sections || []).some(([id, h]) => id === l.id && h === s.heading));
  }
  (cfg.split_lessons || []).forEach((rule) => splitLesson(payload.lessons.lessons, rule));
  return payload;
}

// Moves named sections and key points out of one long lesson into new ones right after it.
function splitLesson(lessons, rule) {
  const at = lessons.findIndex((l) => l.id === rule.from);
  if (at < 0 || lessons.some((l) => l.id === rule.parts[0].id)) return;
  const base = lessons[at];
  const parts = rule.parts.map((p) => {
    const sections = p.sections.map((h) => base.sections.find((s) => s.heading === h));
    const key_points = p.keys.map((k) => base.key_points.find((x) => x.startsWith(k)));
    if (sections.includes(undefined) || key_points.includes(undefined)) throw new Error("split_lessons: a section or key point of " + p.id + " was not found");
    return { ...base, id: p.id, title: p.title, minutes: p.minutes, intro: p.intro, sections, key_points };
  });
  const moved = new Set(parts.flatMap((p) => [...p.sections, ...p.key_points]));
  const rest = base.sections.filter((s) => !moved.has(s));
  const first = rule.order.map((h) => rest.find((s) => s.heading === h));
  base.sections = [...first, ...rest.filter((s) => !first.includes(s))];
  base.key_points = base.key_points.filter((k) => !moved.has(k));
  base.title = rule.title;
  base.minutes = rule.minutes;
  lessons.splice(at + 1, 0, ...parts);
}
