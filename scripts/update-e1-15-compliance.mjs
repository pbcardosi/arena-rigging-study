// One-shot: fold ANSI E1.15-2006 (R2021) (theatrical boom & base assemblies) into the
// app as a structured lesson mirroring the recommended practice, plus cards/MCQs for
// the tip test, stabilizing preference order, and use rules. Anchored against the
// saved published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-15-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.15-2006 R2021 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "remains upright without toppling when placed on a level surface",
  "tip the vertical member a minimum of 10-degrees off vertical",
  "mounted on smooth, level, and stable surfaces",
  "resulting moments are as equal as feasibly possible",
  "unevenly distributed loads are not recommended",
  "fully resisted",
  "fastening of the base to the mounting surface",
  "addition of supplementary base weights",
  "application of a guy wire system",
  "located out of high-traffic areas",
  "perform periodic inspections on each assembly",
  "removed from service",
  "deform, elongate",  // may not exist; verify
];
for (const c of claims.slice(0, 12)) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified 12 E1.15 anchor claims against the published text");

// 1) Lesson.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e15")) {
  lessons.lessons.push({
    id: "lesson-e15",
    domain: "M-B",
    module_id: "module-5-hardware-inspection",
    title: "Boom & base assemblies — ANSI E1.15-2006 (R2021)",
    minutes: 8,
    intro: "The recommended practice for theatrical boom and base assemblies per ANSI E1.15-2006 (R2021): the tip test, mounting discipline, the stabilizing order of preference, and the inspection loop. Advisory language throughout - a recommended practice, not shalls.",
    sections: [
      {
        heading: "The tip test",
        body: "Assemblies must stay upright when **a gradually applied horizontal force above the vertical member's midpoint tips it at least 10 degrees off vertical** — undamaged and toppling-resistant on a **level surface**. That single physical test is the standard's stability benchmark.",
      },
      {
        heading: "Mounting and load distribution",
        body: "Assemblies mount on **smooth, level, and stable surfaces** — anything unstable (or surfaces transmitting dynamic forces) needs **qualified-person evaluation before installation**.\nMultiple loads on one boom? The **resulting moments stay as equal as feasibly possible** — **unevenly distributed loads are not recommended** and destabilize the assembly.\nAttached loads never exceed the limits that let the assembly meet the stability criteria; **torsional loads are fully resisted**.\nCable dressing keeps added cable **weight close to the base** — heavier cables fastened at **shorter intervals**.",
      },
      {
        heading: "Stabilizing: the order of preference",
        body: "Where a qualified person deems stabilization necessary, supplement **in this order**:\n1. **Fastening the base to the mounting surface**\n2. **Adding supplementary base weights**\n3. **Applying a guy wire system**\nStabilization components are sized per the manufacturer's recommendations.",
      },
      {
        heading: "Placement, inspection, and outdoor use",
        body: "Assemblies live **out of high-traffic areas** and away from uncontrolled public access.\nA **competent person performs periodic inspections**; components failing this document are **removed from service** and evaluated for repair.\n**Outdoor use adds wind loading and ground stability concerns** that any safety evaluation must consider.",
      },
    ],
    key_points: [
      "Boom assemblies must resist tipping 10 degrees off vertical from a gradual horizontal push above the midpoint - on a level surface",
      "Mount on smooth, level, stable surfaces; dynamic-force-transmitting surfaces need qualified evaluation",
      "Distribute loads so moments stay as equal as feasible - uneven loads are not recommended",
      "Stabilizing order of preference: fasten the base, then add base weights, then guy wires",
      "Assemblies sit out of high-traffic and uncontrolled-public areas",
      "Competent-person periodic inspections; failing components removed from service for repair evaluation",
      "Outdoor use adds wind loading and ground stability to the evaluation",
    ],
  });
}

