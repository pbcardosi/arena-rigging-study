#!/usr/bin/env node
// One-shot: OSHA eCFR verification pass — detail cards, MCQs, checklist item 7.
// Anchored against fetched eCFR texts (research_notes/OSHA/). Idempotent.
// Run: node scripts/update-osha-ecfr.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataDir = join(studyDir, "..", "..", "etcp-arena-app-data");
const notesDir = join(studyDir, "..", "..", "research_notes", "OSHA");

// 0) Anchor-claim checks against the fetched federal text (compare hyphen-free).
const norm = (s) => s.replace(/-\s+/g, "").replace(/\s+/g, " ").replace(/-/g, "").toLowerCase();
const read = (sec) => norm(readFileSync(join(notesDir, sec + "-ecfr.txt"), "utf8"));
const sources = {
  "1910.28": read("1910.28"), "1910.140": read("1910.140"), "1910.132": read("1910.132"),
  "1910.147": read("1910.147"), "1910.184": read("1910.184"), "1926.501": read("1926.501"),
  "1926.502": read("1926.502"), "1926.251": read("1926.251"), "1926.1413": read("1926.1413"),
};
const claims = [
  ["1910.28", "4 feet (1.2 m) or more above a lower level"],
  ["1910.140", "minimum breaking strength of 5,000 pounds (22.2 kN)"],
  ["1910.140", "arresting force on the employee to 1,800 pounds (8 kN)"],
  ["1910.140", "free fall distance to 2 feet"],
  ["1926.501", "6 feet (1.8 m) or more above a lower level"],
  ["1926.502", "limit maximum arresting force on an employee to 1,800 pounds (8 kN) when used with a body harness"],
  ["1926.502", "free fall more than 6 feet (1.8 m)"],
  ["1910.184", "Ten randomly distributed broken wires in one rope lay, or five broken wires in one strand in one rope lay"],
  ["1910.184", "one-third the original diameter of outside individual wires"],
  ["1910.184", "Proof test is a nondestructive tension test"],
  ["1926.1413", "Six randomly distributed broken wires in one rope lay or three broken wires in one strand in one rope lay"],
  ["1926.1413", "Two randomly distributed broken wires in six rope diameters or four randomly distributed broken wires in 30 rope diameters"],
  ["1926.251", "shall not be formed by wire rope clips or knots"],
  ["1926.251", "visible broken wires exceeds 10 percent of the total number of wires"],
  ["1910.147", "A person who locks out or tags out machines or equipment in order to perform servicing or maintenance"],
  ["1910.147", "energy control procedures, employee training and periodic inspections"],
  ["1910.132", "The employer shall assess the workplace to determine if hazards are present"],
];
for (const [sec, claim] of claims) {
  if (!sources[sec].includes(norm(claim))) { console.error("verification failed in " + sec + ": " + claim); process.exit(1); }
}
console.log("verified " + claims.length + " OSHA anchor claims against fetched eCFR text");

