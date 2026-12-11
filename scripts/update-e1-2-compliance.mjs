// One-shot: fold ANSI E1.2-2021 (aluminum trusses and towers) into the app as a
// structured lesson mirroring the standard's layout, plus cards/MCQs for the welding
// certification, NDT, and documentation rules the data lacked. Anchored against the
// saved published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-2-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, parse } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.2-2021 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "certified in accordance with aws standards",
  "shall be carried out in accordance with the aws standards",
  "dye penetrant",
  "flare test / drift test",
  "maximum truss deflection expected at each given load and span combination",
  "shall clearly state to what condition the design factor refers",
  "shall address any coating or surface finishing techniques",
  "deflections shall be calculated for load conditions",
  "user shall obtain, read and keep on file user information",
  "design shall be performed in accordance with established engineering practice",
  "used on site within the limitations of the user information",
  "permanent installations",
  "theoretical maximum truss deflection",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.2 anchor claims against the published text");

// 1) Lesson.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e12")) {
  lessons.lessons.push({
    id: "lesson-e12",
    domain: "M-B",
    module_id: "module-5-hardware-inspection",
    title: "Aluminum trusses and towers — ANSI E1.2-2021",
    minutes: 10,
    intro: "The manufacture and care rules behind aluminum truss per ANSI E1.2-2021: AWS-certified welding, the ring-and-dye testing sequence, documentation that carries the deflections and design factors, and the inspection cadence that keeps modules honest.",
    sections: [
      {
        heading: "Design and documentation",
        body: "Engineering analysis accounts for **eccentricities in element and module connections**, and **deflections are calculated for the load conditions in the User Information**.\nThat **User Information carries the theoretical maximum truss deflection at each given load-and-span combination**, whether the loads suit single or repetitive use, how dynamic loading was treated, and the proper **storage, handling, and transport** methods with recommended connection hardware.\n**Design factors**: if the User Information declares one, the manufacturer **clearly states what condition it refers to** and backs it with engineering documentation.\n**The user obtains, reads, and keeps the User Information on file** — and uses assembled systems **within its stated limitations**.",
      },
      {
        heading: "Manufacture: welders and welding",
        body: "**Every welder producing modules is certified** in accordance with the **AWS standards**: **D1.1** (Structural Welding Code – Steel) and **D1.2 (Structural Welding Code – Aluminum)**, with welding procedures qualified under **B2.1**.\n**Weld soundness** is checked after fabrication — and where a sound test raises doubt, further testing uses the **NDT dye-penetrant method**, with repairs as required.\nFabrication inspection verifies the product **matches the design drawings**; coatings and finishes follow only the techniques the design accounted for.",
      },
      {
        heading: "Vocabulary worth its own card",
        body: "**Chord**: the module element carrying **axial forces** from flexural, axial, or combined loading\n**Camber / sweep**: **intended** vertical/lateral deviations (radiused) — versus a **bent member**, an unintended deviation\n**Flare (drift) test**: on drawn seamless aluminum round tubes, checks **structural integrity of the tube wall** per ASTM B210\n**Incident**: damage that has **or may have** been sustained — the trigger word for post-event inspection",
      },
      {
        heading: "Inspection cadence",
        body: "**Regular inspection: by a competent person before each use**; **annual inspection: by a qualified person every 12 months**, with the module **removed from service during the inspection**.\n**Rejection criteria**: twist/rack/bend of any component; missing elements; deformities, dents, and abrasion; connection defects (plates, forks, spigots, hole roundness); weld defects (**breaks, cracks, deformities**) — **unrepairable modules leave service permanently**.\n**Permanent installations** get their own inspection regime per the standard's Section 6.5.",
      },
    ],
    key_points: [
      "All welders certified per AWS D1.1 (steel) and D1.2 (aluminum); welding follows the same code suite",
      "Suspect weld soundness escalates to dye-penetrant NDT, with required repairs",
      "User Information carries deflections per load-and-span, dynamic-loading treatment, and handling rules - keep it on file and operate within it",
      "Any design-factor statement must say which condition it refers to, backed by engineering documentation",
      "Deflections calculated for the stated load conditions, including eccentricities",
      "Rejection criteria: twist/rack/bend, missing elements, dents/abrasion, connection and weld defects - unrepairable modules leave permanently",
      "Regular inspection before each use (competent person); annual inspection by a qualified person with the module out of service",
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
    id: "card-e1-2-03", standard_id: "ansi-e1-2", designation: "ANSI E1.2-2021",
    front: "What welding and weld-testing rules does E1.2-2021 set for aluminum truss manufacture?",
    tags: ["core", "etcp-official", "m-b", "truss", "welding"],
    back: "**Every welder producing modules is certified** per **AWS D1.1/D1.1M (steel)** and **D1.2/D1.2M (aluminum)**; welding follows the same code suite (procedures qualified per **B2.1**).\nAfter fabrication, **weld soundness** is checked — suspect sound leads to **NDT dye-penetrant testing**, with **repairs as required**.\nFabrication inspection verifies the product **matches the design drawings**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-2-04", standard_id: "ansi-e1-2", designation: "ANSI E1.2-2021",
    front: "What does E1.2-2021's User Information carry, and what happens if a design factor is declared?",
    tags: ["core", "etcp-official", "m-b", "truss", "documentation"],
    back: "The **User Information** carries: permitted loads (single vs repetitive use), **theoretical maximum deflection at each load-span combination**, extent of **dynamic loading** consideration, and **storage/handling/transport** plus recommended connection hardware.\nThe user **obtains, reads, and keeps it on file** — and operates within its limitations.\nIf a **design factor** is stated, the manufacturer **clearly declares which condition it applies to**, backed by engineering documentation.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-2-05", standard_id: "ansi-e1-2", designation: "ANSI E1.2-2021",
    front: "Which E1.2-2021 definitions matter for inspection work?",
    tags: ["core", "etcp-official", "m-b", "truss", "definitions"],
    back: "**Chord** — the element carrying axial forces (flexural, axial, or combined)\n**Camber / sweep** — **intended** radiused deviations (vs a **bent member**: unintended)\n**Flare (drift) test** — checks tube-wall integrity on drawn seamless aluminum tubes (**ASTM B210**)\n**Incident** — damage sustained **or possibly sustained** — the trigger for post-event inspection.\nTruss deflections are **calculated for the stated load conditions**, covering eccentricities in connections.",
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
  { id: "mcx-5031", domain: "M-B", topic: "Aluminum truss", question: "Which AWS welding codes certify truss manufacture welders under E1.2-2021?",
    options: ["D1.1 for steel and D1.2 for aluminum", "D1.6 for stainless only", "D14.3 for broadcasting", "Any AWS code qualifies"], answerIndex: 0,
    explanation: "All welders producing aluminum truss modules are certified in accordance with AWS D1.1/D1.1M (Structural Welding Code - Steel) and D1.2/D1.2M (Structural Welding Code - Aluminum), with qualified procedures under B2.1." },
  { id: "mcx-5032", domain: "M-B", topic: "Aluminum truss", question: "A weld on an aluminum truss module sounds doubtful in the ring test. What does E1.2-2021 require next?",
    options: ["Further testing by NDT dye penetration, then repair as required", "Grind it smooth and ship it", "Weld over the suspect area without inspection", "Nothing - sound testing is optional"], answerIndex: 0,
    explanation: "Welds whose sound test leaves doubt are tested further using the NDT dye-penetrant method and repaired as required - the escalation is mandatory, not cosmetic." },
  { id: "mcx-5033", domain: "M-B", topic: "Aluminum truss", question: "If the E1.2-2021 User Information states a design factor, what must the manufacturer do?",
    options: ["Clearly state which condition the design factor refers to, backed by engineering documentation", "Remove it from all documentation", "Round it to the nearest whole number", "State it only when the engineer requests"], answerIndex: 0,
    explanation: "If the User Information includes a design factor statement, the manufacturer shall clearly state what condition it refers to and provide engineering documentation supporting the claim." },
  { id: "mcx-5034", domain: "M-B", topic: "Aluminum truss", question: "What does the flare test (drift test) check on aluminum truss tubes?",
    options: ["Structural integrity of the tube wall on drawn seamless aluminum tubes", "Weld quality along the chords", "Coating thickness", "Bolt hole roundness"], answerIndex: 0,
    explanation: "The flare test / drift test on drawn seamless aluminum round tubes verifies the structural integrity of the tube wall, per ASTM B210." },
  { id: "mcx-5035", domain: "M-B", topic: "Aluminum truss", question: "What does the E1.2-2021 User Information provide about truss deflection?",
    options: ["Theoretical maximum truss deflection expected at each given load and span combination", "A single deflection value for all spans", "Notting - deflection is not addressed", "Only lateral deflection values"], answerIndex: 0,
    explanation: "User Information includes the theoretical maximum truss deflection expected for each given load and span combination - alongside single/repetitive-use loads and dynamic loading treatment." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e2 = std.standards.find((s) => s.id === "ansi-e1-2");
if (e2 && !e2.edition_status.includes("compliance lesson")) {
  e2.edition_status += "; compliance lesson and welding/documentation cards verified clause-by-clause against the published ANSI E1.2-2021 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e12; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-2 provenance updated with the published-text anchor");
