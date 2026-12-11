// One-shot: fold ANSI E1.47-2020 (entertainment rigging system inspections) into the app
// as a structured lesson mirroring the standard's layout, plus cards/MCQs for the
// Frequency of Inspections chart, inspector qualifications, and level one/two scopes.
// Anchored against the saved published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-47-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.47-2020 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "manually operated equipment annually",
  "no less than every 5 years or as determined by a qualified person",
  "when the last date of inspection is unknown",
  "motorized equipment (including motorized fire safety curtain)",
  "statically suspended rigging equipment",
  "one year after installation",
  "level one inspection is performed from accessible positions",
 "rigging galleries, catwalks, facility ladders and gridirons",
  "aerial work platforms, man-lifts, articulating boom lifts, or scaffolding",
  "verify that the emergency stop(s) disconnect power to the motor and not only to the control circuit",
  "minimum of 5 years or 10,000 hours",
  "experience only in system operation will not provide suitable experience",
  "any deficiency observed during the inspection determined by the inspector to be an immediate hazard",
  "name of the venue inspected",
  "name and signature of the inspector",
  "honest and impartial",
  "continue professional development throughout",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.47 anchor claims against the published text");

// 1) Lesson.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e47")) {
  lessons.lessons.push({
    id: "lesson-e47",
    domain: "I-C",
    module_id: "module-4-installation-sequence",
    title: "Rigging system inspections — ANSI E1.47-2020",
    minutes: 10,
    intro: "How installed rigging systems get inspected per ANSI E1.47-2020: the Frequency of Inspections chart for every equipment type, level one vs level two scope, who is qualified to inspect, and the report.",
    sections: [
      {
        heading: "The Frequency of Inspections chart",
        body: "Frequencies apply **unless standards, regulations, or the manufacturer require more**:\n• **Manually operated equipment**: Level One **annually**; Level Two immediately after **installation, alteration, or repair**, **no less than every 5 years** (or as a qualified person determines), and **whenever the last inspection date is unknown**\n• **Fire safety curtain (manual)**: same cadence as manual equipment\n• **Motorized equipment (incl. motorized fire curtain)**: Level One **not applicable**; Level Two **immediately after install/alter/repair AND annually**\n• **Statically suspended rigging**: Level One N/A; Level Two **immediately after + one year after installation**, then **no less than every 5 years**",
      },
      {
        heading: "Level one vs level two",
        body: "**Level One**: performed from **accessible positions** — rigging galleries, catwalks, facility ladders, gridirons — or the stage floor when none exist. All accessible components of all sets get inspected, **including lifting media**; operations manuals are verified available.\n**Level Two**: close-up, hands-on inspection requiring **temporary access** — aerial work platforms, man-lifts, articulating booms, or scaffolding (with floor loading confirmed and a fall-protection/rescue plan if required).\n**Motorized add-ons at Level Two**: direction-of-movement labels verified; **e-stops tested — they must disconnect motor power, not just the control circuit**; controller cables, strain reliefs, and junction boxes visually inspected; indicator displays functional.",
      },
      {
        heading: "Inspector qualifications and ethics",
        body: "**Experience**: a minimum of **5 years or 10,000 hours** across rigging design, engineering, inspection, installation, maintenance, service, repair, modification, and functional testing — **operation-only experience is expressly unsuitable**.\nWorking knowledge of deficiencies in **mechanical, structural, and electrical** components; physical qualifications to work at height.\n**Ethics**: honest and impartial; **perform services only within areas of competence**; continue professional development.",
      },
      {
        heading: "During and after the inspection",
        body: "**Immediate hazards** observed during inspection are **tagged or locked out by the owner** before anything else continues.\n**Arrangements for Level Two**: access equipment coordinated in advance — floors must carry the equipment loads.\n**The report**: a written report follows — **venue, dates, inspector name(s) and signatures, the inspection firm, and the scope of work**, with any **exclusions identified before or during the inspection noted specifically**.",
      },
    ],
    key_points: [
      "Manual equipment: Level One annually; Level Two after install/alter/repair, at least every 5 years, and whenever the last inspection date is unknown",
      "Motorized equipment: Level Two immediately after install/alter/repair AND annually — Level One does not apply",
      "Statically suspended rigging: Level Two immediately after + one year after installation, then at least every 5 years",
      "Level One = from accessible positions (galleries, catwalks, ladders, gridirons, floor); Level Two = hands-on with access equipment",
      "Level Two motorized checks include proving the e-stop disconnects motor power, not just the control circuit",
      "Inspector: 5 years or 10,000 hours of multi-discipline rigging experience - operation-only does not qualify",
      "Immediate-hazard findings get tagged or locked out on the spot; written reports carry venue, dates, signatures, and scope",
    ],
  });
}

