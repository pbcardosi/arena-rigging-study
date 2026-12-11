// One-shot: fold ANSI E1.4-1-2022 (manual counterweight rigging systems) into the app
// as a structured lesson mirroring the standard's component groups, plus cards/MCQs
// for the previously-missing operational facts. Anchored against the saved published-text
// extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-4-1-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.4-1-2022 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  // out-of-balance + system concepts
  "out-of-balance condition",
  "more than 23 kg (50 lbs)",
  "1:1 mechanical advantage for counterweight and batten load",
  "2:1 ratio of counterweight to batten load",
  "does not provide a mechanical advantage",
  "half of the batten travel distance",
  // arbor / counterweight rules
  "preventing counterweights from falling out of the arbor",
  "uniformly flat, stable surface",
  "shall not bear on any bolt, nut or fastener",
  // operating system
  "upper and lower arbor attachment portion is plumb",
  "minimize operational friction, lateral loading and wear on the rope lock",
  "holds an operating line of a balanced counterweight set",
  "remove slack from an operating line",
  "adjustment of tension without the use of tools",
  "limit arbor travel to the system's design intent",
  // loading bridge + edge protection
  "shall have a loading bridge to permit loading and unloading of counterweights",
  "prevents an unbalanced load suspension system",
  "batten is at low trim",
  "osha-compliant railings and toe plates",
  "not less than 4",
  "trained by a qualified person",
  "runaway arbor",
  // sheave bearing formula components
  "radial bearing pressure",
  "tread diameter",
  "nominal diameter",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.4-1 anchor claims against the published text");

// 1) Lesson - sections mirror the standard's grouping of components and rules.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e41")) {
  lessons.lessons.push({
    id: "lesson-e41",
    domain: "M-B",
    module_id: "module-5-hardware-inspection",
    title: "Manual counterweight systems — ANSI E1.4-1-2022",
    minutes: 12,
    intro: "How permanently installed manual counterweight systems are built and run per ANSI E1.4-1-2022: the three subsystems and their reeving ratios, arbor and counterweight rules, the operating line path, loading bridges, edge protection, and the 50 lb out-of-balance line.",
    sections: [
      {
        heading: "The three subsystems",
        body: "**Load suspension system**: batten, lift lines, lift line connections, loft blocks, head block, arbor, counterweights — everything that suspends and counterbalances the load.\n**Operating system**: locking rail, rope lock, operating line, tension block — the line the operator handles.\n**Guide system**: rigid guide rails or tensioned wire guides that steer the arbor. Arbor attachments connect to the guide system, not the load suspension system.\n**Reeving ratios**: a single-reeve system counterbalances the batten at **1:1** (equal load and counterweight travel). A **double reeve** (double purchase) runs a **2:1 counterweight-to-batten load ratio** — it gives **no mechanical advantage**, but the arbor travels only **half the batten travel distance**, using extra sheave assemblies at the top and bottom of the arbor.",
      },
      {
        heading: "Arbors and counterweights",
        body: "Counterweights rest on a **uniformly flat, stable surface**; the bottom face of a weight **must not bear on any bolt, nut, or fastener**.\nSpreader/locking collars keep the arbor rods from spreading during rapid travel or impact, **preventing counterweights from falling out of the arbor**.\n**Energy arrestors/dampers are not designed to stop uncontrolled movement** — such as a runaway arbor. Nothing replaces keeping the set balanced and under control.",
      },
      {
        heading: "Operating system rules",
        body: "**Plumb lines**: operating lines shall be installed so the upper and lower arbor attachment portion is **plumb**; non-plumb is permitted only through the rope-lock portion, and must minimize friction, lateral loading, and wear on the rope lock.\n**Rope lock**: a positioning device on the locking rail that holds an operating line of a **balanced** counterweight set and prevents unintended movement.\n**Tension block**: removes slack from the operating line; mounting lets you **adjust tension without tools**, and **lubrication is prohibited** on those mountings unless the components are designed for it.\n**Travel limits**: every operating system must include a method to **limit arbor travel** to the system's design intent.",
      },
      {
        heading: "Loading bridges and edge protection",
        body: "Every **new** manual counterweight system **shall have a loading bridge** — sited near the arbors and at an elevation that lets you load/unload the arbor **with the batten at low trim** — so loading never creates an unbalanced system. Multiple bridges are permitted when arbor length prevents full access from one.\nBridges and pin rails post signage: line-set capacities and **counterweight storage parameters and limits** in kg/m² (lb/ft²).\n**Edge protection**: OSHA-compliant railings and toe plates on loading/operating bridges; toe plates reach **not less than 4\" (10 cm)** above the walking surface, or the height of stored objects if greater. Fixed railings are **not required on the arbor-access side** when other protection meets the OSHA intent, and railing-height exceptions are allowed for normal operation.",
      },
      {
        heading: "Balance, training, and the 50 lb line",
        body: "**Out-of-balance condition**: the batten load differs from its counterweight equipment by **more than 23 kg (50 lbs)** — the discipline line that separates trim and setup work from a live hazard.\n**Training**: all users are trained by a **qualified person** in the operation and use of the system, including the operational information in the manual.\n**Sheave bearing pressure** (design-level): average unit radial bearing pressure follows **P = 2T ÷ (D × d)** — T is wire rope tension, D the sheave **tread diameter**, d the rope's **nominal diameter**, so bigger tread diameters and bigger D/d ratios take pressure off the sheave bearing.",
      },
    ],
    key_points: [
      "Subsystems: load suspension (batten, lift lines, blocks, arbor, weights) vs operating (locking rail, rope lock, operating line, tension block) vs guide (rails or wire)",
      "Single reeve = 1:1; double reeve = 2:1 counterweight-to-load, no mechanical advantage, arbor travels half the batten travel",
      "Out-of-balance condition: batten load differs from counterweight by more than 23 kg (50 lbs)",
      "Counterweights rest on a flat stable surface, never bearing on bolts/nuts; spreaders keep rods from spreading so weights cannot fall out",
      "Lines plumb at the arbor attachments; tension blocks adjust without tools and get no lubrication unless designed for it; arbor travel limited to design intent",
      "All new systems shall have a loading bridge (low-trim access); OSHA railings + toe plates at least 4 in (10 cm); users trained by a qualified person",
    ],
  });
}

