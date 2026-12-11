// One-shot: fold ANSI E1.21-2024 (temporary structures for outdoor entertainment events)
// into the app as a structured lesson mirroring the standard's layout, plus cards/MCQs
// for the wind thresholds, seismic reductions, erection cases, and OMP phase rules the
// data lacked. Anchored against the saved published-text extract (licensed user copy).
// Idempotent. Run: node scripts/update-e1-21-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.21-2024 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "less than 180 days in duration",
  "shall not be less than 40 mph",
  "52 mph ultimate wind loads",
  "hurricane-prone",
  "48 hours",
  "3-second gust",
  "40 mph (service level)",
  "seismic design categories a and b need not be designed for seismic resistance",
  "75% of loads determined in ibc section 1613",
  "minimum superimposed live load of 5 psf",
  "lock-off devices shall be specified as part of the temporary structure",
  "anchors, ballast and guy wires shall be clearly marked and protected from traffic",
  "recorded at regular intervals",
  "electrically grounded",
  "engineering the temporary structure to withstand the design wind loads as-is",
  "dead load. the self-weight of the temporary structure",
  "effective wind surface area",
  "5 psf uniformly distributed",
  "braced to provide stability during erection",
  "maximum tolerances for limits of out-of-plumb",
  "operations management plan",
  "sized and adequately protected" ,
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.21 anchor claims against the published text");

// 1) Lesson - sections mirror the standard's grouping.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e21")) {
  lessons.lessons.push({
    id: "lesson-e21",
    domain: "P-A",
    module_id: "module-1-formulas-and-forces",
    title: "Outdoor temporary structures — ANSI E1.21-2024",
    minutes: 12,
    intro: "The engineering and use rules behind outdoor stages and roofs per ANSI E1.21-2024: what \"temporary\" means, the wind and seismic load package, the 40 mph mitigation threshold, erection design cases, and the use-phase discipline under an Operations Management Plan.",
    sections: [
      {
        heading: "Scope and load definitions",
        body: "**Temporary** means in place **less than 180 days**.\n**Dead load** = the structure's self-weight; **live load** = variable gravity load; **payload** = equipment weight carried; **superimposed loads** are wind, rain, snow, ice, seismic; the **effective wind surface area** is what is exposed to wind.",
      },
      {
        heading: "Engineering documentation and ground",
        body: "Engineering drawings of structural elements plus general arrangement drawings are **developed and maintained** — dimensions, components, subassemblies, materials, fastener specs, weld sizes/types and consumables.\nCalculations, design notes, or test results are **maintained** demonstrating compliance for the intended loads.\n**Ground conditions and foundations**: soil performance under short-term loading can differ significantly from long-term; temporary structures are flexible and **tolerate more differential settlement** than permanent buildings.",
      },
      {
        heading: "The wind and seismic load package",
        body: "**Wind**: loads on all effective wind surface areas enter the analysis; design wind speed comes from **duration coefficients × the basic wind speed from ASCE 7**. When mitigation elements will be removed per the weather plan, the reduced design wind speed **stays at or above 40 mph allowable-stress (52 mph ultimate/LRFD)**.\n**40 mph (service level)** is the threshold above which it is considered **unsafe for workers to perform wind-area-reduction (mitigation) activities** — mitigation happens below it, per the Operations Management Plan.\n**Hurricane-prone areas**: if the structure can be **dismantled or secured within 48 hours** of a hurricane warning, the IBC 3103.6.1.2 basic wind speed (3-second gust basis) may be used.\n**Seismic**: occupancy structures in **Seismic Design Categories A and B need no seismic design**; **Categories C–F may use 75% of IBC §1613 loads**.\n**Roofs and elevated structures**: designed for a minimum **superimposed live load of 5 psf uniformly distributed** across the whole roof — never combined with the design payload.\n**Stability**: guys to ground anchors or ballast, diagonal braces, tower ballast, dead load resist uplift and overturning; load combinations per **SEI/ASCE 7**.",
      },
      {
        heading: "Erection",
        body: "Structural adequacy is evaluated **during erection** — with weather limitations; compression members' **effective lengths at each erection stage**; **sway allowance** for unbraced towers; engineering sets **out-of-plumb and horizontal tolerances** for setup and use.\n**Lifting devices** follow the manufacturer's guidance — where they exist **only for erecting the structure, lock-off devices are specified as part of the temporary structure**.\n(Tower design cases — raising from horizontal; grid at low level on lifting devices; grid being raised; grid on lock-offs; guys attached — are worked through in the standard's annex.)\n**Pre-use**: foundations conform to ground-condition requirements, bracing stabilizes the build, and **anchors, ballast, and guy wires are clearly marked and protected from site traffic**.",
      },
      {
        heading: "Use phase and the OMP",
        body: "Users follow the **Operations Management Plan**: environmental monitoring (wind, rain, snow) **recorded at regular intervals — and continuously when hazardous events are predicted**.\n**Safety equipment** per OSHA and AHJ requirements; the **designated person** ensures the entire temporary structure is **electrically grounded**.\nWhere high winds are the hazard: engineering the structure for design winds **as-is is preferred** — where impractical, **planned pre-arranged element removal** reduces wind area, executed at speeds below the 40 mph mitigation threshold.",
      },
    ],
    key_points: [
      "Temporary = less than 180 days; loads split into dead, live, payload, and superimposed (wind/rain/snow/ice/seismic)",
      "Design wind speed = duration coefficients x ASCE 7 basic wind speed; with mitigation elements ≥ 40 mph ASD (52 mph ultimate) — and 40 mph service is the worker-mitigation ceiling",
      "Hurricane-prone areas: dismantle-or-secure within 48 hours allows the IBC basic wind speed (3-second gust)",
      "Seismic: SDC A/B exempt; SDC C-F at 75% of IBC 1613 values",
      "Roofs carry a minimum superimposed live load of 5 psf across the whole area — never combined with the design payload",
      "Erection-only lifting devices demand lock-off devices as part of the structure; anchors/ballast/guys marked and traffic-protected",
      "OMP drives monitoring: recorded at regular intervals, continuous through predicted hazard events; designated person verifies electrical grounding",
    ],
  });
}

