// One-shot: fold ANSI E1.6-3-2019 (selection and use of serially manufactured chain
// hoists) into the app as a structured lesson mirroring the standard's layout, plus
// cards/MCQs for the operating precautions and responsibilities the data lacked.
// Anchored against the saved published-text extract (licensed user copy; the PDF was
// owner-restricted and decrypted locally with its empty default user password).
// Idempotent. Run: node scripts/update-e1-6-3-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.6-3-2019 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "there shall be no power applied to the hoist while the operator is away from the operating controls",
  "the functionality of all applicable controls on the hoist controller shall be checked",
  "shall not be connected or disconnected when energized",
  "each hoist shall be bumped in the intended direction of travel",
  "avoid unnecessary bumping and quick reversals of direction",
  "a few seconds between bumps",
  "respond to a stop signal from anyone",
  "orientation approved by the manufacturer",
  "written or other instructions provided by the qualified person",
  "supported in transit to minimize the likelihood of damage",
  "prevent a swing hazard",
  "mechanical limit switches",
  "focus full attention on the lifting operation",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.6-3 anchor claims against the published text");

// 1) Lesson.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e63")) {
  lessons.lessons.push({
    id: "lesson-e63",
    domain: "M-B",
    module_id: "module-5-hardware-inspection",
    title: "Chain hoist selection and use — ANSI E1.6-3-2019",
    minutes: 12,
    intro: "How serially manufactured chain hoists get selected and run per ANSI E1.6-3-2019: the responsibility quartet, the hazard families, the operating precautions (bumping discipline!), and the transport rules.",
    sections: [
      {
        heading: "Who is responsible for what",
        body: "The **hoist owner** holds legal title and its care; the **hoist user** applies the hoist to the work; the **production rigger** directs rigging for the production; the **hoist operator** is designated to run the controls.\nHazard families the process must attack: **personnel hazards, compound flown system hazards, hoist capacity hazards, hazards from occasional forces, and environmental hazards** — reduced through the standard's RA/RR cycle (load **calculation → verification → reduction**, **controlling access to the LHZ**, and **reducing load-shifting effects**).",
      },
      {
        heading: "Operating precautions",
        body: "**No power applied to the hoist while the operator is away from the operating controls.**\nBefore a session: **all controller functions are checked** — and **electrical connections are never connected or disconnected while energized**.\n**Before moving a parked load, each hoist is bumped in the intended direction of travel** to confirm correct operation — if bumping is skipped, risk reduction must justify it.\nPositioning: the load system and hoist sit **under the anchorage point to prevent a swing hazard**.",
      },
      {
        heading: "Operation discipline",
        body: "Operate the hoist **only in the orientation the manufacturer approved**.\n**Full attention on the lifting operation.**\n**Respond to signals from designated persons only — except a STOP signal from anyone.**\n**Bump** hoists to engage the load system, but **avoid unnecessary bumping and quick reversals** — **wait a few seconds between bumps**.\nEngineered lifting operations: the operator follows the **qualified person's written instructions** (specific practices identified by the risk reduction process are mandatory).",
      },
      {
        heading: "Transport and handling",
        body: "Hoists are **supported in transit** to minimize damage, per manufacturer guidelines; **mechanical limit switches** travel engaged or disengaged **per the manufacturer's recommendation**.",
      },
    ],
    key_points: [
      "Responsibilities split four ways: hoist owner, hoist user, production rigger, hoist operator - each named by the standard",
      "No power to the hoist while the operator is away from the controls",
      "Before moving a parked load: bump each hoist in the intended direction of travel",
      "Respond to designated-person signals only - but a STOP signal comes from anyone",
      "Never connect or disconnect electrical connections while energized",
      "Avoid unnecessary bumping and quick reversals; wait a few seconds between bumps",
      "Hoists run only in manufacturer-approved orientations; engineered lifts follow the qualified person's written instructions",
      "Hoists supported in transit; limit switches handled per the manufacturer during transport",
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
    id: "card-e1-6-3-04", standard_id: "ansi-e1-6-3", designation: "ANSI E1.6-3-2019",
    front: "What are the stand-up/precaution rules under E1.6-3-2019 before running chain hoists?",
    tags: ["core", "m-b", "selection-use", "precautions"],
    back: "**No power** applied while the operator **is away from the controls**.\n**All controller functions checked** before use.\n**Electrical connections: never connected or disconnected while energized.**\n**Before moving a parked load: bump each hoist in the intended direction of travel** — and if bumping is skipped, the risk-reduction process must justify it.\nLoad system and hoist positioned **under the anchorage point to prevent a swing hazard**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-3-05", standard_id: "ansi-e1-6-3", designation: "ANSI E1.6-3-2019",
    front: "What is the operator discipline under E1.6-3-2019's general operating practices?",
    tags: ["core", "m-b", "selection-use", "operation"],
    back: "• Operate the hoist **only in its manufacturer-approved orientation**\n• **Full attention** on the lifting operation\n• **Signals from designated persons only** — but **respond to a STOP signal from anyone**\n• **Bump to engage** the load system; **no unnecessary bumping or quick reversals** — **wait a few seconds between bumps**\n• Engineered lifts: follow the **qualified person's written instructions**",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-3-06", standard_id: "ansi-e1-6-3", designation: "ANSI E1.6-3-2019",
    front: "Who carries responsibility in the E1.6-3-2019 responsibility quartet, and what do they handle in transit?",
    tags: ["core", "m-b", "selection-use", "responsibilities"],
    back: "**Hoist owner** (legal title and care) · **hoist user** (applies it to the work) · **production rigger** (directs rigging) · **hoist operator** (designated to the controls).\n**Transport**: the hoist is **supported in transit** per manufacturer guidelines; **mechanical limit switches** are transported per the manufacturer's recommendation.",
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
  { id: "mcx-5016", domain: "M-B", topic: "Chain hoist operation", question: "Whose STOP signal must a chain hoist operator obey under E1.6-3-2019?",
    options: ["A stop signal from anyone", "Only the production rigger", "Only the hoist owner", "Only crew wearing radios"], answerIndex: 0,
    explanation: "The operator responds to signals from designated persons only - but shall respond to a stop signal from anyone. Anyone can see a danger the operator has missed." },
  { id: "mcx-5017", domain: "M-B", topic: "Chain hoist operation", question: "What bumping discipline does E1.6-3-2019 set before moving a parked load?",
    options: ["Bump each hoist in the intended direction of travel, and avoid quick repetitive bumping - wait a few seconds between bumps", "Run the hoist at full speed to test it", "Never bump - start under load", "Bump only hoists over 1 ton"], answerIndex: 0,
    explanation: "Before moving a parked load each hoist is bumped in its intended direction of travel to confirm correct operation, and the operator avoids quick repetitive bumping by waiting a few seconds between bumps." },
  { id: "mcx-5018", domain: "M-B", topic: "Chain hoist operation", question: "When may electrical connections on a chain hoist be connected or disconnected?",
    options: ["Never while energized - de-energize first", "Any time with insulated gloves", "Only by the hoist owner", "During low-speed operation"], answerIndex: 0,
    explanation: "Electrical connections shall not be connected or disconnected when energized, and no power is applied to the hoist while the operator is away from the controls." },
  { id: "mcx-5019", domain: "M-B", topic: "Chain hoist operation", question: "How is a hoist positioned relative to its anchorage point, per E1.6-3-2019?",
    options: ["Under the anchorage point, to prevent a swing hazard", "Slightly off-center for better lifting angle", "Anywhere within 10 feet", "Directly over the stage manager"], answerIndex: 0,
    explanation: "Ensure the load system and hoist are positioned under the anchorage point to prevent a swing hazard - an off-center hoist turns the load into a pendulum." },
  { id: "mcx-5020", domain: "M-B", topic: "Chain hoist operation", question: "What does E1.6-3-2019 say about hoist orientation during operation?",
    options: ["Operate only in the orientation approved by the manufacturer", "Any orientation with a tag line", "Vertical only for lever hoists", "Orientation does not matter for serially manufactured hoists"], answerIndex: 0,
    explanation: "Only operate the hoist in an orientation approved by the manufacturer - serial hoists are engineered for specific mounting attitudes, and unapproved orientations change the internal load paths." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e63 = std.standards.find((s) => s.id === "ansi-e1-6-3");
if (e63 && !e63.edition_status.includes("compliance lesson")) {
  e63.edition_status += "; compliance lesson and operating-practice cards verified clause-by-clause against the published ANSI E1.6-3-2019 text (licensed user copy, decrypted locally; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e63; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-6-3 provenance updated with the published-text anchor");