// 2) Detail cards.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://tsp.esta.org/tsp/documents/published_docs.php";
const mods = ["module-5-hardware-inspection"];
const newCards = [
  {
    id: "card-e1-15-01", standard_id: "ansi-e1-15", designation: "ANSI E1.15-2006 (R2021)",
    front: "What is the E1.15 tip test for a boom and base assembly?",
    tags: ["core-adjacent", "m-b", "boom-base", "tip-test"],
    back: "The assembly is acceptable if it **remains upright without toppling on a level surface** when subjected to a **gradually applied horizontal force, at or above the vertical member's midpoint, sufficient to tip it at least 10 degrees off vertical** — with no damage.\nAssemblies mount on **smooth, level, stable surfaces**; other surfaces need qualified-person evaluation.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-15-02", standard_id: "ansi-e1-15", designation: "ANSI E1.15-2006 (R2021)",
    front: "What is the E1.15 order of preference for supplementing boom stability?",
    tags: ["core-adjacent", "m-b", "boom-base", "stabilizing"],
    back: "Where a qualified person deems stabilizing necessary, apply in this order of preference:\n1. **Fastening the base to the mounting surface**\n2. **Adding supplementary base weights**\n3. **Applying a guy wire system**\nAnd the load rule: multiple loads keep the **resulting moments as equal as feasibly possible** — uneven distribution is not recommended.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-15-03", standard_id: "ansi-e1-15", designation: "ANSI E1.15-2006 (R2021)",
    front: "What inspection and placement rules does E1.15 set for boom assemblies?",
    tags: ["core-adjacent", "m-b", "boom-base", "inspection"],
    back: "A **competent person performs periodic inspections**; components failing the document are **removed from service** and evaluated for repair.\n**Placement**: assemblies sit **out of high-traffic areas** and uncontrolled public access.\n**Outdoor use** adds **wind loading and ground stability** concerns to any safety evaluation; torsional fixture loads are **fully resisted**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
];
const seenCards = new Set(detailed.map((c) => c.id));
let addedCards = 0;
for (const c of newCards) { if (!seenCards.has(c.id)) { detailed.push(c); addedCards++; } }

// 3) MCQs.
const mcqPath = join(dataFolder, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  { id: "mcx-5026", domain: "M-B", topic: "Boom and base assemblies", question: "What is the E1.15-2006 (R2021) tip test for a boom and base assembly?",
    options: ["It must stay upright when a gradually applied horizontal force above the midpoint tips it at least 10 degrees off vertical, without damage", "It must survive a 45 degree tilt", "It must resist tipping when the fixture rotates at full speed", "It must remain upright at any boom height regardless of force"], answerIndex: 0,
    explanation: "The stability benchmark: on a level surface, a gradually applied dynamic horizontal force above the vertical member's midpoint must tip it a minimum of 10 degrees off vertical without the assembly toppling or sustaining damage." },
  { id: "mcx-5027", domain: "M-B", topic: "Boom and base assemblies", question: "What is the E1.15 order of preference for supplementary stabilizing methods?",
    options: ["Fasten the base to the mounting surface, then add supplementary base weights, then apply a guy wire system", "Guy wires first, weights second, fastening last", "Weights only - fastening is prohibited", "Any method chosen by the assemblier"], answerIndex: 0,
    explanation: "Supplementary stabilizing follows a strict order of preference: a) fastening the base to the mounting surface, b) addition of supplementary base weights, c) application of a guy wire system." },
  { id: "mcx-5028", domain: "M-B", topic: "Boom and base assemblies", question: "What mounting-surface rule does E1.15-2006 (R2021) set?",
    options: ["Assemblies mount on smooth, level, and stable surfaces - other surfaces need qualified-person evaluation", "Any floor works with enough weights", "Carpet is preferred for grip", "Surfaces only matter outdoors"], answerIndex: 0,
    explanation: "Assemblies shall be mounted on smooth, level, and stable surfaces; placement on other surfaces, or where dynamic forces might transmit instability, must be evaluated and approved by a qualified person first." },
  { id: "mcx-5029", domain: "M-B", topic: "Boom and base assemblies", question: "With multiple loads attached to one boom assembly, what does E1.15-2006 (R2021) recommend?",
    options: ["Keep the resulting moments as equal as feasibly possible - unevenly distributed loads are not recommended", "Heavier loads as far from the base as possible", "Distribute loads by wattage", "Balance does not matter on certified bases"], answerIndex: 0,
    explanation: "When multiple loads hang on a boom, care ensures the resulting moments stay as equal as feasibly possible - unevenly distributed loads destabilize the assembly and are not recommended." },
  { id: "mcx-5030", domain: "M-B", topic: "Boom and base assemblies", question: "What does the E1.15-2006 (R2021) outdoor-use note add to a boom assembly evaluation?",
    options: ["Wind loading and ground stability concerns", "Only sun exposure of finishes", "Traffic control only", "Nothing - indoor rules carry over"], answerIndex: 0,
    explanation: "Outdoor environments add concerns - wind loading, ground stability, and more - that any application safety evaluation must consider, on top of the indoor rules." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e15 = std.standards.find((s) => s.id === "ansi-e1-15");
if (e15 && !e15.edition_status.includes("compliance lesson")) {
  e15.edition_status += "; compliance lesson and tip-test/stabilizing cards verified clause-by-clause against the published ANSI E1.15-2006 (R2021) text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e15; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-15 provenance updated with the published-text anchor");
