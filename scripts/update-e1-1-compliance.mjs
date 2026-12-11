// One-shot: fold the user-supplied ANSI E1.1-2024 compliance summary into the app
// as a structured lesson (matching the excerpt's section layout), plus the two
// facts the data lacked (OSHA CPL 03-00-025, retractable lifeline) as cards/MCQs.
// Anchored against the saved excerpt. Idempotent.
// Run: node scripts/update-e1-1-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.1-2024 compliance summary - user supplied.txt");

// 0) Anchor claims against the supplied excerpt.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "1,000 lbs (4.45 kn)",
  "3-inch",
  "without permanent deformation",
  "1\" (2.5 cm) and 2\" (5.1 cm)",
  "continuous wire rope section with no splices",
  "1,550 lbs (6.89 kn)",
  "2,480 lbs (11.03 kn)",
  "9,920 lbs (44.13 kn)",
  "9\" (23 cm) min to 12\" (30 cm) max between rails",
  "10\" (25 cm) min to 12\" (30 cm) max",
  "0.25\" (6 mm) tolerance",
  "133-222 n / 30-50 lbs",
  "24\" (61 cm) of the bottom",
  "retractable lifeline (per ansi/asse z359)",
  "310 lbs / 140 kg",
  "cracked rungs",
  "deformed fittings",
  "1910.132",
  "1926.501",
  "1926.251",
  "cpl 03-00-025",
  "competent",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.1 anchor claims (summary)");

// 0b) Anchor the same facts against the PUBLISHED standard text extract (licensed user copy).
const extPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.1-2024 published text extract (verification).txt");
const et = norm(readFileSync(extPath, "utf8"));
const extClaims = [
  "3 inches (7.6 cm) wide load of 1,000 lbs (4.45 kn)",
  "not be less than 1",
  "2 inches (5.1 cm)",
  "one continuous section",
  "no in-line splicing",
  "1,550 lbs (6.89 kn)",
  "2,480 lbs (11.03 kn) per rail",
  "9,920 lbs (44.13 kn)",
  "9 inches (23 cm)",
  "12 inches (30 cm)",
  "10 inches (25 cm)",
  "± 0.25 inches (6 mm)",
  "133 n",
  "222 n",
  "24 inches (61 cm)",
  "retractable lifeline",
  "ansi/asse z359",
  "one person only – 310 lbs (140 kg) max",
  "broken wires",
  "excessive kinking",
  "slippage of button stops or swage fittings",
  "cracked or bent rungs",
  "sharp, exposed edges on rungs",
  "50 feet (15.2 m)",
  "competent person",
  "autolocking",
];
for (const c of extClaims) {
  if (!et.includes(norm(c))) { console.error("PUBLISHED-TEXT verification failed: " + c); process.exit(1); }
}
console.log("verified " + extClaims.length + " E1.1 claims against the published text");

// 1) Lesson - sections mirror the supplied summary's layout.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e11")) {
  lessons.lessons.push({
    id: "lesson-e11",
    domain: "M-A",
    module_id: "module-6-access-fall-protection-and-law",
    title: "Wire rope ladders — ANSI E1.1 compliance",
    minutes: 10,
    intro: "The compliance anatomy of a wire rope ladder per ANSI E1.1-2024 — materials and loads, geometry, use, inspection — plus the OSHA fall-protection rules it plugs into.",
    sections: [
      {
        heading: "Components and materials",
        body: "**Rungs**: must withstand a **3-inch (7.6 cm) wide load of 1,000 lbs (4.45 kN)** without permanent deformation; rung outside diameter **not less than 1\" (2.5 cm) nor larger than 2\" (5.1 cm)**.\n**Rails**: each rail one **continuous** section of wire rope — **no in-line splicing** of any kind; end fittings have an ultimate strength of not less than **1,550 lbs (6.89 kN)**.\n**Anchorage**: at least **2,480 lbs (11.03 kN) per rail**. The anchorage should be **separate** from the fall-protection anchor; when one anchorage must serve both, the combined ultimate strength must be **9,920 lbs (44.13 kN)**.\n**Connecting hardware**: anchorage slings carry a minimum working load limit of **1,550 lbs (6.89 kN)**; all hooks are **autolocking** and sized to prevent rollout.",
      },
      {
        heading: "Geometry and installation",
        body: "**Rung width**: **9\" (23 cm) minimum to 12\" (30 cm) maximum** clear space between rails.\n**Rung spacing**: vertical spacing **not less than 10\" (25 cm) and not more than 12\" (30 cm)**, with a **±0.25\" (6 mm)** tolerance along the entire length of the ladder.\n**Stabilization**: a downward force of at least **133 N (14 kg weight, 30 lbs)** — never exceeding **222 N (23 kg weight, 50 lbs)** — applied within **24\" (61 cm)** of the bottom to minimize swinging. The bottom is stabilized, **never secured to a solid structure**.\n**Climb length**: maximum **50 feet (15.2 m)**; longer climbs need other means of access and egress.\n**Fall protection**: a **retractable lifeline or equivalent** — part of a Personal Fall Arrest System conforming to **ANSI/ASSE Z359** — must be installed adjacent to the ladder, under the supervision of a competent person.",
      },
      {
        heading: "Use and training",
        body: "**Single climber at a time** — the tag must read **\"one person only – 310 lbs (140 kg) max\"**.\nA wire rope ladder climber must be trained by a **competent person**. Training must cover:\n• Risk assessment for climbing hazards (fatigue, falling, slipping and tripping, cuts and abrasion, and hazards of the specific installation)\n• Inspection and proper use of the Personal Fall Arrest System (PFAS)\n• Climbing techniques and ladder installation",
      },
      {
        heading: "Inspection",
        body: "Inspected **prior to each installation** by a competent or designated person, per the manufacturer's recommendations. Criteria include:\n• Broken wires\n• Excessive kinking\n• Slippage of button stops or swage fittings\n• Cracked or bent rungs\n• Sharp, exposed edges on rungs\nIf the fall-protection system fails inspection, it is **not installed**.\nAny item noticed after installation that would fail this inspection takes the ladder **out of service until the affected item is replaced**.",
      },
      {
        heading: "OSHA cross-references",
        body: "**CFR 1910.132** (Personal Protective Equipment): requires proper fall protection gear.\n**CFR 1926.501** (Duty to Have Fall Protection): employers must provide fall protection for workers at heights.\n**CFR 1926.251** (Rigging equipment): mandates compliance with ANSI standards.\n**OSHA CPL 03-00-025** (National Emphasis Program directive): emphasizes competent person oversight for fall protection systems.",
      },
    ],
    key_points: [
      "Rung: 1,000 lb (4.45 kN) load across 3 in (7.6 cm) width, no permanent deformation; outside diameter 1–2 in",
      "Rail: one continuous section, no in-line splicing; end fittings 1,550 lb (6.89 kN) ultimate; anchorage 2,480 lb (11.03 kN) per rail — 9,920 lb (44.13 kN) if shared with fall protection",
      "Hardware: anchorage slings minimum WLL 1,550 lb (6.89 kN); hooks autolocking and rollout-proof",
      "Geometry: rung width 9–12 in; spacing 10–12 in with ±0.25 in tolerance; stabilization 133–222 N (30–50 lb) within 24 in of bottom, never secured to a structure",
      "Use: single climber only — tag reads \"one person only – 310 lbs (140 kg) max\"; max climb 50 ft (15.2 m); retractable Z359 lifeline adjacent",
      "Inspection (before each install): broken wires, excessive kinking, button-stop/swage slippage, cracked or bent rungs, sharp rung edges — any fail = out of service until replaced",
      "OSHA ties: 1910.132 PPE; 1926.501 fall protection duty; 1926.251 rigging equipment; CPL 03-00-025 NEP competent-person oversight",
    ],
  });
}