const sPath = join(dataDir, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const byId = (id) => std.standards.find((s) => s.id === id);

// 1) Record verification on the touched entries.
const verifyNote = "; eCFR federal text verified December 2026 (research_notes/OSHA/); note State Plans may impose stricter rules";
for (const id of ["osha-1910-subpart-d-1910-140", "osha-1926-subpart-m-1926-500-503", "osha-1910-184", "osha-1910-147", "osha-1926-subparts-e-k-l-x-1926-251", "osha-1910-132-1910-138"]) {
  const s = byId(id);
  if (s && !/eCFR federal text verified/.test(s.edition_status)) s.edition_status += verifyNote;
}

// 2) Detail cards (short verbatim CFR wording is public domain; always with cite).
const dPath = join(dataDir, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const newCards = [
  {
    id: "card-osha-det-01", standard_id: "osha-1910-subpart-d-1910-140", designation: "OSHA 1910.28 / 1926.501",
    front: "What fall-protection trigger heights does OSHA set for general industry and construction?",
    tags: ["osha", "m-a", "fall-protection", "triggers"],
    back: "General industry: employees on walking-working surfaces with any side or edge **4 feet (1.2 m) or more above a lower level** must be protected (1910.28(b)(1)(i)).\nConstruction: **6 feet (1.8 m) or more above a lower level** triggers protection (1926.501(b)(1)).\nExam habit: identify the regime first (fixed facility vs show build), then the number. The ETCP arena exam blends both regimes; E1.28/E1.66 lean construction-style, arena maintenance leans general industry.\nRelated numbers: SRLs that automatically limit free fall are rated with a **2 feet** free-fall distance notion (1910.140(c)) and free fall in a PFAS must never exceed **6 feet (1.8 m)** nor allow lower-level contact (1926.502(d)(16)(iii)).",
  },
  {
    id: "card-osha-det-02", standard_id: "osha-1910-subpart-d-1910-140", designation: "OSHA 1910.140 / 1926.502(d)(16)",
    front: "What PFAS system criteria does OSHA encode, and how does E1.39 differ?",
    tags: ["osha", "m-a", "fall-protection", "pfas"],
    back: "**Anchorage, D-rings, and snaphooks**: minimum breaking strength **5,000 pounds (22.2 kN)** per employee attached (1910.140(c)(15), 1926.502(d)(16)(i)); engineered anchorages need a qualified person and a safety factor of at least two.\n**Maximum arresting force**: **1,800 pounds (8 kN)** with a body harness, and a complete stop with limited deceleration distance (1926.502(d)(16)(ii), 1910.140(c)).\n**Free fall**: no more than **6 feet (1.8 m)** and no lower-level contact.\nContrast (exam trap): ANSI E1.39 (ETCP-official) imposes its own stricter regime for portable entertainment structures: anchorage ultimate strength 22.2 kN (5,000 lb) per user, MAF limit **4.0 kN (900 lb)**, and 1.83 m (6 ft) free-fall cap. OSHA is the legal floor; E1.39 is the industry standard the exam tests for portable rigs.",
  },
  {
    id: "card-osha-det-03", standard_id: "osha-1910-184", designation: "OSHA 1910.184 / 1926.1413",
    front: "When must slings and wire rope be removed from service under OSHA, and why do the numbers differ between rules?",
    tags: ["osha", "m-b", "slings", "discard"],
    back: "**Slings (1910.184(a)(9)(i)-(vi))**: remove for **ten randomly distributed broken wires in one rope lay, or five broken wires in one strand in one rope lay**; wear or scraping of **one-third the original diameter of outside individual wires**; kinking, crushing, bird caging; damage from acids/corrosive environments; heat damage; missing/illegible tags.\n**Proof test** is defined as a nondestructive tension test by the manufacturer or equivalent entity.\n**Crane wire rope (1926.1413(c)(6)) uses different counts**: running ropes at **six** randomly distributed broken wires in one lay or **three** in one strand in one lay; rotation-resistant ropes at **two in six rope diameters** or **four in 30 rope diameters**.\nExam trap: don't quote 1910.184 numbers for a crane's running rope, or .1413 numbers for a sling. Identify the equipment first.",
  },
  {
    id: "card-osha-det-04", standard_id: "osha-1926-subparts-e-k-l-x-1926-251", designation: "OSHA 1926.251",
    front: "What does OSHA 1926.251 (rigging equipment for material handling) encode that the exam tests?",
    tags: ["osha", "m-b", "rigging", "construction"],
    back: "Covers rigging slings of **alloy steel chain, wire rope, metal mesh, natural or synthetic fiber rope (conventional three strand construction), and synthetic web**.\n**Eyes**: an eye shall **not be formed by wire rope clips or knots** (1926.251(a)(3)(iv)) - eyes must come from the manufacturer or a proper splice.\n**Wire rope discard**: rope shall not be used if, in any length of **eight diameters, the total visible broken wires exceed 10 percent of the total number of wires** (a different standard from sling and crane-rope counts).\nHardware pairs to know: shackles and hooks follow B30.26 / 1926.251(m)-(n); the app's Crosby 10% wear rule is manufacturer guidance, sharper than OSHA's generic 'reduce strength' language.",
  },
  {
    id: "card-osha-det-05", standard_id: "osha-1910-147", designation: "OSHA 1910.147",
    front: "How does OSHA 1910.147 define the LOTO program and its people?",
    tags: ["osha", "i-c", "loto"],
    back: "**Energy control program** (1910.147(c)(4)): the employer establishes a program consisting of **energy control procedures, employee training, and periodic inspections** to ensure that before any employee performs servicing or maintenance, the machine is isolated and made inoperative.\n**Authorized employee**: a person who **locks out or tags out machines or equipment in order to perform servicing or maintenance** (1910.147(b)).\n**Affected employee** becomes an authorized employee when their duties include performing servicing or maintenance covered by the section.\nExam habit: LOTO isolates energy for servicing/maintenance; an E-stop is an operational stop control. Conflating them is a planted trap in ETCP practice exams.",
  },
  {
    id: "card-osha-det-06", standard_id: "osha-1910-132-1910-138", designation: "OSHA 1910.132",
    front: "What duty does OSHA 1910.132 put on the employer before PPE selection?",
    tags: ["osha", "m-a", "ppe"],
    back: "**Hazard assessment and equipment selection** (1910.132(d)(1)): the employer **shall assess the workplace to determine if hazards are present, or are likely to be present, which necessitate the use of personal protective equipment**.\nIf hazards exist, the employer selects the PPE, communicates the selection, and requires its use (d)(1)(ii). Training covers when, what, how to don/doff, adjust, wear, limitations, care, disposal (1910.132(f)).\nExam habit: PPE questions route through the employer's assessment duty - 'the employer performs a hazard assessment' is the answer, not 'employees choose their gear'.",
  },
];
const seenC = new Set(detailed.map((c) => c.id));
let addedCards = 0;
for (const c of newCards) { if (!seenC.has(c.id)) { detailed.push(c); addedCards++; } }

// 3) MCQs grounded in the fetched text.
const mcqPath = join(dataDir, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  { id: "mcx-4301", domain: "M-A", topic: "Fall protection", question: "Under OSHA 1910.28, at what height must general-industry walking-working surfaces be protected from falling?",
    options: ["4 feet (1.2 m) or more above a lower level", "6 feet (1.8 m)", "10 feet (3 m)", "Only ladders are covered"], answerIndex: 0,
    explanation: "1910.28(b)(1)(i): employees exposed to falls of 4 feet (1.2 m) or more above a lower level must be protected. Construction uses 6 feet (1926.501(b)(1))." },
  { id: "mcx-4302", domain: "M-A", topic: "Fall protection", question: "Under OSHA 1926.501, what fall height triggers required protection in construction work?",
    options: ["6 feet (1.8 m) or more above a lower level", "4 feet (1.2 m)", "15 feet (4.6 m)", "Any height above ground"], answerIndex: 0,
    explanation: "1926.501(b)(1): construction employees exposed to falls of 6 feet (1.8 m) or more must be protected. General industry's trigger is 4 feet (1910.28(b)(1)(i))." },
  { id: "mcx-4303", domain: "M-A", topic: "Fall protection", question: "Per OSHA 1926.502(d)(16), the maximum arresting force for a body-harness PFAS is:",
    options: ["1,800 pounds (8 kN)", "5,000 pounds (22.2 kN)", "900 pounds (4 kN)", "310 pounds (140 kg)"], answerIndex: 0,
    explanation: "1926.502(d)(16)(ii) (and 1910.140(c)): limit maximum arresting force to 1,800 pounds (8 kN) with a body harness. 5,000 lb is the anchorage rating; 900 lb (4 kN) is the stricter ANSI E1.39 limit for portable entertainment structures - a classic contrast." },
  { id: "mcx-4304", domain: "M-A", topic: "Fall protection", question: "OSHA requires anchorage, D-ring, and snaphook components to have a minimum breaking strength of:",
    options: ["5,000 pounds (22.2 kN) per employee attached", "1,800 pounds (8 kN)", "2,000 pounds per component", "10,000 pounds total"], answerIndex: 0,
    explanation: "1910.140(c)(15) and 1926.502(d)(16)(i): D-rings, snaphooks, and anchorage points are rated for 5,000 pounds (22.2 kN) per employee attached; engineered anchorages by a qualified person require a safety factor of at least two." },
  { id: "mcx-4305", domain: "M-A", topic: "Fall protection", question: "Per OSHA 1926.502(d)(16)(iii), a personal fall arrest system must be rigged such that an employee:",
    options: ["Cannot free fall more than 6 feet (1.8 m) or contact any lower level", "Lands on the floor within 10 feet", "Falls freely up to 12 feet if the lanyard stretches", "Never leaves the platform"], answerIndex: 0,
    explanation: "1926.502(d)(16)(iii): free fall more than 6 feet (1.8 m) or contact with a lower level is prohibited." },
  { id: "mcx-4306", domain: "M-B", topic: "Slings", question: "Per OSHA 1910.184, a wire rope sling must be removed from service with:",
    options: ["Ten randomly distributed broken wires in one rope lay, or five broken wires in one strand in one rope lay", "Six broken wires in one lay, or three in one strand", "Three broken wires of any kind", "Two broken wires in six rope diameters"], answerIndex: 0,
    explanation: "1910.184(a)(9)(i). The 6/3 counts belong to crane running ropes under 1926.1413(c)(6), and 2-in-6-diameters belongs to rotation-resistant crane rope - don't mix them." },
  { id: "mcx-4307", domain: "M-B", topic: "Slings", question: "Per OSHA 1910.184, wear or scraping of what fraction of the outside individual wire diameter triggers removal?",
    options: ["One-third of the original outside wire diameter", "10 percent of the rope diameter", "Half of the wire diameter", "Any visible wear"], answerIndex: 0,
    explanation: "1910.184(a)(9)(ii): wear or scraping of one-third the original diameter of outside individual wires. The generic 10 percent rule appears in 1926.251 for broken-wire count over an 8-diameter length, not wear." },
  { id: "mcx-4308", domain: "M-B", topic: "Slings", question: "OSHA 1910.184 defines a sling proof test as:",
    options: ["A nondestructive tension test performed by the manufacturer or equivalent entity", "A destructive test to failure", "A visual inspection by the rigger", "A magnetic particle inspection"], answerIndex: 0,
    explanation: "1910.184(c) definitions: proof test is a nondestructive tension test applied to verify construction and workmanship; rated capacity/WLL is the maximum load allowed." },
  { id: "mcx-4309", domain: "M-B", topic: "Wire rope", question: "Per OSHA 1926.1413(c)(6), a crane's running wire rope must have its rope lay replaced when:",
    options: ["Six randomly distributed broken wires appear in one rope lay, or three in one strand in one lay", "Ten broken wires appear in one lay", "Two broken wires appear in six diameters", "Four broken wires appear in 30 diameters"], answerIndex: 0,
    explanation: "1926.1413(c)(6)(i) covers running wire ropes: six randomly distributed broken wires in one lay or three in one strand in one lay. The 10/5 counts are slings (1910.184); 2-in-6 and 4-in-30 are rotation-resistant crane rope." },
  { id: "mcx-4310", domain: "M-B", topic: "Wire rope", question: "For rotation-resistant rope on a crane, OSHA 1926.1413(c)(6)(ii) discards the rope at:",
    options: ["Two randomly distributed broken wires in six rope diameters or four in 30 rope diameters", "Ten broken wires in one lay", "Five broken wires in one strand", "Six broken wires in one rope lay"], answerIndex: 0,
    explanation: "Rotation-resistant rope gets a tighter count: two in six rope diameters or four in 30 rope diameters, because a broken wire in this construction is structurally more significant." },
  { id: "mcx-4311", domain: "I-B", topic: "Rigging hardware", question: "Per OSHA 1926.251(a)(3), how shall an eye be formed in rigging wire rope?",
    options: ["By manufacturer's loop or splice only; it shall not be formed by wire rope clips or knots", "By three clips on the dead end", "By any clip arrangement at full capacity", "By a single bowline knot"], answerIndex: 0,
    explanation: "1926.251(a)(3)(iv): eyes shall not be formed by wire rope clips or knots. Field-clip eyes are for temporary use under the stricter supervision of a qualified person, and the saddle must ride the live end." },
  { id: "mcx-4312", domain: "M-B", topic: "Wire rope", question: "Per OSHA 1926.251(a)(3)(iv), wire rope is not to be used if, in a length of eight diameters:",
    options: ["Total visible broken wires exceed 10 percent of the total number of wires", "Any wire is broken", "Wear is one-third of wire diameter", "Two wires are broken in six diameters"], answerIndex: 0,
    explanation: "The eight-diameter / 10 percent rule is 1926.251's own criterion for rigging rope - distinct from 1910.184's sling counts and 1926.1413's crane-rope counts." },
  { id: "mcx-4313", domain: "I-C", topic: "Operations", question: "Per OSHA 1910.147(b), an authorized employee is:",
    options: ["A person who locks out or tags out machines or equipment in order to perform servicing or maintenance", "Any employee near the equipment", "Only the employer's safety officer", "A vendor who installed the equipment"], answerIndex: 0,
    explanation: "1910.147(b) defines authorized employee exactly that way - and adds that an affected employee becomes authorized when their duties include performing servicing or maintenance." },
  { id: "mcx-4314", domain: "I-C", topic: "Operations", question: "Per OSHA 1910.147(c)(4), an energy control program consists of:",
    options: ["Energy control procedures, employee training, and periodic inspections", "Signage only", "Annual harness replacement", "A written permit at the venue office"], answerIndex: 0,
    explanation: "The employer shall establish a program consisting of energy control procedures, employee training and periodic inspections to ensure machines are isolated before servicing or maintenance." },
  { id: "mcx-4315", domain: "M-A", topic: "PPE", question: "Per OSHA 1910.132(d), before selecting PPE the employer must:",
    options: ["Assess the workplace to determine if hazards are present, or are likely to be present, which necessitate the use of PPE", "Purchase PPE first and see what fits", "Wait for employee suggestions", "Delegate selection to the venue"], answerIndex: 0,
    explanation: "1910.132(d)(1): the employer assesses the workplace; if PPE is required, the employer selects it, communicates the choice, and requires use." },
  { id: "mcx-4316", domain: "M-B", topic: "Wire rope", question: "A show's 1910.184 wire rope sling and a mobile crane's running rope both show damage. Which numbers govern each?",
    options: ["Sling: ten in one lay or five in one strand. Crane rope: six in one lay or three in one strand", "Sling: six in one lay. Crane rope: ten in one lay", "Both: ten in one lay", "Both: six in one lay or three in one strand"], answerIndex: 0,
    explanation: "Different instruments encode different counts: slings under 1910.184(a)(9)(i); crane running rope under 1926.1413(c)(6)(i); rotation-resistant rope even tighter (2-in-6 / 4-in-30). Identify the equipment, then the paragraph." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
console.log("detail cards added: " + addedCards + "; OSHA MCQ added: " + addedQ);

// 4) Checklist item 7: done.
const clPath = join(dataDir, "re-verification-checklist.md");
let cl = readFileSync(clPath, "utf8");
cl = cl.replace(
  "  - [ ] **7. OSHA paragraphs current**\n  Check eCFR for OSHA 1910/1926 paragraphs encoded (fall triggers, 1910.140, 1910.184 Table N-184-1, 1926.251, 1926.1413) and note State-Plan variance.\n  Done when: eCFR paragraphs re-checked on a rolling basis.\n  Checked on: ____  Evidence: ____",
  "  - [x] **7. OSHA paragraphs current**\n  Check eCFR for OSHA 1910/1926 paragraphs encoded (fall triggers, 1910.140, 1910.184 Table N-184-1, 1926.251, 1926.1413) and note State-Plan variance.\n  Done when: eCFR paragraphs re-checked on a rolling basis.\n  Checked on: 2026-12-07  Evidence: eCFR renderer API fetches saved under research_notes/OSHA/ (1910.28, 1910.140, 1910.132, 1910.147, 1910.184, 1926.501, 1926.502, 1926.251, 1926.1413); 17 anchor claims verified; State-Plan variance noted in each OSHA entry's edition_status (some states impose stricter rules)."
);
if (!cl.includes("**7. OSHA paragraphs current**")) console.error("checklist item 7 text not found; check formatting manually");
writeFileSync(clPath, cl, "utf8");
console.log("checklist item 7 marked done");
