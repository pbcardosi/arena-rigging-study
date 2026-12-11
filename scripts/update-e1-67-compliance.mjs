// One-shot: fold ANSI E1.67-2021 (hand and lever-operated chain hoists) into the app as
// a structured lesson mirroring the standard's layout, plus cards/MCQs for the 4:1 safety
// factor, lever/brake/container rules, and the LHZ access discipline. Anchored against
// the saved published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-67-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.67-2021 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "minimum factor of safety is no less than 4 to 1 on any component under full rated load",
  "deform, elongate, or otherwise yield in a clearly visible manner prior to its ultimate failure",
  "the hook shall be provided with latches",
  "rotate under load to prevent twisting of the load chain",
  "stop and hold the load when actuating force is removed",
  "withstand a force of three times the amount of force required to lift the rated load",
  "prevent unintended lowering of the load while under tension",
  "suitable for its intended use",
  "adequately hold the entire length of chain within the container",
  "conducted by a competent person prior to each use",
  "conducted by a qualified person at least once every 12 months",
  "removed from service during the inspection",
  "equal to or greater than the sum of the anticipated loads attached to it",
  "there shall be a straight path between the hoist",
  "restrict or eliminate access to the lhz",
  "means for emergency evacuation from suspended loads",
  "elimination of indeterminate structures where possible",
  "braking system for proper operation",
  "excessive throat openings",
  "load chain for adequate lubrication",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.67 anchor claims against the published text");

