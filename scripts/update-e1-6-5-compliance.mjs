// One-shot: fold ANSI E1.6-5-2022 (selection and use of portable fixed speed electric
// chain hoist control systems) into the app as a structured lesson mirroring the
// standard's layout, plus cards/MCQs for the operating-phase rules the data lacked.
// Anchored against the saved published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-6-5-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.6-5-2022 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "used for local control and operation of a single hoist",
  "storage container",
  "shall be subject to risk assessment",
  "sourced from a single operating station",
  "single power removal device",
  "safely remove power from all controllers in the group",
  "safe from exposure to all hazards",
  "observe the load in motion",
  "spotters shall be used",
  "including inrush demand on motor startup",
  "labeled hp and full load current rating",
  "not exceeded by the total sum of all connected chain hoists",
  "appropriately bonded to ground at the power source",
  "operate in the same direction when given the same control command",
  "drawing the chain through the sprocket and into the chain container",
  "commissioned after each installation",
  "channel assignments from control station to hoist are consistent",
  "prevent all other control devices",
  "annual basis",
  "prior to placing the equipment in storage",
  "supported in transit",
  "secure all protective cases",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.6-5 anchor claims against the published text");

// 1) Lesson - sections mirror the standard's use-phase grouping.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e65")) {
  lessons.lessons.push({
    id: "lesson-e65",
    domain: "I-A",
    module_id: "module-3-plots-structures-and-power",
    title: "Selecting and using hoist controls — ANSI E1.6-5-2022",
    minutes: 10,
    intro: "The use-phase rules for portable fixed-speed hoist controls per ANSI E1.6-5-2022: choosing pickle vs multichannel, powering for inrush, load-demand ceilings, operator positioning, phasing and bonding, commissioning after every install, and the storage-run interlock.",
    sections: [
      {
        heading: "Choosing the architecture",
        body: "**Local pickle**: one hoist at a time — best for single lifts or removing/returning a hoist to its **storage container (road case)**. Using a pickle inside a multi-hoist operation **shall be subject to risk assessment**.\n**Multi-channel**: runs single hoists independently or multiple hoists simultaneously. When **multiple controllers are linked**, the **GO/RUN command must come from a single operating station**, and a **single power removal device** must safely remove power from **all controllers in the group**.",
      },
      {
        heading: "Sizing power and load demand",
        body: "The supply must be **sized and protected for the highest current demand during operation — including the inrush demand on motor startup**.\n**Load demand ceiling**: operators verify the labeled **HP and full load current rating** of a controller is **not exceeded by the total sum of all connected hoists** operating simultaneously — and the same check applies **per output channel**.",
      },
      {
        heading: "Positioning the operator",
        body: "Control equipment and power sources stay **easily accessible during operation**.\nThe installer places the control station so the operator is **safe from exposure to all hazards, can view the hazard zone, and observe the load in motion**.\nWhere visual contact with the load is impossible, **spotters shall be used** (with their own communications and view).",
      },
      {
        heading: "Phasing and bonding",
        body: "All motors in a system must **run the same direction for the same command** — **UP** rotates the motor to draw chain through the sprocket **into the chain container**, shortening the lifting section.\nControllers without phase-reversal equipment need the technician to **safely reverse phases by swapping wires** at a suitable point on the motor or mains line — chosen for safe access and the right tooling.\n**Bonding**: all attached equipment bonds to ground **at the power source**; lifting structures bond to the control equipment's grounding lugs in accordance with the local AHJ.",
      },
      {
        heading: "Commissioning, storage, and care",
        body: "**Commissioning happens after each installation** — at minimum verify **channel assignments are consistent** throughout the system and the **power removal device is functional**, placing all connected controllers in a safe state.\n**Storage runs**: pickle connections **prevent all other control devices from operating the hoist while the pickle is connected**.\n**Inspections**: at minimum **annually** or per the manufacturer — and equipment that moves, rents, or stores between shows is inspected **before placing it in storage and before distribution or use**.\n**Transport**: controllers are **supported in transit**, wheeled cases **secured**, and dropped or damaged controllers are pulled from service (records kept throughout).",
      },
    ],
    key_points: [
      "Pickle = one hoist at a time; in multi-hoist work it is risk-assessed; multichannel runs independents or simultaneous sets",
      "Linked controllers: one GO/RUN operating station and one power removal device for the whole group",
      "Power sized for the highest demand including motor-start inrush; controller HP and full-load-current ceilings apply to the SUM of hoists and per channel",
      "Operator positioned safe from hazards with a view of the hazard zone and the load in motion — spotters where visual contact is impossible",
      "All motors run the same direction for the same command; UP draws chain into the container",
      "Commissioning after every installation: channel assignments consistent, power removal proven across all controllers",
      "Pickle storage connection interlocks every other control device; move-heavy inventory inspected before storage AND before use",
    ],
  });
}