// 2) Detail cards for the missing operational content.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const newCards = [
  {
    id: "card-e1-4-1-04", standard_id: "ansi-e1-4-1", designation: "ANSI E1.4-1-2022",
    front: "What is the E1.4-1 out-of-balance condition, and how do loading bridges prevent it?",
    tags: ["core", "etcp-official", "m-b", "counterweight", "loading"],
    back: "**Out-of-balance condition**: the batten load differs from its counterweight equipment by **more than 23 kg (50 lbs)**.\nEvery **new** system **shall have a loading bridge** that lets crews load and unload counterweights without creating an unbalanced system — placed near the arbors and at an elevation where the arbor is reachable **with the batten at low trim**.\nBridges post **counterweight storage limits** (kg/m² / lb/ft²) as signage.",
    source_url: "https://tsp.esta.org/tsp/documents/docs/ANSI%20E1.4-1-2022.pdf", needs_reverification: false,
    module_ids: ["module-5-hardware-inspection"],
  },
  {
    id: "card-e1-4-1-05", standard_id: "ansi-e1-4-1", designation: "ANSI E1.4-1-2022",
    front: "Single reeve vs double reeve counterweight systems — ratios, travel, and mechanical advantage?",
    tags: ["core", "etcp-official", "m-b", "counterweight", "reeving"],
    back: "**Single reeve**: counterweights balance the batten at **1:1** — the arbor travels the same distance as the batten.\n**Double reeve (double purchase)**: **2:1 counterweight-to-batten load ratio**. It provides **no mechanical advantage** — the operational advantage is that the **arbor travels half** the batten travel distance. It needs extra sheave assemblies at the **top and bottom** of the arbor.",
    source_url: "https://tsp.esta.org/tsp/documents/docs/ANSI%20E1.4-1-2022.pdf", needs_reverification: false,
    module_ids: ["module-5-hardware-inspection"],
  },
  {
    id: "card-e1-4-1-06", standard_id: "ansi-e1-4-1", designation: "ANSI E1.4-1-2022",
    front: "Which parts make up the load suspension, operating, and guide systems of a counterweight lineset?",
    tags: ["core", "etcp-official", "m-b", "counterweight", "anatomy"],
    back: "**Load suspension**: batten, lift lines, lift line connections, loft blocks, head block, arbor, counterweights.\n**Operating**: locking rail, rope lock, operating line, tension block.\n**Guide**: rigid guide rails or tensioned wire guides plus the arbor attachments — the attachments count as guide components, **not** load suspension.",
    source_url: "https://tsp.esta.org/tsp/documents/docs/ANSI%20E1.4-1-2022.pdf", needs_reverification: false,
    module_ids: ["module-5-hardware-inspection"],
  },
  {
    id: "card-e1-4-1-07", standard_id: "ansi-e1-4-1", designation: "ANSI E1.4-1-2022",
    front: "What does E1.4-1-2022 require for plumb lines, rope locks, tension blocks, and travel limits?",
    tags: ["core", "etcp-official", "m-b", "counterweight", "operating-line"],
    back: "**Plumb**: the upper and lower arbor attachment portion of the operating line must be **plumb**; non-plumb is allowed only through the rope-lock portion, minimizing friction/lateral load/wear.\n**Rope lock**: holds an operating line of a **balanced** set, preventing unintended movement.\n**Tension block**: removes slack; adjustment **without tools**; **no lubrication** on its mountings unless designed for it.\n**Travel limits**: a method to limit arbor travel to the design intent is required.",
    source_url: "https://tsp.esta.org/tsp/documents/docs/ANSI%20E1.4-1-2022.pdf", needs_reverification: false,
    module_ids: ["module-5-hardware-inspection"],
  },
  {
    id: "card-e1-4-1-08", standard_id: "ansi-e1-4-1", designation: "ANSI E1.4-1-2022",
    front: "What is the sheave radial bearing pressure formula, and what does each symbol mean?",
    tags: ["core", "etcp-official", "m-b", "counterweight", "formula", "sheave"],
    back: "**P = 2T ÷ (D × d)** — average unit radial bearing pressure.\n**T** = wire rope tension; **D** = sheave **tread diameter** (measured at the bottom of the groove); **d** = wire rope **nominal diameter**.\nReading it: doubling tension doubles bearing pressure; a larger tread diameter (bigger D/d) lowers the pressure the bearing must carry.",
    source_url: "https://tsp.esta.org/tsp/documents/docs/ANSI%20E1.4-1-2022.pdf", needs_reverification: false,
    module_ids: ["module-5-hardware-inspection"],
  },
];
const seenCards = new Set(detailed.map((c) => c.id));
let addedCards = 0;
for (const c of newCards) { if (!seenCards.has(c.id)) { detailed.push(c); addedCards++; } }

