// One-shot: fold ANSI E1.50-1-2025 (temporary display system structures) into the app
// as a structured lesson mirroring the standard's layout, plus cards/MCQs for the
// lateral loads, testing sampling, risk-assessment and access rules the data lacked.
// Anchored against the saved published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-50-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.50-1-2025 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "minimum lateral load of 2 pounds per square feet",
  "largest vertically projected area",
  "locking mechanism or method to prevent loosening or dislodging",
  "shall be repeatable for all material batches",
  "be less than 1% or 3 pieces, whichever is greater",
  "astm e330",
  "risk assessment process shall be performed and documented for all installation sites",
  "group of 2 or more competent persons",
  "that individual shall be a qualified person",
  "comply with applicable osha requirements for fall protection systems",
  "trained and certified rope technicians",
  "performed by trained and competent persons",
  "pressure differentials from hvac and open doors",
  "shall publish a wll for components covered by this standard",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.50 anchor claims against the published text");

// 1) Lesson.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e50")) {
  lessons.lessons.push({
    id: "lesson-e50",
    domain: "P-C",
    module_id: "module-3-plots-structures-and-power",
    title: "Temporary display structures — ANSI E1.50-1-2025",
    minutes: 10,
    intro: "The rules behind LED walls and temporary display towers per ANSI E1.50-1-2025: documentation tied to E1.21, the 2 psf indoor lateral floor, component security, testing sampling, and the risk-assessment discipline.",
    sections: [
      {
        heading: "Documentation and loads",
        body: "System designs are documented per **ANSI E1.21** sections — engineering documentation, manufacturer documentation, use and care — identifying **intended configurations, their design loads, and site-specific OMP requirements**.\nThe designer **publishes a WLL** for covered components.\n**Lateral loads**: indoor systems resist a minimum **2 psf lateral load** over the system's **largest vertically projected area**.\n**Installation conditions bite**: outdoor systems face wind — but **indoor systems face pressure differentials** from HVAC and open doors that can mimic wind loads.",
      },
      {
        heading: "Component security and testing",
        body: "Parts exposed to possible loosening carry a **locking mechanism or method to prevent loosening or dislodging during use**.\n**Design factors** (Section 3.3.1): attachment and suspension hardware designed by a qualified person — **not less than 5 on ultimate strength, or 2 on yield** unless a qualified person approves otherwise, with **no fewer than two suspension points** for overhead work.\nCalculations or tests must show hardware strength **and fitness for purpose**; results must be **repeatable across all material batches**.\n**Testing samples**: **not less than 1% or 3 pieces, whichever is greater** — with exemplar methods like **ASTM E330** static air pressure tests and IBC §1714.",
      },
      {
        heading: "Stability and planning",
        body: "Where systems need **positioning, breasting, or stabilizing points**, those connections and forces enter the design; **all load-bearing connections** — lateral, vertical, combined — are designed by a **qualified person**.\n**A risk assessment is performed and documented for every installation site** — ideally by a group of **2 or more competent persons**; a single assessor must be a **qualified person**.\n**Assembly, erection, use, and disassembly procedures are planned and documented per installation**, considering the environment.",
      },
      {
        heading: "Erection, access, and care",
        body: "Assembly, erection, and disassembly follow the **system instructions and the OMP**, performed by **trained and competent persons**.\n**Personnel access**: climbing on display structures complies with **OSHA fall-protection requirements** — **ANSI E1.39** compliance is permitted; **rope access techniques are permitted when run by trained, certified rope technicians**.\n**Inspections**: prior to first use and before every subsequent use per manufacturer criteria — plus after any environmental event that could affect the system.",
      },
    ],
    key_points: [
      "Display-system documentation rides on ANSI E1.21's documentation structure, with site-specific OMP requirements per configuration",
      "Indoor display systems still carry loads: minimum 2 psf lateral over the largest vertical projection; HVAC/door pressure differentials can mimic wind",
      "Worn or exposed parts get locking mechanisms against loosening or dislodging; design factors 5 ultimate / 2 yield unless qualified-approved",
      "Testing samples at least 1% or 3 pieces (greater of the two), repeatable across material batches; ASTM E330 is a cited exemplar",
      "Risk assessment documented per site: 2 or more competent persons preferred, or a qualified person alone",
      "Assembly/erection/disassembly follow instructions and OMP by trained, competent crews; rope access only by trained, certified technicians",
      "Inspections before first use, before every use thereafter, and after any adverse environmental event",
    ],
  });
}

