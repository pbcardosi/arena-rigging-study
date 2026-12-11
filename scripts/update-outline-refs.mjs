// One-shot: map every standard deep-dive lesson to the ETCP handbook Examination
// Content Outline items it serves (Arena Rigger, handbook pages 14-16), and mark the
// three lessons that map to nothing in the published outline as enrichment.
// Anchored against the saved handbook extract. Idempotent.
// Run: node scripts/update-outline-refs.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));

const MAP = {
  "lesson-e11": { refs: ["3.A.1.b (ladders)", "3.A.1.d (fall protection)", "1.B.1.k (fall protection and rescue design)"] },
  "lesson-e12": { refs: ["3.B.1.a (trusses)", "3.B.1.b (support structures)", "2.B.1.a (assembly)", "2.B.1.b (inspection)"] },
  "lesson-e41": { refs: ["3.B.1.c (chain hoist)", "2.C.2 (control system and hoist operation)", "2.C.1.e (lifting/lowering zone)"] },
  "lesson-e42": { refs: ["2.B.1.c (attach to overhead structure)", "3.B.1.b (support structures)"] },
  "lesson-e43": { refs: ["3.B.1.c-d (chain hoist, other lifting devices)", "2.C (lifting/lowering operations)"] },
  "lesson-e61": { refs: ["2.A.2 (powered system requirements)", "2.C.2 (control system and hoist)", "3.B.1.c (chain hoist)"] },
  "lesson-e62": { refs: ["3.B.1.c (chain hoist)", "2.B.1.b (inspect assembled hardware)"] },
  "lesson-e63": { refs: ["3.B.1.c (chain hoist)", "2.C.1.f (bump check)"] },
  "lesson-e64": { refs: ["2.C.2 (confirm control system operation)", "2.A.2 (powered system requirements)"] },
  "lesson-e65": { refs: ["2.A.1.d (communication procedures)", "2.C.2 (control system and hoist)"] },
  "lesson-e64b": null,
  "lesson-e67": { refs: ["3.B.1.d (lever hoist, drum hoist, block and fall)", "2.C.1.f (bump check)"] },
  "lesson-e8": { refs: ["3.B.1.a (trusses)", "3.B.1.b (support structures)", "2.B.3.a (inanimate objects)"] },
  "lesson-e15": { refs: ["3.A.1.a (personnel lifts)", "1.A.4.c (safety issues)"] },
  "lesson-e21": { refs: ["1.A.3.j (environmental: wind, rain, snow, seismic)", "3.B.1.b (support structures)"] },
  "lesson-e39": { refs: ["1.B.1.k (fall protection and rescue design)", "3.A.1.d (fall protection)"] },
  "lesson-e47": { refs: ["1.B.1.l (inspections)", "2.B.1.b (inspect assembled hardware)"] },
  "lesson-e50": { beyond: true },
  "lesson-e56": { refs: ["2.B.1.c (attach hardware to overhead structure)", "2.B.1.a (assemble attachment hardware)"] },
  "lesson-e143": { beyond: true },
  "lesson-e22": { beyond: true },
};

let mapped = 0, marked = 0;
for (const l of lessons.lessons) {
  const m = MAP[l.id];
  if (!m) continue;
  if (m.refs && JSON.stringify(l.outline_refs || []) !== JSON.stringify(m.refs)) {
    l.outline_refs = m.refs; mapped++;
  }
  if (m.beyond && !l.beyond_outline) { l.beyond_outline = true; marked++; }
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
console.log("outline_refs mapped:", mapped, "| beyond-outline marked:", marked);

// Handbook verification stamp into standards metadata (flows app-wide via build-data).
const sPath2 = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath2, "utf8"));
std.metadata = std.metadata || {};
if (!std.metadata.handbook_verification) {
  std.metadata.handbook_verification = "Verified against the ETCP Candidate Handbook - Certified Rigger (Arena and Theatre), effective February 2016: exam 3 hours, 165 questions (150 scored + 15 pretest), pass point by the Angoff method. Arena outline weights (P 50 / I 60 / M&E 40 = 150 scored, 9 sub-domains) match this app's exam simulation exactly. Deep-dive lessons carry the outline items they serve; three lessons (E1.43 performer flying, E1.22 fire curtains, E1.50-1 display structures) are marked beyond the published outline as enrichment. Verified December 2026; handbook extract in research_notes.";
  writeFileSync(sPath2, JSON.stringify(std, null, 2) + "\n", "utf8");
  console.log("metadata: handbook_verification stamped");
}

// Handbook verification stamp in the re-verification checklist.
const cPath = join(dataFolder, "re-verification-checklist.md");
let cl = readFileSync(cPath, "utf8");
if (!cl.includes("Candidate Handbook")) {
  cl += "\n- Checked on: 2026-12-10  ETCP Candidate Handbook (Rigger, Arena and Theatre) extracted and verified: exam 165/150+15 pretest, 3 hours, Angoff pass-point; Arena outline weights 50/60/40 match the app's QUIZ weights exactly; deep-dive lessons mapped to outline items; enrichment lessons (E1.43 performer flying, E1.22 fire curtains, E1.50-1 display structures) marked beyond the published outline. Extract in research_notes/.\n";
  writeFileSync(cPath, cl, "utf8");
  console.log("checklist: handbook verification noted");
}