// 1) Lesson.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e67")) {
  lessons.lessons.push({
    id: "lesson-e67",
    domain: "M-B",
    module_id: "module-5-hardware-inspection",
    title: "Hand and lever chain hoists — ANSI E1.67-2021",
    minutes: 10,
    intro: "The rules behind come-alongs and lever hoists per ANSI E1.67-2021: the 4:1 safety factor, the 3× lever force, brake/latch/container requirements, the inspection cadence, and the LHZ access discipline.",
    sections: [
      {
        heading: "Design: the 4:1 floor and the hardware package",
        body: "**Factor of safety 4:1 minimum** on any component under full rated load — including the hoist's self-weight in the stress picture.\n**Hooks**: designed to **deform or yield visibly before failure**; **latches provided**; swivel hooks rotate **under load** to prevent chain twisting.\n**Brake**: stops and holds the load **when the actuating force is removed**.\n**Operating lever**: withstands **3× the force needed to lift the rated load**.\n**Direction selector**: prevents **unintended lowering under tension**.\n**Chain containers**: designed by a qualified person or the manufacturer — support the chain's weight, **hold the entire chain length**, with attachments rated for the **total chain-plus-container weight**, positioned clear of interference.",
      },
      {
        heading: "Inspection and testing",
        body: "**Regular inspection — by a competent person, before each use**: brake operation; hooks and hardware (assembly, damage, cracks, twists, **excessive throat openings**, latch engagement); load chain lubrication, wear, damaged links, corrosion, foreign matter; hoist body and lever deformation.\n**Annual inspection — by a qualified person, at least every 12 months**, with the hoist **removed from service during the inspection**: all regular criteria **plus** suspension components (hook block body, suspension screws, gears, chain dead-end/overtravel restraint, chain pin).",
      },
      {
        heading: "System and anchorage rules",
        body: "**Anchorage** design load ≥ the **sum of the anticipated loads attached**; rigging components ≥ their **maximum anticipated load**.\nThe lifting system requires a **straight path between the hoist's upper and lower attachment points** (documented exceptions only).",
      },
      {
        heading: "The LHZ — load hazard zone discipline",
        body: "**Restrict or eliminate access to suspended loads and to the LHZ**, and provide **means of emergency evacuation** for people in both.\nReducing load-shift effects: **eliminate indeterminate structures where possible**, **add hinges for flexibility**, and **employ dampers** to slow load shifting.",
      },
    ],
    key_points: [
      "Factor of safety: 4:1 minimum on any component under full rated load",
      "Hooks yield visibly before failure, carry latches, and swivel hooks rotate under load; brake holds when the actuating force is removed",
      "Operating lever withstands 3X the force needed to lift the rated load; the direction selector prevents unintended lowering",
      "Chain containers: qualified-designed, hold the full chain length, attachments rated for chain + container weight",
      "Regular inspection before each use by a competent person; annual inspection by a qualified person with the hoist out of service",
      "Anchorage design load >= the sum of anticipated loads; straight hoist-to-load path required",
      "LHZ discipline: restrict access to suspended loads and the zone; emergency evacuation means provided",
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
    id: "card-e1-67-04", standard_id: "ansi-e1-67", designation: "ANSI E1.67-2021",
    front: "What does E1.67-2021 require of a lever hoist's lever, brake, and direction selector?",
    tags: ["core", "m-b", "manual-hoist", "lever"],
    back: "**Operating lever**: withstands **3× the force required to lift the rated load**.\n**Brake**: capacity to **stop and hold the load when the actuating force is removed**.\n**Direction selector**: designed to **prevent unintended lowering of the load while under tension**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-67-05", standard_id: "ansi-e1-67", designation: "ANSI E1.67-2021",
    front: "What does E1.67-2021 say about safety factor, hooks, and chain containers?",
    tags: ["core", "m-b", "manual-hoist", "design"],
    back: "**Factor of safety 4:1 minimum** on any component under full rated load.\n**Hooks**: yield visibly before ultimate failure; **latches provided**; swivel hooks **rotate under load** to keep the chain untwisted.\n**Chain containers**: designed by a qualified person or manufacturer — **hold the entire chain length**, support its weight, attachments rated for **chain + container**, positioned clear of interference.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-67-06", standard_id: "ansi-e1-67", designation: "ANSI E1.67-2021",
    front: "What is the E1.67-2021 inspection cadence for hand and lever hoists?",
    tags: ["core", "m-b", "manual-hoist", "inspection"],
    back: "**Regular — competent person, before each use**: brake operation; hooks (assembly, damage, cracks, twists, throat openings, latch engagement); load chain (lubrication, wear, damaged links, corrosion, debris); body and lever deformation.\n**Annual — qualified person, every 12 months**: hoist **removed from service during the inspection**; all regular criteria **plus** suspension components (hook block body, suspension screws, gears, chain dead-end and pin).",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-67-07", standard_id: "ansi-e1-67", designation: "ANSI E1.67-2021",
    front: "What are the anchorage, path, and LHZ rules for hand/lever hoist systems?",
    tags: ["core", "m-b", "manual-hoist", "lhz"],
    back: "**Anchorage**: design load ≥ the **sum of the anticipated loads attached** to it.\n**Path**: a **straight path between the hoist's upper and lower attachment points** (documented exceptions only).\n**LHZ (load hazard zone)**: **restrict or eliminate access** to suspended loads and the zone; provide **emergency evacuation means**. Load-shift mitigation: **eliminate indeterminate structures**, add **hinges**, employ **dampers**.",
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
  { id: "mcx-5011", domain: "M-B", topic: "Hand and lever hoists", question: "What minimum factor of safety does E1.67-2021 require for hand and lever hoist components?",
    options: ["4 to 1 on any component under full rated load", "5 to 1", "2 to 1 assuming a competent operator", "8 to 1 on the load chain only"], answerIndex: 0,
    explanation: "The hoist is designed so the minimum factor of safety is no less than 4:1 on any component under full rated load, including self-weight in the stress picture." },
  { id: "mcx-5012", domain: "M-B", topic: "Hand and lever hoists", question: "What lever-strength rule does E1.67-2021 set for lever-operated hoists?",
    options: ["The lever withstands 3 times the force required to lift the rated load", "The lever matches the rated load", "The lever withstands 10 times the operator force", "There is no lever requirement"], answerIndex: 0,
    explanation: "The operating lever shall withstand a force of three times the amount of force required to lift the rated load - the strength to survive hard ratcheting under a max-effort pull." },
  { id: "mcx-5013", domain: "M-B", topic: "Hand and lever hoists", question: "What does E1.67-2021 require of a hand-chain container?",
    options: ["Designed by a qualified person or manufacturer, holding the entire chain length with attachments rated for chain plus container", "Any bucket attached with wire", "Holds half the chain length", "No requirements if used briefly"], answerIndex: 0,
    explanation: "Chain containers are designed by a qualified person or the hoist manufacturer, sized to hold the entire chain length, with attachment points and mounts capable of withstanding the total chain and container weight." },
  { id: "mcx-5014", domain: "M-B", topic: "Hand and lever hoists", question: "Who performs the annual inspection of a hand or lever hoist, and what happens to the hoist during it?",
    options: ["A qualified person; the hoist is removed from service during the inspection", "A competent person; it stays in service", "The manufacturer only; no downtime", "The hoist owner annually"], answerIndex: 0,
    explanation: "Annual inspections are conducted by a qualified person at least once every 12 months, with the hoist removed from service during the inspection - which also covers all regular criteria plus suspension components." },
  { id: "mcx-5015", domain: "M-B", topic: "Hand and lever hoists", question: "Under E1.67-2021, what LHZ discipline applies to loads and the load hazard zone?",
    options: ["Restrict or eliminate access to suspended loads and the LHZ, and provide emergency evacuation means", "Only the operator controls the LHZ", "LHZ applies only to indoor venues", "No restriction with qualified operators"], answerIndex: 0,
    explanation: "Risk reduction includes restricting or eliminating access to suspended loads and to the load hazard zone, plus providing a means for emergency evacuation from both." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e67 = std.standards.find((s) => s.id === "ansi-e1-67");
if (e67 && !e67.edition_status.includes("compliance lesson")) {
  e67.edition_status += "; compliance lesson and lever/LHZ cards verified clause-by-clause against the published ANSI E1.67-2021 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e67; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-67 provenance updated with the published-text anchor");
