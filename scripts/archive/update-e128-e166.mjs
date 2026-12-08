#!/usr/bin/env node
// One-shot: fold verified E1.28-2022 + E1.66-2026 text into the app data.
// Verifies against user-supplied PDFs (extracted to research_notes). Run: node scripts/update-e128-e166.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const appDir = dirname(fileURLToPath(import.meta.url));
const dataDir = join(appDir, "..", "..", "etcp-arena-app-data");
const notesDir = join(appDir, "..", "..", "research_notes", "ETCP Arena Rigging standards");
const study = join(appDir, "..");

// 0) Guard: the extracted standard texts must exist (verification evidence).
const e28 = join(notesDir, "E1.28-2022-extracted.txt");
const e66 = join(notesDir, "E1.66-2026-extracted.txt");
if (!existsSync(e28) || !existsSync(e66)) {
  console.error("extracted texts missing; run the PDF extraction first");
  process.exit(1);
}
const t28 = readFileSync(e28, "utf8");
const t66 = readFileSync(e66, "utf8");
// Hard evidence checks against the supplied standard texts (paraphrase-only policy).
const claims = [
  [e28, "Guidance on planning followspot positions in places of public assembly"],
  [e28, "Approved by the ANSI Board of Standards Review on 05 January 2023"],
  [e28, "50 pounds per square foot"],
  [e28, "NEMA L6-30"],
  [e28, "span/600"],
  [e66, "Safety Standard for Followspot Positions Erected for Short-term Use in \nEntertainment Venues".replace("\n", "")],
  [e66, "Approved by the ANSI Board of Standards Review on 15 July 2026"],
  [e66, "100 pounds per \nsquare foot".replace("\n", "")],
  [e66, "ANSI/ASSE Z359.3 - 2019"],
  [e66, "Article 520"],
];
for (const [file, claim] of claims) {
  const text = readFileSync(file, "utf8").replace(/\s+/g, " ");
  if (!text.includes(claim.replace(/\s+/g, " "))) {
    console.error(`verification failed: "${claim}" not found in ${file}`);
    process.exit(1);
  }
}
console.log("verified 10 anchor claims against supplied standard text");

