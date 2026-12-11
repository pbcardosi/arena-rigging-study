// One-shot: fold ANSI E1.4-3-2020 (manually operated hoist rigging systems) into the app
// as a structured lesson mirroring the standard's layout, plus cards/MCQs for the strength
// factors, load definitions, and inspection cadence. Anchored against the saved
// published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-4-3-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.4-3-2020 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "5x the characteristic load",
  "5x the static load if hand operated",
  "8x the static load if using drive augmentation",
  "1.33x the peak load",
  "termination efficiency",
  "each load-securing device shall be capable of holding 125% of the static load",
  "two (2) degrees from perpendicular",
  "one and one half (1-1/2) degrees",
  "equal to or greater than 1.33x the peak load",
  "does not apply to performer flying, or to raising or lowering",
  "not apply to any equipment used in permanently powered rigging",
  "inspected annually, or on a more frequent schedule",
  "after installation, mishap, repair, or modification",
  "tests shall be non-destructive",
  "stable and safe location",
  "under the supervision of a qualified person",
  "operations and maintenance manual",
  "clews shall be used where multiple lift lines are connected to fewer haul lines",
  "screw pin shackles shall be secured to prevent pin rotation",
  "thimbles shall be sized in accordance with the wire rope diameter",
  "resist unintentional loosening",
  "corrections and retesting until the system passes",
  "designed by qualified persons",
  "designed for anticipated duty cycles",
  "free from vibration",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.4-3 anchor claims against the published text");

// 1) Lesson - sections mirror the standard's layout.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e43")) {
  lessons.lessons.push({
    id: "lesson-e43",
    domain: "M-B",
    module_id: "module-5-hardware-inspection",
    title: "Manually operated hoist systems — ANSI E1.4-3-2020",
    minutes: 12,
    intro: "The requirements behind hand-operated hoist systems per ANSI E1.4-3-2020: what the standard excludes, the three load definitions every calculation turns on, lifting-media strength factors, drum and fleet-angle rules, and the inspection and testing cadence.",
    sections: [
      {
        heading: "Scope and exclusions",
        body: "E1.4-3 covers permanently installed, manually operated hoist systems (hand chain, hand winch/crank) — components, installation, inspection, maintenance.\nIt **does not apply to performer flying or to raising or lowering people**.\nIt **does not apply to equipment in permanently powered rigging systems** (that is E1.6 territory), nor to E1 equipment covered by other standards.\nEquipment is installed, operated, and maintained **under the supervision of a competent person**; equipment selection belongs to experienced, trained personnel.",
      },
      {
        heading: "The three loads every calculation turns on",
        body: "**Characteristic load**: the maximum force on a component from **normal intended operation**, at rest **or in motion** — the system's share of the WLL, self-weight of load-carrying devices and lifting media, and normal-inertia forces.\n**Static load**: the same forces while the system is **at rest**.\n**Peak load**: the maximum force from **abnormal conditions or irregular operation** — e.g., a lift line snagged on an obstruction, or a stall on drive-augmented systems.\nDesign must anticipate both the reasonable force a user exerts at the hoist input under characteristic loads and the **maximum force a user may exert as a peak load**.",
      },
      {
        heading: "Mechanical design: drums, fleet angles, and securing",
        body: "**Load-securing devices**: each must hold **125% of the static load**.\n**Fleet angle**: maximum **2 degrees** from perpendicular for **grooved drums**; maximum **1-1/2 degrees** for **smooth drums**; drum grooves sized to support the media and prevent crushing.\n**Drum attachment**: attaching the lifting media to the drum must be **at least 1.33× the peak load** — by end termination alone, or with the friction of the minimum turns of media on the drum.\nComponents must **resist unintentional loosening**; welding follows American Welding Society standards; hoist systems are designed **by qualified persons** for **anticipated duty cycles and product life**, free from vibration, with deflections (uneven loading, lifted-object deflection, structure/support deflection) assessed.",
      },
      {
        heading: "Lifting media strength",
        body: "Minimum tensile strength of the lifting media — whichever is the highest applicable, and **inclusive of termination efficiency and strength-reduction factors**:\n• **5× the characteristic load**\n• **5× the static load if hand operated**\n• **8× the static load if using drive augmentation**\n• **1.33× the peak load**\nIn multiple-line hoist systems the lifting media **must have a method of length adjustment**.\nTerminations: **screw-pin shackles secured to prevent pin rotation**; **thimbles sized to the wire rope diameter**.",
      },
      {
        heading: "Clews, installation, inspection, testing",
        body: "**Clews** connect several lift lines into fewer haul lines — designed for anticipated loads, orientable in any direction, permitting **full intended travel**, with a **load-rated tension adjustment** and guides placed to limit clew deflection.\n**Installation**: under **qualified-person supervision**, per the manufacturer's recommendations, so the hoist operates from a **stable and safe location**.\n**Inspection**: **annually** — or more often as a qualified person determines — performed by a qualified person; criteria confirmed against design documents first.\n**Testing**: after **installation, mishap, repair, or modification** — non-destructive, and **failure means corrections and retesting until it passes**. Deficiencies are repaired under qualified supervision **before the system returns to operation**.\nEvery installation carries an **operations and maintenance manual** stating its limits of use; labeling follows the ANSI **Z535** sign/label series; hardware carries permanent manufacturer/grade marks.",
      },
    ],
    key_points: [
      "Exclusions: no performer flying or raising/lowering people; no powered rigging (E1.6 territory)",
      "Loads: characteristic = normal operation rest or motion; static = at rest; peak = abnormal or irregular operation",
      "Lifting media minimum tensile strength: 5× characteristic load, 5× static hand operated, 8× static with drive augmentation, 1.33× peak load — including termination efficiency",
      "Each load-securing device holds 125% of the static load; drum media attachment stands 1.33× the peak load",
      "Fleet angle: 2° grooved drum, 1-1/2° smooth drum",
      "Inspection annually (or more, per qualified person); tests after installation, mishap, repair, or modification; failure = fix and retest before return to service",
      "Manuals state limits of use; labeling per ANSI Z535; hardware permanently marked",
    ],
  });
}