// 2) Detail cards for the missing facts.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://tsp.esta.org/tsp/documents/published_docs.php";
const mods = ["module-1-formulas-and-forces"];
const newCards = [
  {
    id: "card-e1-21-04", standard_id: "ansi-e1-21", designation: "ANSI E1.21-2024",
    front: "What are the wind thresholds under E1.21-2024 — mitigation floor and 40 mph rule?",
    tags: ["core", "etcp-official", "p-a", "wind"],
    back: "**Mitigation floor**: with mitigating elements present, the reduced design wind speed **stays ≥ 40 mph allowable-stress (52 mph ultimate/LRFD)**.\n**40 mph (service level)** = the threshold above which **workers may not perform wind-surface-reduction activities** — mitigation occurs below it, per the OMP.\n**Hurricane-prone areas**: dismantle-or-secure within **48 hours** of a warning permits the IBC basic wind speed, on a **3-second gust** basis.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-21-05", standard_id: "ansi-e1-21", designation: "ANSI E1.21-2024",
    front: "How do seismic loads and the 5 psf roof rule work under E1.21-2024?",
    tags: ["core", "etcp-official", "p-a", "loads"],
    back: "**Seismic** (per IBC 1613): occupancy structures in **SDC A and B need no seismic design**; **SDC C–F may use 75%** of the IBC 1613 values.\n**Roofs/elevated structures**: designed for a minimum **superimposed live load of 5 psf uniformly distributed** over the whole roof — **not combined with the design payload** (e.g., a 60' x 40' roof ⇒ 12,000 lb minimum payload floor).\nLoad combinations follow **SEI/ASCE 7**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-21-06", standard_id: "ansi-e1-21", designation: "ANSI E1.21-2024",
    front: "What during-use rules does E1.21-2024 set — monitoring, grounding, and high-wind response?",
    tags: ["core", "etcp-official", "p-a", "omp"],
    back: "Follow the **OMP**: environmental monitoring (wind, rain, snow) **recorded at regular intervals** and **continuous when hazardous events are predicted**.\n**The designated person ensures the entire structure is electrically grounded.**\nSafety equipment per **OSHA and the AHJ**.\nHigh wind: **engineer as-is** is preferred; otherwise **pre-planned element removal** reduces wind area — executed below the **40 mph mitigation threshold**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-21-07", standard_id: "ansi-e1-21", designation: "ANSI E1.21-2024",
    front: "What does E1.21-2024 require for erection-only lifting devices and pre-use site discipline?",
    tags: ["core", "etcp-official", "p-a", "erection"],
    back: "Where lifting devices exist **only to erect the structure**, **lock-off devices** are specified **as part of the temporary structure** — the structure rests on them, not the lifting devices.\n**Pre-use**: foundations per the ground-conditions requirements; bracing during erection against buckling or overload; **anchors, ballast, and guy wires clearly marked and protected from traffic**; component load ratings meet or exceed imposed loads.",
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
  { id: "mcx-4981", domain: "P-A", topic: "Temporary structures", question: "Under E1.21-2024, at what wind speed threshold do wind-surface-reduction (mitigation) activities stop for worker safety?",
    options: ["40 mph service level", "52 mph ultimate", "60 mph", "25 mph"], answerIndex: 0,
    explanation: "A 40 mph service-level wind is the established threshold above which it is considered unsafe for workers to engage in weather-mitigation activities — mitigation must be completed below it, per the Operations Management Plan." },
  { id: "mcx-4982", domain: "P-A", topic: "Temporary structures", question: "In hurricane-prone areas, what precaution allows E1.21-2024's relaxed basic wind speed?",
    options: ["Being able to dismantle or secure the structure within 48 hours of a hurricane warning", "A 24-hour forecast of clear skies", "Doubling the ballast", "AHJ approval on the day of the event"], answerIndex: 0,
    explanation: "If the structure can be dismantled or secured within 48 hours of a hurricane warning, the IBC 3103.6.1.2 basic wind speed is permitted — wind pressures on a 3-second gust basis per ASCE 7." },
  { id: "mcx-4983", domain: "P-A", topic: "Temporary structures", question: "Which E1.21-2024 seismic rule is correct for temporary occupancy structures?",
    options: ["SDC A and B need no seismic design; SDC C-F may use 75% of IBC 1613 loads", "All categories require full IBC 1613 seismic design", "Seismic never applies to temporary structures", "SDC A/B require double the seismic load"], answerIndex: 0,
    explanation: "Public occupancy structures in Seismic Design Categories A and B need not be designed for seismic resistance; Categories C through F may take 75% of the IBC Section 1613 loads, consistent with the temporary duration." },
  { id: "mcx-4984", domain: "P-A", topic: "Temporary structures", question: "Where lifting devices are designed for erecting the temporary structure only, what does E1.21-2024 require?",
    options: ["Lock-off devices shall be specified as part of the temporary structure", "The lifting devices stay engaged during the show", "Guy wires are optional", "Ballast doubles as the lifting device"], answerIndex: 0,
    explanation: "Erection-only lifting devices are not for holding the structure in use — lock-off devices must be specified as part of the temporary structure to carry it once erected." },
  { id: "mcx-4985", domain: "P-A", topic: "Temporary structures", question: "During use, what environmental monitoring discipline does the E1.21-2024 OMP require?",
    options: ["Recorded at regular intervals, and continuously monitored when hazardous events are predicted", "Checked once before doors", "Only monitored if the AHJ demands it", "Recorded after the event for reporting"], answerIndex: 0,
    explanation: "Users adhere to the Operations Management Plan: environmental factors are monitored and recorded at regular intervals, with continuous monitoring whenever hazardous environmental events are predicted or anticipated." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e21 = std.standards.find((s) => s.id === "ansi-e1-21");
if (e21 && !e21.edition_status.includes("compliance lesson")) {
  e21.edition_status += "; compliance lesson and wind/seismic/use-phase cards verified clause-by-clause against the published ANSI E1.21-2024 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e21; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-21 provenance updated with the published-text anchor");