// 1) standards.json: entry + conflicts list
const sPath = join(dataDir, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const entry = std.standards.find((s) => s.id === "ansi-e1-28-e1-66");
if (!entry) { console.error("ansi-e1-28-e1-66 entry not found"); process.exit(1); }
entry.title = "Guidance on Planning Followspot Positions in Places of Public Assembly / Safety Standard for Followspot Positions Erected for Short-Term Use in Entertainment Venues";
entry.edition_status =
  "E1.28-2022 current; verified against E1.28-2022 text supplied by user (BSR approved 05 January 2023; supersedes E1.28-2011, R2016). " +
  "E1.66-2026 current; verified against E1.66-2026 text supplied by user (BSR approved 15 July 2026; supersedes E1.66-2020)";
entry.app_use =
  "Followspot planning and temporary-position safety cards; " +
  "E1.28: position types by throw distance (Type 1 up to 80 ft, Type 2 80 to 150 ft, Type 3 over 150 ft), planning area per spot and operator (48/66/100 sq ft), " +
  "arena tilt 30 to 55 degrees, arena pan 135 degrees minimum, live load 50 psf with 2,000 lb point load in 1 sq ft, deflection live span/600 and total span/480, " +
  "fall restraint per OSHA 29 CFR 1926.751/760 when railings are removable or openings are unprotected, railings per OSHA 1910.23(c), " +
  "power by type (Type 1: 120 V 20 A NEMA 5-20/L5-20; Type 2: 208/240 V 20 A NEMA L6-20; Type 3: 208/240 V 30 A NEMA L6-30), overcurrent at the position for Types 2 and 3, " +
  "comfort zone 50 to 90 F, heat load from all supplied power plus operator. " +
  "E1.66-2026: positions designed by qualified persons and evaluated by a registered design professional, temporary platforms 100 psf minimum, " +
  "earth-anchor proof tests at each installation, shared anchorage must carry fall arrest and equipment restraint simultaneously, " +
  "PFAS mandatory with all vertical access (wire rope ladders per E1.1), edge protection per OSHA with performance-side exception, " +
  "fall restraint alternative per Z359.3, cabling per NEC Article 520, indoor-rated gear outdoors per E1.58 with 30 mA ground-fault protection recommended, " +
  "operate per the OMP, evacuate outdoor positions when lightning threatens, inspections before first use.";
entry.source_url = "https://webstore.ansi.org/standards/esta/ansie1282022";
entry.needs_reverification = false;

const conflict = std.conflicts_and_gaps.find((c) => c.id === "unverified-items");
if (conflict) {
  conflict.title = "Unverified: RR-W-410 current letter, ASTM A906/A952, CMAA Spec. 70, ETCP formula-sheet contents";
  conflict.conflict = "Scopes/editions not confirmed from primary publisher listings in the research notes. E1.66 reaffirmation resolved 2026-12: E1.66-2026 verified from supplied text (new edition supersedes 2020).";
}

// 2) flashcards.json: basic card back + flags
const fPath = join(dataDir, "flashcards.json");
const fc = JSON.parse(readFileSync(fPath, "utf8"));
const card = fc.find((c) => c.id === "card-ansi-e1-28-e1-66");
if (card) {
  card.designation = "ANSI E1.28-2022 / E1.66-2026";
  card.back =
    "ANSI E1.28-2022: Guidance on Planning Followspot Positions in Places of Public Assembly (BSR approved 05 Jan 2023). " +
    "Permanent-position planning guide: position types by throw distance, planning area, tilt and pan angles, structural loading, fall restraint, power and comfort guidance.\n" +
    "ANSI E1.66-2026: Safety Standard for Followspot Positions Erected for Short-Term Use in Entertainment Venues (BSR approved 15 Jul 2026; supersedes E1.66-2020). " +
    "Enforceable safety requirements for temporary positions: qualified design plus registered design professional evaluation, 100 psf platforms, anchorage proof tests, PFAS with vertical access, OMP-based operation.\n" +
    "Tier: Peripheral (Peripheral ETCP-official). Domains: P-C positions; M-B structures. App use: verified followspot position inputs to rigging plots and temporary structure planning.";
  card.tags = card.tags.filter((t) => t !== "needs-reverification");
  card.source_url = "https://webstore.ansi.org/standards/esta/ansie1282022";
  card.needs_reverification = false;
}

// 3) detailed_flashcards.json: append four verified detail cards
const dPath = join(dataDir, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const newCards = [
  {
    id: "card-e1-28-01",
    standard_id: "ansi-e1-28-e1-66",
    designation: "ANSI E1.28-2022",
    front: "How does E1.28 classify followspot positions, and how much planning area does each type need per followspot and operator?",
    back: "**Type 1**: throw distance up to 80 ft (24.4 m). Plan about **48 sq ft (4.6 m2)** per followspot and operator.\n**Type 2**: throw distance 80 to 150 ft (24.4 to 45.7 m). Plan about **66 sq ft (6.1 m2)**.\n**Type 3**: throw distance over 150 ft (45.7 m). Plan about **100 sq ft (9.3 m2)**.\nThe listing is a rough guide to be adjusted for the situation: brighter stage illumination or longer throws push you toward the next larger type. Exam trap: the areas are per followspot AND operator at that position.",
    tags: ["peripheral", "etcp-official", "p-c", "followspot", "planning-area"],
    source_url: "https://webstore.ansi.org/standards/esta/ansie1282022",
    needs_reverification: false,
  },
  {
    id: "card-e1-28-02",
    standard_id: "ansi-e1-28-e1-66",
    designation: "ANSI E1.28-2022",
    front: "What structural loading and deflection guidance does E1.28 give for followspot positions?",
    back: "Live load: at least **50 psf (244 kg/m2) distributed over the entire floor area**.\nPoint load: **2,000 lb (909 kg) within a 1.0 sq ft (0.093 m2) area**, and point loads **need not be considered concurrently** with distributed live loads.\nDeflection: live-load deflection of beams supporting the working surface **no greater than span/600**; total-load deflection **no greater than span/480**.\nFall restraint: positions with removable railings, unprotected openings, or that are not fully enclosed require fall restraint systems per **OSHA 29 CFR 1926.751 and 1926.760**. Railings otherwise conform to **OSHA 1910.23(c)**.",
    tags: ["peripheral", "etcp-official", "p-c", "followspot", "loading"],
    source_url: "https://webstore.ansi.org/standards/esta/ansie1282022",
    needs_reverification: false,
  },
  {
    id: "card-e1-28-03",
    standard_id: "ansi-e1-28-e1-66",
    designation: "ANSI E1.28-2022",
    front: "What dedicated circuit and receptacle does E1.28 recommend at each followspot position, by type?",
    back: "**Type 1**: one dedicated 20 A, 120 V single-phase circuit per position, NEMA **5-20 or L5-20** receptacle.\n**Type 2**: one dedicated 20 A, 208 or 240 V single-phase circuit per position, NEMA **L6-20** receptacle.\n**Type 3**: one dedicated 30 A, 208 or 240 V single-phase circuit per position, NEMA **L6-30** receptacle.\nTypes 2 and 3 may also get an optional 120 V 20 A circuit. Overcurrent protection may sit remotely for Type 1 (label panel and breaker location), but Types 2 and 3 should have protection **within the position** with spare breaker capacity.",
    tags: ["peripheral", "etcp-official", "p-c", "followspot", "electrical"],
    source_url: "https://webstore.ansi.org/standards/esta/ansie1282022",
    needs_reverification: false,
  },
  {
    id: "card-e1-66-01",
    standard_id: "ansi-e1-28-e1-66",
    designation: "ANSI E1.66-2026",
    front: "What safety requirements does E1.66-2026 place on temporary (short-term) followspot positions?",
    back: "Edition: **E1.66-2026** (BSR approved 15 Jul 2026; supersedes E1.66-2020). Positions shall be **designed by qualified persons and evaluated by a registered design professional**.\n**Platforms**: restricted- or controlled-access only, never public access; allowable capacity **at least 100 psf** over the whole platform.\n**Anchorage**: designed by a registered design professional, implemented by a competent person; soil-penetration anchorages get a **proof test at each installation** (no less than the design capacity unless the manufacturer says otherwise). If an anchorage doubles for equipment restraint, it must carry **fall arrest and equipment restraint loads simultaneously**.\n**Access**: PFAS required with all vertical access; wire rope ladders only if they conform to **E1.1**; fall arrest per 29 CFR 1926.501 or **E1.39**; edge protection per OSHA, with a reduced-height exception only on the performance-facing edge. Fall restraint may replace edge protection if a qualified person approves it per **Z359.3-2019**.\n**Electrical**: wiring per **NEC Article 520**; indoor-rated gear outdoors per **E1.58**, with 30 mA (or lower) ground-fault protection recommended; conductive structures bonded.\n**Operation**: run per the OMP; **evacuate outdoor positions whenever lightning threatens**; inspections before first use with criteria the designer and AHJ approve.",
    tags: ["peripheral", "etcp-official", "m-b", "followspot", "temporary-structures"],
    source_url: "https://webstore.ansi.org/standards/esta/ansie1282022",
    needs_reverification: false,
  },
];
const existingIds = new Set(detailed.map((c) => c.id));
let addedCards = 0;
for (const c of newCards) {
  if (existingIds.has(c.id)) continue;
  detailed.push(c);
  addedCards++;
}

// 4) mcq-extra.json: append followspot MCQs grounded in the verified text
const mcqPath = join(dataDir, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  {
    id: "mcx-4001", domain: "P-C", topic: "Followspot planning",
    question: "Per ANSI E1.28, a followspot position uses a light source 100 feet from the stage. Which position type applies, and roughly how much area should be planned per followspot and operator?",
    options: ["Type 2, about 66 sq ft per followspot and operator", "Type 1, about 48 sq ft per followspot and operator", "Type 3, about 100 sq ft per followspot and operator", "Type 2, about 100 sq ft; area does not change with type"],
    answerIndex: 0,
    explanation: "E1.28 types: Type 1 up to 80 ft, Type 2 from 80 to 150 ft, Type 3 over 150 ft. Planning area per spot and operator is about 48, 66, and 100 sq ft for Types 1, 2, and 3 respectively, adjusted up when the stage is brightly lit.",
  },
  {
    id: "mcx-4002", domain: "P-C", topic: "Followspot planning",
    question: "Per ANSI E1.28, which downward tilt angle range does the standard recommend when locating a followspot position for an arena?",
    options: ["30 to 55 degrees", "25 to 55 degrees", "0 to 30 degrees", "45 to 90 degrees"],
    answerIndex: 0,
    explanation: "E1.28 tilt guidance: arenas 30 to 55 degrees down; theatres and similar venues 25 to 55 degrees. Steeper or shallower angles are allowed when needed, with advice from a qualified lighting specialist.",
  },
  {
    id: "mcx-4003", domain: "P-C", topic: "Followspot planning",
    question: "For an arena, what minimum pan angle does ANSI E1.28 recommend a followspot position cover?",
    options: ["135 degrees, or more if needed to cover the whole performance space", "90 degrees", "180 degrees in all cases", "There is no pan angle guidance in E1.28"],
    answerIndex: 0,
    explanation: "E1.28 requires a minimum 135 degree pan for arenas and similar venues, or as necessary to include the entire performance space, whichever is greater. In theatres, the beam should simply reach from one side of the stage to the other unobstructed.",
  },
  {
    id: "mcx-4004", domain: "P-C", topic: "Followspot planning",
    question: "Per ANSI E1.28, what minimum live load and point load should the design of a permanent followspot position assume?",
    options: ["50 psf distributed, and a 2,000 lb point load within a 1 sq ft area not concurrent with the live load", "100 psf distributed, plus a 2,000 lb point load applied at the same time", "25 psf distributed only", "50 psf plus a 5,000 lb point load acting concurrently"],
    answerIndex: 0,
    explanation: "E1.28 structural guidance: live load at least 50 psf (244 kg/m2) over the entire floor, and a point load of 2,000 lb within a 1 sq ft area. Point loads need not be considered concurrently with the distributed live load. (100 psf is the E1.66 temporary-platform figure, a common distractor.)",
  },
  {
    id: "mcx-4005", domain: "P-C", topic: "Followspot planning",
    question: "Which dedicated circuit and receptacle does ANSI E1.28 recommend at each Type 3 followspot position?",
    options: ["30 A, 208 or 240 V single-phase with a NEMA L6-30 receptacle", "20 A, 120 V with a NEMA 5-20 receptacle", "20 A, 208 or 240 V with a NEMA L6-20 receptacle", "60 A, 480 V three-phase hardwired"],
    answerIndex: 0,
    explanation: "E1.28 power guidance by type: Type 1 gets a dedicated 120 V 20 A circuit (NEMA 5-20 or L5-20), Type 2 gets 208/240 V 20 A (L6-20), Type 3 gets 208/240 V 30 A (L6-30). Types 2 and 3 also allow an optional 120 V 20 A circuit.",
  },
  {
    id: "mcx-4006", domain: "M-B", topic: "Temporary structures",
    question: "Per ANSI E1.66-2026, temporary followspot platforms must be designed for an allowable capacity of at least:",
    options: ["100 pounds per square foot over the entire platform surface", "50 psf over the entire platform surface", "500 psf, concentrated at the operator position", "There is no minimum capacity requirement"],
    answerIndex: 0,
    explanation: "E1.66-2026 section 3.5.1.2 requires temporary followspot platforms to be designed for an allowable capacity of not less than 100 psf for the entire platform surface, and such platforms are restricted- or controlled-access only, never public access.",
  },
  {
    id: "mcx-4007", domain: "M-B", topic: "Temporary structures",
    question: "Per ANSI E1.66-2026, who designs temporary followspot positions and who evaluates them?",
    options: ["Designed by qualified persons, evaluated by a registered design professional", "Designed and built by the venue electrician alone", "Designed by the lighting crew chief; no evaluation needed", "Designed by the rental house; evaluated by the client"],
    answerIndex: 0,
    explanation: "E1.66-2026 section 3.1 requires temporary followspot positions be designed by qualified persons and evaluated by a registered design professional for structural capacity and suitability. Anchorage systems are further designed by a registered design professional and implemented by a competent person.",
  },
  {
    id: "mcx-4008", domain: "M-B", topic: "Temporary structures",
    question: "Per ANSI E1.66-2026, where a fall-arrest anchorage also restrains followspot equipment, how must it be rated?",
    options: ["To carry the fall-arrest load and the equipment restraint load simultaneously", "To carry 50% of each load, since they never occur together", "To carry whichever load is larger at any moment", "No rating requirement applies to shared anchorages"],
    answerIndex: 0,
    explanation: "E1.66-2026 section 3.7.1 states that where fall arrest anchorages are also used for equipment restraint, the anchorage shall be designed for the fall arrest load and the equipment restraining load applied simultaneously.",
  },
  {
    id: "mcx-4009", domain: "I-C", topic: "Operations",
    question: "Per ANSI E1.66-2026, what is required of outdoor followspot positions when lightning or thunderstorms threaten?",
    options: ["The position must be evacuated", "Operators may stay if wearing rubber-soled boots", "Only the spotlights must be powered down; operators remain", "Operations continue under an approved wet-weather plan"],
    answerIndex: 0,
    explanation: "E1.66-2026 section 6.3 requires outdoor followspot positions to be evacuated when the threat of lightning or thunderstorms exists. The OMP must also define triggers for de-energizing the position's power supply.",
  },
  {
    id: "mcx-4010", domain: "M-A", topic: "Fall protection",
    question: "Per ANSI E1.66-2026, personal fall arrest systems are required with which access method to a temporary followspot platform?",
    options: ["All vertical access systems, including wire rope ladders conforming to ANSI E1.1", "Stair access only", "MEWP access only", "No fall arrest is required on followspot platforms"],
    answerIndex: 0,
    explanation: "E1.66-2026 section 3.8 requires PFAS with all vertical access systems. Wire rope ladder access is permitted only when the ladder conforms to ANSI E1.1. Stair access is also permitted with OSHA-conforming treads, rise, run, and railings.",
  },
];
const seenM = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) {
  if (seenM.has(q.id)) continue;
  mcqExtra.push(q);
  addedQ++;
}

// 5) Write everything back (indent style matches each source file)
for (const [p, obj] of [
  [sPath, JSON.stringify(std, null, 2) + "\n"],
  [fPath, JSON.stringify(fc, null, 2) + "\n"],
  [dPath, JSON.stringify(detailed, null, 2) + "\n"],
  [mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n"],
]) {
  writeFileSync(p, obj, "utf8");
}
console.log(`standards entry updated (E1.28-2022 + E1.66-2026, needs_reverification=false)`);
console.log(`basic card back updated; detailed cards added: ${addedCards}; mcq added: ${addedQ}`);
console.log(`conflict entry trimmed: unverified-items no longer lists E1.66 reaffirmation`);

// 6) Update the re-verification checklist
const checklistPath = join(dataDir, "re-verification-checklist.md");
let cl = readFileSync(checklistPath, "utf8");
cl = cl.replace(
  "- ANSI E1.28 / E1.66 — reaffirmation outcome unverified (item 1)\n",
  ""
);
cl = cl.replace(
  /Review scheduled\*\*/,
  "Review scheduled**\n  Item 1 progress: E1.28-2022 and E1.66-2026 both verified 2026-12 against user-supplied standard text (excerpts in research_notes/ETCP Arena Rigging standards/E1.28-2022-extracted.txt and E1.66-2026-extracted.txt); E1.66-2026 supersedes E1.66-2020 (revision, not reaffirmation); flags cleared in app data."
);
writeFileSync(checklistPath, cl, "utf8");
console.log("checklist updated: item 1 marked verified, flag list trimmed");