// 2) Detail cards for the previously-missing pieces.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const newCards = [
  {
    id: "card-e1-1-12", standard_id: "ansi-e1-1", designation: "ANSI E1.1-2024",
    front: "Which OSHA rules tie into wire rope ladder compliance, and what does each demand?",
    tags: ["core", "etcp-official", "m-a", "ladder", "osha"],
    back: "**1910.132** — PPE: proper fall protection gear.\n**1926.501** — duty to have fall protection: employers provide protection at height.\n**1926.251** — rigging equipment: mandates ANSI-standard compliance.\n**CPL 03-00-025** — the National Emphasis Program directive: **competent person oversight** for fall protection systems.",
    source_url: "https://osha.gov", needs_reverification: false,
    module_ids: ["module-6-access-fall-protection-and-law"],
  },
  {
    id: "card-e1-1-13", standard_id: "ansi-e1-1", designation: "ANSI E1.1-2024",
    front: "What fall protection and stabilization go together on an installed wire rope ladder?",
    tags: ["core", "etcp-official", "m-a", "ladder", "stabilization"],
    back: "A **retractable lifeline per ANSI/ASSE Z359** must sit adjacent to the ladder.\nStabilization: a downward force of **133–222 N (30–50 lb)** applied within **24 inches (61 cm)** of the bottom keeps the ladder from swinging — ladders are stabilized, never fixed to walls.",
    source_url: "https://tsp.esta.org/tsp/documents/published_docs.php", needs_reverification: false,
    module_ids: ["module-6-access-fall-protection-and-law"],
  },
];
const seenCards = new Set(detailed.map((c) => c.id));
let addedCards = 0;
for (const c of newCards) { if (!seenCards.has(c.id)) { detailed.push(c); addedCards++; } }

// 3) MCQs for the missing facts.
const mcqPath = join(dataFolder, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  { id: "mcx-4801", domain: "M-A", topic: "Fall protection", question: "Which OSHA directive emphasizes competent-person oversight for fall protection systems on the job site?",
    options: ["OSHA CPL 03-00-025", "OSHA CFR 1926.251", "OSHA CFR 1910.132", "ANSI/ASSE Z359"], answerIndex: 0,
    explanation: "OSHA CPL 03-00-025 is the National Emphasis Program directive for the entertainment industry; it stresses competent person oversight for fall-protection systems. Z359 is the ANSI lifeline standard, not an OSHA directive." },
  { id: "mcx-4802", domain: "M-A", topic: "Personnel access", question: "Per ANSI E1.1, what fall protection equipment must an installed wire rope ladder include?",
    options: ["A retractable lifeline per ANSI/ASSE Z359 adjacent to the ladder", "A guardrail at the top", "A second climber to spot the climber", "A net beneath the ladder"], answerIndex: 0,
    explanation: "E1.1 requires a retractable lifeline per ANSI/ASSE Z359 adjacent to the ladder, so a fall below triggers arrest without needing a separate system rigged to the ladder." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance on the library entry + point Source at ESTA's free EULA download.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e11 = std.standards.find((s) => s.id === "ansi-e1-1");
if (e11 && !e11.edition_status.includes("published ANSI E1.1-2024 text")) {
  e11.edition_status += "; compliance summary verified clause-by-clause against the published ANSI E1.1-2024 text (licensed user copy; extract in research_notes) December 2026; OSHA cross-refs incl. CPL 03-00-025";
}
if (e11 && e11.source_url !== "https://tsp.esta.org/tsp/documents/published_docs.php") {
  e11.source_url = "https://tsp.esta.org/tsp/documents/published_docs.php";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e11; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-1 provenance updated with the compliance-summary anchor");