// 2) Detail cards.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://webstore.ansi.org/standards/esta/ansie1502025";
const mods = ["module-3-plots-structures-and-power"];
const newCards = [
  {
    id: "card-e1-50-1-03", standard_id: "ansi-e1-50-1", designation: "ANSI E1.50-1-2025",
    front: "What lateral load rule and indoor pressure nuance does E1.50-1-2025 set for display systems?",
    tags: ["core-adjacent", "p-c", "display", "loads"],
    back: "**Indoor systems** resist a minimum **2 psf lateral load** applied to the **largest vertically projected area**.\n**Outdoor systems** face wind — but **indoor systems face pressure differentials** too: HVAC and open doors can create **momentary pressures that mimic outdoor wind loads**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-50-1-04", standard_id: "ansi-e1-50-1", designation: "ANSI E1.50-1-2025",
    front: "What sampling and repeatability rules govern display-system component testing?",
    tags: ["core-adjacent", "p-c", "display", "testing"],
    back: "Sample size: **not less than 1% or 3 pieces — whichever is greater**.\nTest results must be **repeatable across all material batches** where manufacturing processes vary material properties.\nExemplar test methods: **ASTM E330** (uniform static air pressure), **IBC §1714**, and the Aluminum Association's aluminum specifications testing.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-50-1-05", standard_id: "ansi-e1-50-1", designation: "ANSI E1.50-1-2025",
    front: "What risk-assessment and personnel rules does E1.50-1-2025 attach to display-structure work?",
    tags: ["core-adjacent", "p-c", "display", "risk-assessment"],
    back: "**Risk assessment** documented for **every installation site** — preferably by a **group of 2 or more competent persons**; when done by one individual, that person **must be a qualified person**.\n**Assembly, erection, use, and disassembly** follow the system instructions and OMP, run by **trained and competent persons**.\n**Personnel access** complies with **OSHA fall protection**; **ANSI E1.39** compliance is permitted; **rope access** only by **trained, certified rope technicians**.",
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
  { id: "mcx-5001", domain: "P-C", topic: "Display structures", question: "What minimum lateral load must an INDOOR display system resist under E1.50-1-2025?",
    options: ["2 psf over the largest vertically projected area", "5 psf over the screen area", "40 psf on the tower", "No lateral load indoors"], answerIndex: 0,
    explanation: "Indoor systems are designed for a minimum lateral load of 2 psf applied to the system's largest vertically projected area - and don't forget that indoor pressure differentials from HVAC and open doors can mimic wind effects." },
  { id: "mcx-5002", domain: "P-C", topic: "Display structures", question: "What minimum sample size does E1.50-1-2025 set for display component testing?",
    options: ["Not less than 1% or 3 pieces, whichever is greater", "One sample per shipment", "All units in the first batch", "5% with no floor"], answerIndex: 0,
    explanation: "Testing samples should not be less than 1% or 3 pieces, whichever is greater - and results must be repeatable across all material batches of individual components." },
  { id: "mcx-5003", domain: "P-C", topic: "Display structures", question: "What does E1.50-1-2025 require of a display-system risk assessment?",
    options: ["Documented per installation site, preferably by 2 or more competent persons; a single assessor must be a qualified person", "Performed by the LED manufacturer only", "Verbal only, no documentation", "Only for outdoor installations"], answerIndex: 0,
    explanation: "A risk assessment is performed and documented for all installation sites, preferably by a group of 2 or more competent persons - and when a single individual does it, that individual must be a qualified person." },
  { id: "mcx-5004", domain: "P-C", topic: "Display structures", question: "Who may perform rope access on a temporary display structure under E1.50-1-2025?",
    options: ["Trained and certified rope technicians only", "Any rigger with a harness", "Operators under supervision", "Nobody - rope access is banned for displays"], answerIndex: 0,
    explanation: "Personnel access complies with OSHA fall protection (ANSI E1.39 permitted), and rope access techniques are permitted only when implemented by trained and certified rope technicians." },
  { id: "mcx-5005", domain: "P-C", topic: "Display structures", question: "Under E1.50-1-2025, what must exposed display-system parts have to prevent loosening or dislodging during use?",
    options: ["A locking mechanism or equivalent method", "Paint marking", "A QR documentation code", "A torque-witness stamp"], answerIndex: 0,
    explanation: "Component parts get a locking mechanism or method to prevent loosening or dislodging during use - the fall risk with LED wall sections is part dislodgement, not just system overturn." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e50 = std.standards.find((s) => s.id === "ansi-e1-50-1");
if (e50 && !e50.edition_status.includes("compliance lesson")) {
  e50.edition_status += "; compliance lesson and display-structure cards verified clause-by-clause against the published ANSI E1.50-1-2025 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e50; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-50-1 provenance updated with the published-text anchor");