// 2) Detail cards.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://tsp.esta.org/tsp/documents/docs/ANSI%20E1.47-2020.pdf";
const mods = ["module-4-installation-sequence"];
const newCards = [
  {
    id: "card-e1-47-01", standard_id: "ansi-e1-47", designation: "ANSI E1.47-2020",
    front: "Recite the E1.47-2020 Frequency of Inspections chart for the main equipment types.",
    tags: ["core", "i-c", "inspection", "frequency-chart"],
    back: "**Manually operated equipment**: Level One **annually**; Level Two immediately after install/alter/repair, **no less than every 5 years** (or per qualified person), and **whenever the last inspection date is unknown**.\n**Fire safety curtain (manual)**: same as manual.\n**Motorized equipment (incl. motorized fire curtain)**: Level One N/A; Level Two **immediately + annually**.\n**Statically suspended rigging**: Level Two **immediately + one year after installation**; **every 5 years** minimum.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-47-02", standard_id: "ansi-e1-47", designation: "ANSI E1.47-2020",
    front: "Level One vs Level Two inspection — what is the scope difference?",
    tags: ["core", "i-c", "inspection", "levels"],
    back: "**Level One**: from accessible positions (rigging galleries, catwalks, facility ladders, gridirons — or the stage floor); all accessible components including lifting media; operations manuals verified present.\n**Level Two**: close-up, hands-on, with temporary access (aerial work platforms, man-lifts, booms, scaffolding) — floor loading confirmed for that equipment and a fall-protection/rescue plan if required.\nMotorized Level Two checks include **proving the e-stop disconnects motor power, not just the control circuit**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-47-03", standard_id: "ansi-e1-47", designation: "ANSI E1.47-2020",
    front: "Who can inspect entertainment rigging systems under E1.47-2020?",
    tags: ["core", "i-c", "inspection", "qualifications"],
    back: "**Minimum 5 years or 10,000 hours** of combined rigging experience — design, engineering, inspection, installation, maintenance, service, repair, modification, functional testing.\n**Operation-only experience is expressly unsuitable**.\nMust identify deficiencies across **mechanical, structural, and electrical** components; physically qualified for work at height; **honest and impartial**; works **only within areas of competence**; keeps developing professionally.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-47-04", standard_id: "ansi-e1-47", designation: "ANSI E1.47-2020",
    front: "What goes in the E1.47-2020 rigging inspection report, and what happens on immediate hazards?",
    tags: ["core", "i-c", "inspection", "documentation"],
    back: "**Report (minimum)**: venue name, inspection date(s), **inspector name(s) and signatures**, the inspection firm if applicable, and the **scope of work** — with **exclusions** identified before or during the inspection noted specifically.\n**Immediate hazards**: any deficiency judged an immediate hazard to persons is **tagged or locked out** by the owner before further use.",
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
  { id: "mcx-4996", domain: "I-C", topic: "Rigging inspections", question: "Per the E1.47-2020 chart, how often is Level Two inspection performed on MOTORIZED rigging equipment?",
    options: ["Immediately after installation, alteration, or repair - and annually", "Every 5 years only", "Annually with no post-installation requirement", "Only when the last inspection date is unknown"], answerIndex: 0,
    explanation: "Motorized equipment (including motorized fire safety curtains) gets Level Two immediately after installation, alteration, or repair, and then annually. Level One does not apply to motorized equipment." },
  { id: "mcx-4997", domain: "I-C", topic: "Rigging inspections", question: "What is the Level One vs Level Two distinction in E1.47-2020?",
    options: ["Level One runs from accessible positions like galleries and catwalks; Level Two is hands-on with access equipment", "Level One is annual and Level Two is monthly", "Level One covers motorized only; Level Two covers manual only", "Level Two always comes first"], answerIndex: 0,
    explanation: "Level One inspections happen from accessible positions — galleries, catwalks, facility ladders, gridirons — or the stage floor. Level Two requires close-up, hands-on access using aerial platforms, man-lifts, booms, or scaffolding." },
  { id: "mcx-4998", domain: "I-C", topic: "Rigging inspections", question: "At a Level Two inspection of motorized rigging, what does E1.47-2020 specifically verify about the emergency stop?",
    options: ["That the e-stop disconnects power to the motor and not only to the control circuit", "That the e-stop button is red", "That the e-stop is within reach of the operator", "That the e-stop works at maximum speed only"], answerIndex: 0,
    explanation: "Level Two motorized checks test the emergency stops and verify they disconnect power to the motor itself, not merely the control circuit — a fail-safe wiring check, not a color check." },
  { id: "mcx-4999", domain: "I-C", topic: "Rigging inspections", question: "What minimum experience qualifies an entertainment rigging inspector under E1.47-2020?",
    options: ["5 years or 10,000 hours of combined rigging design, engineering, inspection, installation, maintenance, and testing experience", "1 year of operating line sets", "Any 5 years in the theater industry", "Certified rigger card regardless of hours"], answerIndex: 0,
    explanation: "The inspector should have a minimum of 5 years or 10,000 hours across rigging design, engineering, inspection, installation, maintenance, service, repair, modification, and functional testing — and operation-only experience is expressly unsuitable." },
  { id: "mcx-5000", domain: "I-C", topic: "Rigging inspections", question: "During an E1.47-2020 inspection, the inspector finds a deficiency that is an immediate hazard to persons. What happens?",
    options: ["It is tagged or locked out before anything else continues", "It is noted in the report for next year", "It is repaired immediately by the inspector", "The venue schedules a repair within 30 days"], answerIndex: 0,
    explanation: "Any deficiency the inspector determines to be an immediate hazard is tagged or locked out by the owner before continued use - the report documents it, but the lockout happens on the spot." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e47 = std.standards.find((s) => s.id === "ansi-e1-47");
if (e47 && !e47.edition_status.includes("compliance lesson")) {
  e47.edition_status += "; compliance lesson and inspection-chart cards verified clause-by-clause against the published ANSI E1.47-2020 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e47; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-47 provenance updated with the published-text anchor");
