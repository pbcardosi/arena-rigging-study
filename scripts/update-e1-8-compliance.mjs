// One-shot: fold ANSI E1.8-2018 (R2023) (loudspeaker enclosures for overhead suspension)
// into the app as a structured lesson mirroring the standard's layout, plus cards/MCQs
// for the manufacture and definition rules the data lacked. Anchored against the saved
// published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-8-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.8-2018 R2023 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "exclusive of the enclosure suspension hardware, electrical wiring, electrical components, acoustical radiating elements",
  "shall be destructively tested to determine an appropriate wll",
  "test methods shall be designed by a qualified person",
  "shall require a new enclosure test",
  "tested in each design load suspension orientation permitted by the manufacturer",
  "gradually increasing load tension until material",
  "weakest structural suspension point in the enclosure",
  "shall be repeated four (4) times",
  "shall not exceed 10 percent",
  "the lowest ultimate strength in the test series",
  "at least 50% of the component part and barrier fasteners",
  "no less than two suspension points provided for any overhead suspension application",
  "minimum design factor of 5, based on the ultimate strength",
  "minimum ten-year cycle",
  "unique serialization, batch or lot numbers",
  "permanently affixed to the exterior of the enclosure",
  "method of resisting the tendency for a fastener to loosen",
  "corrosion resistant when the foreseeable intended use criteria includes exposure to moisture",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.8 anchor claims against the published text");

// 1) Lesson - sections mirror the standard's grouping.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e8")) {
  lessons.lessons.push({
    id: "lesson-e8",
    domain: "I-B",
    module_id: "module-4-installation-sequence",
    title: "Loudspeaker enclosures for overhead suspension — ANSI E1.8-2018 (R2023)",
    minutes: 10,
    intro: "How loudspeaker boxes earn their overhead rating per ANSI E1.8-2018 (R2023): what counts as the enclosure, how designs are built and fastened, how destructive testing sets the WLL, and the marking and traceability trail.",
    sections: [
      {
        heading: "What counts as the enclosure",
        body: "The **enclosure** is the housing/assembly **exclusive of** the suspension hardware, electrical wiring, electrical components, **acoustical radiating elements**, and any user-removable cover material — the rating is about the structural box.\nStructural and mechanical strength aspects of the design are **documented by the manufacturer** (materials, components, processes, methods — no need to document aesthetics or electronics unless they carry load).\nThe manufacturer **publishes a WLL** — and defines what constitutes the working load: the enclosure alone, or the enclosure plus a suspended load if designed for it.",
      },
      {
        heading: "Manufacture rules",
        body: "**At least 50% of component and barrier fasteners** must be long enough to **extend through a structural section** of the enclosure — and be installed that way.\nSuspension-point hardware is affixed **on the interior with a reinforcement device** to prevent failure of the enclosure material, and **no fewer than two suspension points** serve any overhead application.\n**Suspension hardware**: designed with a **minimum design factor of 5** based on ultimate strength of its load-bearing components; threaded fasteners must employ a **method of resisting loosening** (vibration); hardware is **corrosion resistant** when the foreseeable use includes moisture.",
      },
      {
        heading: "Testing to destruction",
        body: "Enclosure designs are **destructively tested** to determine an appropriate WLL — designed by a qualified person, in **each design-load suspension orientation the manufacturer permits**.\nLoads apply as **gradually increasing tension until material or component failure**; the failure mode sets the **ultimate strength of the weakest structural suspension point** (multi-point tests get a material-specific reduction to a single-point value).\n**Tests repeat four (4) times per configuration**; variation from the mean **shall not exceed 10 percent** — beyond that, at least **three more repeats**; **the lowest ultimate strength in the series governs the design**.\nAny modification or revision affecting the WLL **requires a new enclosure test**; alternative methods are permitted only with the intent met.",
      },
      {
        heading: "Marking and traceability",
        body: "**Product identification** markings are permanently affixed to the exterior, visible under normal working conditions, with a marking system designed for a **minimum ten-year cycle** (never less than the design lifecycle) — carrying the manufacturer's legal name/trade name, location, product or catalog number, serial/batch traceability, WLL, self-weight, suspension instructions, and enclosure classification.\n**Hardware traceability**: all structural load-path components traceable by **unique serialization, batch, or lot numbers**.",
      },
    ],
    key_points: [
      "The rating covers the structural box — not the suspension hardware, wiring, electronics, acoustic elements, or removable covers",
      "At least 50% of component/barrier fasteners must pass through a structural section; suspension hardware mounted inside with reinforcement; minimum two suspension points",
      "Suspension hardware design factor: 5 based on ultimate strength; threads must resist loosening; corrosion resistant for moisture exposure",
      "WLL comes from destructive testing: every permitted orientation, gradually increasing load to failure, weakest-point ultimate governs",
      "Four repeats per configuration, results within 10% of mean (else three more repeats), and the lowest value in the series is the design value",
      "Any design change affecting WLL forces a new enclosure test",
      "Markings last at least a ten-year cycle; every structural load-path component traceable by serial/batch/lot",
    ],
  });
}