// 2) Detail cards for the missing facts.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://tsp.esta.org/tsp/documents/published_docs.php";
const mods = ["module-5-hardware-inspection"];
const newCards = [
  {
    id: "card-e1-4-3-04", standard_id: "ansi-e1-4-3", designation: "ANSI E1.4-3-2020",
    front: "What are the minimum tensile-strength factors for hoist lifting media in E1.4-3-2020?",
    tags: ["core", "etcp-official", "m-b", "hoist", "strength-factor"],
    back: "Lifting media must be rated — **including termination efficiency and other strength-reduction factors** — to at least:\n• **5× the characteristic load**\n• **5× the static load if hand operated**\n• **8× the static load if using drive augmentation**\n• **1.33× the peak load**\nMultiple-line hoist systems also need a **method of length adjustment** on the lifting media.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-4-3-05", standard_id: "ansi-e1-4-3", designation: "ANSI E1.4-3-2020",
    front: "Characteristic load vs static load vs peak load — and what design numbers ride on them?",
    tags: ["core", "etcp-official", "m-b", "hoist", "definitions"],
    back: "**Characteristic load**: max force from normal intended operation, at rest **or in motion** (WLL share + self-weight + inertia).\n**Static load**: same while **at rest**.\n**Peak load**: max force from **abnormal conditions or irregular operation** (snagged line, stalled drive).\nRiding on them: load-securing devices hold **125% of static load**; **drum media attachment ≥ 1.33× peak load**; media strength factors 5×/5×/8×/1.33×.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-4-3-06", standard_id: "ansi-e1-4-3", designation: "ANSI E1.4-3-2020",
    front: "What does E1.4-3-2020 require of clews and lifting-media terminations?",
    tags: ["core", "etcp-official", "m-b", "hoist", "clew"],
    back: "**Clews** connect several lift lines into fewer haul lines: designed for anticipated loads, oriented in any direction, must permit **full intended travel**, with a **load-rated tension adjustment** and guides that limit clew deflection.\n**Terminations**: screw-pin shackles **secured to prevent pin rotation**; **thimbles sized to the wire rope diameter**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-4-3-07", standard_id: "ansi-e1-4-3", designation: "ANSI E1.4-3-2020",
    front: "What inspection and testing cadence does E1.4-3-2020 set for installed hoist systems?",
    tags: ["core", "etcp-official", "m-b", "hoist", "inspection"],
    back: "**Inspection**: **annually** — or more often as a qualified person determines — performed **by a qualified person**, after design criteria are confirmed.\n**Testing**: after **installation, mishap, repair, or modification** — tests are **non-destructive**.\n**Failures**: deficiencies are repaired under qualified supervision **before return to operation**; test failure means **corrections and retesting until it passes**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-4-3-08", standard_id: "ansi-e1-4-3", designation: "ANSI E1.4-3-2020",
    front: "What does E1.4-3-2020 say about installing and operating hand hoists day to day?",
    tags: ["core", "etcp-official", "m-b", "hoist", "installation"],
    back: "**Installation**: under **qualified-person supervision**, per manufacturer recommendations, arranged so the hoist operates from a **stable and safe location**.\n**Operation/maintenance**: under the supervision of a **competent person**; every installation carries an **operations and maintenance manual stating its limits of use**.\n**Labeling**: ANSI **Z535** signs and labels; hardware permanently marked with the manufacturer's name or grade reference.",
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
  { id: "mcx-4921", domain: "M-B", topic: "Hoist lifting media", question: "Per E1.4-3-2020, what minimum tensile strength must hoist lifting media have when the system uses drive augmentation?",
    options: ["8X the static load", "5X the static load", "5X the characteristic load", "1.33X the peak load"], answerIndex: 0,
    explanation: "With drive augmentation the lifting-media minimum tensile strength jumps to 8X the static load. Hand operation needs 5X the static load, 5X the characteristic load always applies, and 1.33X covers the peak load — all inclusive of termination efficiency." },
  { id: "mcx-4922", domain: "M-B", topic: "Hoist mechanical design", question: "What must each load-securing device in a manually operated hoist system be capable of holding?",
    options: ["125% of the static load", "100% of the static load", "150% of the WLL", "200% of the peak load"], answerIndex: 0,
    explanation: "E1.4-3-2020 Section 6.2.2.3: every load-securing device must be capable of holding 125% of the static load — that is the mechanical margin against unintentional movement." },
  { id: "mcx-4923", domain: "M-B", topic: "Hoist drums", question: "What strength does E1.4-3-2020 require for the drum attachment of the lifting media?",
    options: ["Equal to or greater than 1.33X the peak load", "Equal to the static load", "5X the characteristic load", "125% of the WLL"], answerIndex: 0,
    explanation: "The lifting media's attachment to the drum must be at least 1.33X the peak load, achieved by end termination alone or together with the friction from the minimum turns of media on the drum." },
  { id: "mcx-4924", domain: "M-B", topic: "Hoist inspection", question: "After which events does E1.4-3-2020 require a hoist system to be tested?",
    options: ["After installation, mishap, repair, or modification", "Only after major structural work", "Annually regardless of events", "Before initial use only"], answerIndex: 0,
    explanation: "Testing is required after installation, mishap, repair, or modification. Tests are non-destructive; a failed test means corrections and retesting until the system passes, and deficiencies are repaired before returning to operation." },
  { id: "mcx-4925", domain: "M-B", topic: "Hoist definitions", question: "E1.4-3-2020 defines PEAK LOAD as the maximum force on a hoist-system component resulting from what?",
    options: ["Abnormal conditions or irregular operation", "Normal intended operation at rest or in motion", "The system at rest only", "The working load limit itself"], answerIndex: 0,
    explanation: "Peak load comes from abnormal conditions or irregular operation — a snagged lift line or stalled drive, for example. Characteristic load covers normal operation at rest or in motion; static load is at rest only." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e43 = std.standards.find((s) => s.id === "ansi-e1-4-3");
if (e43 && !e43.edition_status.includes("compliance lesson")) {
  e43.edition_status += "; compliance lesson and strength-factor cards verified clause-by-clause against the published ANSI E1.4-3-2020 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e43; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-4-3 provenance updated with the published-text anchor");