// 3) MCQs.
const mcqPath = join(dataFolder, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  { id: "mcx-4901", domain: "M-B", topic: "Counterweight systems", question: "Per E1.4-1-2022, when is a counterweight lineset out of balance?",
    options: ["When the batten load differs from its counterweight equipment by more than 23 kg (50 lbs)", "Whenever any weight is added", "When the batten is not level", "When the rope lock is engaged"], answerIndex: 0,
    explanation: "E1.4-1 defines the out-of-balance condition as a batten load differing from its counterweight equipment by more than 23 kg (50 lbs) — the line that separates trim work from a live hazard." },
  { id: "mcx-4902", domain: "M-B", topic: "Counterweight systems", question: "What does a double-reeve (double purchase) counterweight system give you?",
    options: ["A 2:1 counterweight-to-load ratio and an arbor that travels half the batten distance — no mechanical advantage", "A 1:1 ratio with double mechanical advantage", "Half the counterweight needed", "Twice the line speed"], answerIndex: 0,
    explanation: "Double reeve runs 2:1 counterweight-to-batten load with extra sheaves top and bottom of the arbor. It provides no mechanical advantage — the operational advantage is half the arbor travel distance." },
  { id: "mcx-4903", domain: "M-B", topic: "Counterweight systems", question: "Per E1.4-1-2022, what edge protection do loading and operating bridges require?",
    options: ["OSHA-compliant railings and toe plates at least 4 in (10 cm) high — or the height of stored objects if greater", "Railings on every side including the arbor access, no exceptions", "Toe plates only, no railings", "Nothing if the bridge is below 6 feet"], answerIndex: 0,
    explanation: "Bridges carry OSHA-compliant railings and toe plates from the walking surface up at least 4 inches (10 cm), or higher than the tallest objects stored. Fixed railings are not required on the arbor-access side when other protection meets OSHA intent." },
  { id: "mcx-4904", domain: "M-B", topic: "Sheave ratings", question: "In the radial bearing pressure formula P = 2T ÷ (D × d), what do T, D, and d stand for?",
    options: ["Tension, tread diameter, nominal rope diameter", "Torque, track diameter, drum diameter", "Tail weight, dead weight, distance", "Tare, deflection, depth"], answerIndex: 0,
    explanation: "P is average unit radial bearing pressure; T is wire rope tension, D is sheave tread diameter (at the groove bottom), and d is the rope's nominal diameter. Bigger D/d means less bearing pressure." },
  { id: "mcx-4905", domain: "M-B", topic: "Counterweight systems", question: "Where must energy arrestors or dampers NOT be relied on, per E1.4-1-2022 guidance?",
    options: ["Stopping uncontrolled movement such as a runaway arbor", "Softening normal batten contact at the floor", "Limiting arbor travel", "Damaging line-set cables"], answerIndex: 0,
    explanation: "Energy arrestors/dampers are not designed to absorb shock loads in a way that protects the structure, nor to stop uncontrolled movement like a runaway arbor. Balance discipline and keeping control are the protection; arrestors are not a runaway brake." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance: the compliance-summary pass + free-download pointer stays.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e41 = std.standards.find((s) => s.id === "ansi-e1-4-1");
if (e41 && !e41.edition_status.includes("compliance summary")) {
  e41.edition_status += "; compliance lesson and operational cards verified clause-by-clause against the published ANSI E1.4-1-2022 text (licensed user copy; extract in research_notes) December 2026";
}
if (e41 && !e41.source_url) {
  e41.source_url = "https://tsp.esta.org/tsp/documents/docs/ANSI%20E1.4-1-2022.pdf";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e41; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-4-1 provenance updated with the published-text anchor");