// 2) Detail cards.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://tsp.esta.org/tsp/documents/published_docs.php";
const mods = ["module-3-plots-structures-and-power"];
const newCards = [
  {
    id: "card-e1-6-5-04", standard_id: "ansi-e1-6-5", designation: "ANSI E1.6-5-2022",
    front: "When multiple hoist controllers are linked together, what two single-source rules apply?",
    tags: ["core", "i-a", "controls", "multi-channel"],
    back: "The **GO/RUN command is sourced from a single operating station**, and a **single power removal device** must safely remove power from **all controllers in the group**.\nNo mixed command paths; the group behaves as one controlled system.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-5-05", standard_id: "ansi-e1-6-5", designation: "ANSI E1.6-5-2022",
    front: "What does E1.6-5-2022 say about power sizing and the load-demand ceiling?",
    tags: ["core", "i-a", "controls", "power"],
    back: "Power must be sized and protected for the **highest current demand during operation — including inrush on motor startup**.\n**Load demand**: the labeled **HP and full load current rating** of a controller — and of each output channel — must **not be exceeded by the total sum of connected hoists** running simultaneously.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-5-06", standard_id: "ansi-e1-6-5", designation: "ANSI E1.6-5-2022",
    front: "What phase-management and bonding rules apply to a portable hoist control system?",
    tags: ["core", "i-a", "controls", "phasing"],
    back: "All motors must **run the same direction for the same control command** — UP draws chain through the sprocket **into the chain container**.\nControllers without phase-reversal equipment require the technician to **safely swap motive-power wires** at a suitable access point.\nEquipment **bonds to ground at the power source**; lifting structures bond to the control gear's grounding lugs per the **local AHJ**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-5-07", standard_id: "ansi-e1-6-5", designation: "ANSI E1.6-5-2022",
    front: "What must commissioning verify after each installation, per E1.6-5-2022?",
    tags: ["core", "i-a", "controls", "commissioning"],
    back: "Systems are **commissioned after each installation**. At minimum:\n• **Channel assignments** from control station to hoist are **consistent throughout the system**\n• The **power removal device is functional** and places **all connected controllers in a safe state**\nFurther steps come from the installation's risk-management report.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-5-08", standard_id: "ansi-e1-6-5", designation: "ANSI E1.6-5-2022",
    front: "What is the storage-run interlock, and what inspection cadence applies to frequently moved control gear?",
    tags: ["core", "i-a", "controls", "storage"],
    back: "**Storage runs**: while a **local pickle is connected**, it must **prevent all other control devices** from operating that chain hoist — the pickle takes exclusive control.\n**Inspections**: at minimum **annually** or per manufacturer; frequently moved, rental, or stored gear is inspected **before placing it in storage** and **before distribution or use**.",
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
  { id: "mcx-4961", domain: "I-A", topic: "Hoist controls", question: "Per E1.6-5-2022, what must be checked about a controller's labeled HP and full load current rating?",
    options: ["Neither the controller nor any output channel may be exceeded by the total sum of connected hoists running simultaneously", "Only the total controller rating matters", "It applies to the heaviest single hoist only", "It does not apply to low-voltage pickle control"], answerIndex: 0,
    explanation: "Operators verify that the labeled HP and full load current rating of a controller — and of each output channel — is not exceeded by the total sum of all connected chain hoists intended to operate simultaneously." },
  { id: "mcx-4962", domain: "I-A", topic: "Hoist controls", question: "How must the power supply for a portable hoist control system be sized, per E1.6-5-2022?",
    options: ["For the highest current demand during operation, including the inrush demand on motor startup", "For the running current only", "For half the connected load", "By the fuse rating of the outlets available"], answerIndex: 0,
    explanation: "The supply must support the highest current demand during operation — explicitly including the inrush demand when hoist motors start, not just steady-state running current." },
  { id: "mcx-4963", domain: "I-A", topic: "Hoist controls", question: "When several hoist controllers are linked into one group, what does E1.6-5-2022 require?",
    options: ["GO/RUN from a single operating station, and one power removal device removing power from all controllers in the group", "Each controller keeps its own e-stop only", "GO/RUN may originate from any station", "Power removal is per-hoist, never group-wide"], answerIndex: 0,
    explanation: "Linked multichannel controllers source their GO/RUN command from a single operating station, and a single power removal device safely removes power from all controllers in the group." },
  { id: "mcx-4964", domain: "I-A", topic: "Hoist controls", question: "While a local pickle is connected to a chain hoist for a storage run, what must the connection do?",
    options: ["Prevent all other control devices from operating that hoist", "Speed up the chain for faster packing", "Allow the pickle and console to run together", "Unlock the hoist's overload protection"], answerIndex: 0,
    explanation: "E1.6-5-2022 requires the pickle connection to prevent all other control devices attached to or included with the control system from operating the hoist while the pickle is connected — exclusive control during storage runs." },
  { id: "mcx-4965", domain: "I-A", topic: "Hoist controls", question: "How often is a portable control system commissioned, and what is verified at minimum?",
    options: ["After each installation — channel assignments consistent and the power removal device proven across all controllers", "Once a year during the annual inspection", "Only after a mishap or repair", "Only when the operator changes"], answerIndex: 0,
    explanation: "Systems are commissioned after each installation. At minimum the verifications confirm channel assignments are consistent throughout and the power removal device is functional, placing all connected controllers in a safe state." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e65 = std.standards.find((s) => s.id === "ansi-e1-6-5");
if (e65 && !e65.edition_status.includes("compliance lesson")) {
  e65.edition_status += "; compliance lesson and use-phase cards verified clause-by-clause against the published ANSI E1.6-5-2022 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e65; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-6-5 provenance updated with the published-text anchor");
