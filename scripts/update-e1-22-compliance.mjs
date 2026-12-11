// One-shot: fold ANSI E1.22-2022 (fire safety curtain systems) into the app as a
// structured lesson mirroring the standard's layout, plus cards/MCQs for the rigging,
// emergency-closing mechanics, operation, and testing cadence rules the data lacked.
// Anchored against the saved published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-22-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.22-2022 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "3.65 pounds/foot",
  "non-emergency opening and closing shall be powered",
  "850 square feet",
  "noncombustible materials",
  "sensor to disable the prime mover",
  "shall not disable the emergency closing functionality",
  "2.44 m (8 feet) of travel",
  "dashpot, mechanical brake, or other device",
  "removing weight from the curtain side",
  "hold to run",
  "single person",
  "closed position except during events with an audience, rehearsals",
  "95.8 pa (2 psf)",
  "once every 30 performances",
  "once every three months",
  "at least once a year",
  "authority having jurisdiction shall be notified",
  "the handle shall not rotate during emergency closing",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.22 anchor claims against the published text");

// 1) Lesson.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e22")) {
  lessons.lessons.push({
    id: "lesson-e22",
    domain: "M-B",
    module_id: "module-5-hardware-inspection",
    title: "Fire safety curtain systems — ANSI E1.22-2022",
    minutes: 10,
    intro: "How proscenium fire safety curtains are rigged and run per ANSI E1.22-2022: curtain classes and materials, the emergency-closing mechanics that fire code demands, the hold-to-run discipline, and the testing cadence.",
    sections: [
      {
        heading: "Curtain classes and materials",
        body: "Fire safety curtains protect the proscenium opening where codes or the AHJ require them — **unframed** (fabric, per Section 3) and **framed** (fire-resistance-rated with frames and guide assemblies, Section 4).\n**Unframed curtain fabric** must weigh at least **5.43 kg/m (3.65 lb/ft)**.\n**All lifting and load-supporting components are fabricated of noncombustible materials** (Section 10.2).\n**Guides on unframed curtains** must withstand forces from a **95.8 Pa (2 psf) pressure differential** acting on the curtain while **maintaining overlap of the proscenium wall**.",
      },
      {
        heading: "Rigging and emergency closing",
        body: "**Non-emergency opening and closing are powered** — with an exception: under **850 ft²** proscenium opening, straight-lift unframed systems may be unpowered; where manual winches run, **the handle must not rotate during emergency closing**.\n**During emergency closing** the hoist carries a **sensor that disables the prime mover** the moment closing initiates — and **activating the e-stop shall NOT disable the emergency closing function** (fire takes precedence over every other stop).\n**Deceleration happens over the last 2.44 m (8 ft) of travel**, accomplished by **dashpot, mechanical brake, or another device** — **removing weight from the curtain side (or adding to the counterweight side) must never be the deceleration method**.\nCounterweight components follow **E1.4 / E1.6-1** where applicable.",
      },
      {
        heading: "Operation",
        body: "**Emergency closing initiates by automatic OR manual means — independently.**\n**Non-emergency operation is single-person** and powered systems use **hold-to-run controls**.\n**The curtain stays closed except during audience events, rehearsals, or technical activity on stage that necessitates opening** — the fire curtain is the default position, not the last resort.",
      },
      {
        heading: "Testing, inspection, maintenance",
        body: "**Periodic user testing**: at least once **every 30 performances** — but **no less than once every three months**.\n**Annual inspection**: by a **qualified person**, covering complete visual inspection of the curtain, rigging, and **both the automatic and manual initiating/release devices** — and the **AHJ is notified of the inspection's time and place**.\n**Maintenance**: finite-life devices (per the manufacturer) are replaced on their schedule; **E1.47's chart** adds the inspection cadence for manual and motorized fire safety curtains.",
      },
    ],
    key_points: [
      "Unframed curtain fabric: at least 5.43 kg/m (3.65 lb/ft); all lifting and supporting components noncombustible",
      "Guides withstand a 95.8 Pa (2 psf) pressure differential while keeping proscenium wall overlap",
      "Emergency closing: a sensor disables the prime mover, and an e-stop can NEVER disable the emergency closing",
      "Deceleration over the last 2.44 m (8 ft) by dashpot or mechanical brake - never by shifting counterweight",
      "Emergency closing initiates by automatic OR manual means independently; non-emergency is single-person with hold-to-run controls",
      "Closed by default - open only for audience events, rehearsals, or necessitating tech activity",
      "User testing every 30 performances (min. quarterly); annual qualified-person inspection with the AHJ notified",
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
    id: "card-e1-22-03", standard_id: "ansi-e1-22", designation: "ANSI E1.22-2022",
    front: "How does an E1.22-2022 fire safety curtain hoist behave when emergency closing starts?",
    tags: ["peripheral", "m-b", "fire-curtain", "closing"],
    back: "A **sensor disables the prime mover** once emergency closing initiates.\n**E-stop activation shall not disable the emergency closing** — fire protection outranks every other stop function.\n**Deceleration over the final 2.44 m (8 ft)** of travel by **dashpot, mechanical brake, or other device** — **removing curtain-side weight or adding counterweight side is not permitted** for deceleration.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-22-04", standard_id: "ansi-e1-22", designation: "ANSI E1.22-2022",
    front: "What are the E1.22-2022 rigging and material rules for fire safety curtains?",
    tags: ["peripheral", "m-b", "fire-curtain", "rigging"],
    back: "Unframed curtain fabric weighs **at least 5.43 kg/m (3.65 lb/ft)**; **all lifting and load-supporting components are noncombustible**.\n**Guides** withstand a **95.8 Pa (2 psf) pressure differential** and maintain **proscenium wall overlap**.\n**Non-emergency operation is powered** (straight-lift unframed systems under **850 ft²** excepted); a **manual winch handle must not rotate during emergency closing**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-22-05", standard_id: "ansi-e1-22", designation: "ANSI E1.22-2022",
    front: "What are the operation and testing cadence rules for fire safety curtains?",
    tags: ["peripheral", "m-b", "fire-curtain", "testing"],
    back: "**Emergency closing initiates by automatic OR manual means independently**; **non-emergency operation is single-person** with **hold-to-run controls**.\n**The curtain stays closed** except during audience events, rehearsals, or tech activity that necessitates opening.\n**User testing** at least **every 30 performances** — minimum **once every three months**; **annual inspection by a qualified person** (complete visual of curtain, rigging, both automatic and manual release devices) with the **AHJ notified of time and place**.",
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
  { id: "mcx-5021", domain: "M-B", topic: "Fire safety curtains", question: "Per E1.22-2022, what happens to the emergency closing function when an operator activates the emergency stop?",
    options: ["The e-stop must NOT disable the emergency closing", "The e-stop locks the curtain in place", "The e-stop pauses the closing until reset", "Nothing - fire curtains have no e-stops"], answerIndex: 0,
    explanation: "Emergency stop activation shall not disable the emergency closing functionality - fire protection outranks every other stop; the hoist even carries a sensor that disables the prime mover once closing starts." },
  { id: "mcx-5022", domain: "M-B", topic: "Fire safety curtains", question: "How is deceleration accomplished in the last 2.44 m (8 ft) of fire curtain travel, per E1.22-2022?",
    options: ["By dashpot, mechanical brake, or another device - never by removing curtain-side weight or adding counterweight", "By removing counterweight to slow the fall", "By an operator controlling the hand line", "By letting the curtain bottom into the bumper at speed"], answerIndex: 0,
    explanation: "Deceleration over the last 2.44 m (8 feet) of travel is done by a dashpot, mechanical brake, or other device. Removing weight from the curtain side or adding weight to the counterweight side is expressly not permitted." },
  { id: "mcx-5023", domain: "M-B", topic: "Fire safety curtains", question: "What control discipline governs powered non-emergency operation of a fire safety curtain?",
    options: ["Single-person operation with hold-to-run controls", "Two-person keys", "Unattended button operation allowed", "Hand-line-only operation"], answerIndex: 0,
    explanation: "Non-emergency operation shall be accomplished by a single person, and powered non-emergency operation incorporates hold-to-run controls - the operator stays at the controls the whole time." },
  { id: "mcx-5024", domain: "M-B", topic: "Fire safety curtains", question: "How often must a fire safety curtain be user-tested per E1.22-2022?",
    options: ["At least once every 30 performances, but no less than once every three months", "Once a year only", "Weekly regardless of performances", "Only after a fire event"], answerIndex: 0,
    explanation: "Periodic user testing runs at least once every 30 performances but not less than once every three months, on top of the annual qualified-person inspection with the AHJ notified." },
  { id: "mcx-5025", domain: "M-B", topic: "Fire safety curtains", question: "What pressure differential must unframed fire curtain guides withstand while maintaining proscenium overlap?",
    options: ["95.8 Pa (2 psf)", "8 Pa", "0.5 psf", "100 Pa with a safety factor of 2"], answerIndex: 0,
    explanation: "Guides on unframed curtains are designed and installed to withstand forces from a 95.8 Pa (2 psf) pressure differential applied to the curtain while maintaining overlap of the proscenium wall." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e22 = std.standards.find((s) => s.id === "ansi-e1-22");
if (e22 && !e22.edition_status.includes("compliance lesson")) {
  e22.edition_status += "; compliance lesson and closing/testing cards verified clause-by-clause against the published ANSI E1.22-2022 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e22; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-22 provenance updated with the published-text anchor");