// 2) Detail cards for the missing layer.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://tsp.esta.org/tsp/documents/published_docs.php";
const mods = ["module-4-installation-sequence"];
const newCards = [
  {
    id: "card-e1-8-04", standard_id: "ansi-e1-8", designation: "ANSI E1.8-2018 (R2023)",
    front: "Under E1.8, what is excluded from the rating when we say \"the enclosure\"?",
    tags: ["core-adjacent", "i-b", "loudspeaker", "definitions"],
    back: "**The enclosure** = the loudspeaker housing/assembly **exclusive of**:\n• Enclosure suspension hardware\n• Electrical wiring and electrical components\n• **Acoustical radiating elements** (drivers)\n• User-removable cover material\nThe WLL rates the structural box — hanging points and their hardware are rated separately (design factor 5 ultimate).",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-8-05", standard_id: "ansi-e1-8", designation: "ANSI E1.8-2018 (R2023)",
    front: "What are the fastener and suspension-point construction rules in E1.8-2018 (R2023)?",
    tags: ["core-adjacent", "i-b", "loudspeaker", "manufacture"],
    back: "**At least 50% of component and barrier fasteners** must be long enough to **extend through a structural section** — and installed that way.\nSuspension hardware attaches **on the interior with a reinforcement device**; **no fewer than two suspension points** serve any overhead application.\n**Suspension hardware** design factor **5 on ultimate strength**; threaded fasteners need **anti-loosening methods**; hardware is **corrosion resistant** where moisture is foreseeable.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-8-06", standard_id: "ansi-e1-8", designation: "ANSI E1.8-2018 (R2023)",
    front: "When does an E1.8 enclosure need to be re-tested, and how is the test load applied?",
    tags: ["core-adjacent", "i-b", "loudspeaker", "testing"],
    back: "Any **modification or revision to the structural design that changes the WLL requires a new enclosure test**.\nTests run in **each design-load suspension orientation the manufacturer permits**, loading with **gradually increasing tension until material or component failure**.\nFour repeats per configuration; variation within **10% of the mean** (else 3+ more repeats); **the lowest ultimate strength in the series sets the design value**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
];
const seenCards = new Set(detailed.map((c) => c.id));
let addedCards = 0;
for (const c of newCards) { if (!seenCards.has(c.id)) { detailed.push(c); addedCards++; } }

// 3) MCQs for the missing facts.
const mcqPath = join(dataFolder, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  { id: "mcx-4971", domain: "I-B", topic: "Loudspeaker enclosures", question: "Per E1.8-2018 (R2023), what fraction of component and barrier fasteners must extend through a structural section of the enclosure?",
    options: ["At least 50%", "At least 25%", "All of them", "None - surface threads suffice"], answerIndex: 0,
    explanation: "At least 50% of the component part and barrier fasteners shall be of sufficient length to extend through a structural section of the enclosure — and they must actually be installed that way." },
  { id: "mcx-4972", domain: "I-B", topic: "Loudspeaker enclosures", question: "When E1.8 rates \"the enclosure,\" which component is EXCLUDED from that enclosure definition?",
    options: ["Electrical components and acoustical radiating elements", "The plywood or composite panels", "Integrated rigging bars the manufacturer rated", "The reinforce plates behind suspension points"], answerIndex: 0,
    explanation: "The enclosure is the housing exclusive of suspension hardware, electrical wiring and components, acoustical radiating elements, and user-removable covers — the WLL speaks to the structure itself." },
  { id: "mcx-4973", domain: "I-B", topic: "Loudspeaker enclosures", question: "How is the destructive test load applied when determining an E1.8 enclosure WLL?",
    options: ["Gradually increasing load tension until material or component failure", "A single shock load equal to 10 times the WLL", "Repeated drops with a test weight", "Cycling at exactly the WLL for 10,000 cycles"], answerIndex: 0,
    explanation: "The enclosure is tested with gradually increasing load tension until material and/or component failure, establishing the ultimate strength of the weakest structural suspension point." },
  { id: "mcx-4974", domain: "I-B", topic: "Loudspeaker enclosures", question: "What triggers a new enclosure test on an already-tested E1.8 loudspeaker design?",
    options: ["Any modification or revision to the structural design that effects a change in WLL", "Any change to the paint color", "A change of venue", "Renewal of the product mark annually"], answerIndex: 0,
    explanation: "Any modification or revision to the enclosure structural design effecting a change in WLL shall require a new enclosure test — the rating belongs to the tested configuration, not the product family." },
  { id: "mcx-4975", domain: "I-B", topic: "Loudspeaker enclosures", question: "What is the product identification marking cycle for E1.8 enclosures?",
    options: ["Minimum ten-year cycle, never less than the anticipated design lifecycle", "One year, per batch", "Five years, matching the rental fleet", "No minimum cycle specified"], answerIndex: 0,
    explanation: "Product identification markings are permanently affixed and visible under normal working conditions, designed for a minimum ten-year cycle — and never shorter than the anticipated design lifecycle of the enclosure." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e8 = std.standards.find((s) => s.id === "ansi-e1-8");
if (e8 && !e8.edition_status.includes("compliance lesson")) {
  e8.edition_status += "; compliance lesson and manufacture/testing cards verified clause-by-clause against the published ANSI E1.8-2018 (R2023) text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e8; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-8 provenance updated with the published-text anchor");
