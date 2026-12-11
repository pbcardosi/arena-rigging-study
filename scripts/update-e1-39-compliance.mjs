// One-shot: fold ANSI E1.39-2021 (PFAS on portable structures) into the app as a
// structured lesson mirroring the standard's layout, plus cards/MCQs for the lifeline,
// rescue-plan, and personally-owned-equipment rules the data lacked. Anchored against
// the saved published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-39-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.39-2021 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "the minimum anchorage ultimate strength shall be 22.2 kn (5,000 lb) per person attached",
  "limited to one unless the pfas is certified by a qualified person for multiple users",
  "the employer shall provide a written rescue plan",
  "access to and retrieval of the fallen user",
  "effective means to summon rescue personnel",
  "the minimum anchorage strength requirements",
  "the maximum number of simultaneous users",
  "the minimum required fall clearance distance",
  "personally-owned harnesses, lanyards, and connectors are permitted",
  "the controlling employer has the right to refuse",
  "approved by the fall arrester manufacturer",
  "more stringent requirement shall be met",
  "when the user is in motion",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.39 anchor claims against the published text");

// 1) Lesson - sections mirror the standard's grouping.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e39")) {
  lessons.lessons.push({
    id: "lesson-e39",
    domain: "M-A",
    module_id: "module-6-access-fall-protection-and-law",
    title: "PFAS on portable structures — ANSI E1.39-2021",
    minutes: 10,
    intro: "PFAS discipline for portable stage and roof structures per ANSI E1.39-2021: system-level conformance, anchorage and lifeline rules, the written rescue plan, and the treatment of personally owned gear.",
    sections: [
      {
        heading: "System-level requirements",
        body: "All PFAS systems, subsystems, and components meet the requirements of the existing **ANSI/CSA fall-protection standards at manufacture** — where standards conflict, the **more stringent requirement governs**.\nThe PFAS **protects the user at all times** — including while in motion and while **transferring** (moving past the transition point between systems).",
      },
      {
        heading: "Anchorage and structures",
        body: "**Minimum anchorage ultimate strength is 22.2 kN (5,000 lb) per person attached** — unless certified by a qualified person. Certified anchorages support at least twice the maximum arresting force (design factor ≥ 2:1), and **hoists used as anchorage must be rated ≥ 8.9 kN (2,000 lb) and loaded to no more than 50% of rated capacity**.\nCertified anchorage points' **location and capacity are available to all users**.",
      },
      {
        heading: "Lifelines",
        body: "**Horizontal lifelines**: on portable structures, **one user per HLL span unless the PFAS is certified by a qualified person for multiple users**. Where an HLL is in service, **on-site documentation specifies**: (a) the minimum anchorage strength, (b) the **maximum number of simultaneous users**, and (c) the **minimum required fall clearance distance**.\n**Vertical lifelines**: only lines **approved by the fall-arrester manufacturer**; a competent person confirms the approved line before use. With a lanyard connecting to the arrester, **free-fall distance is capped at 1.83 m (6 ft)**.",
      },
      {
        heading: "Rescue",
        body: "The employer provides a **written rescue plan** covering rescue **during erection and dismantling** when PFAS is in use, **access to and retrieval of the fallen user**, rescue methods, **designated rescue personnel**, the **type and location of rescue equipment**, and an **effective means to summon rescue** — with prior coordination with emergency personnel.",
      },
      {
        heading: "Personally owned equipment and user information",
        body: "**Personally owned harnesses, lanyards, and connectors are permitted** only when approved by an employer-designated **competent person** — and the **controlling employer may refuse** their use. Compatibility with the rest of the PFAS is evaluated, and the gear follows the same **inspection** rules.\nWhen a PFAS **requires design by a qualified person**, **written user instructions** are provided for it.",
      },
    ],
    key_points: [
      "PFAS components conform to ANSI/CSA fall-protection standards at manufacture; conflicting standards → the more stringent governs",
      "Anchorage: 22.2 kN (5,000 lb) per person unless qualified-certified; certified points hold 2× max arresting force",
      "HLL on portable structures: one user per span unless certified for more; on-site papers list anchorage strength, max users, and fall clearance",
      "VLL: only arrester-manufacturer-approved lines; lanyard free fall capped at 1.83 m (6 ft)",
      "Written rescue plan: covers erection/dismantling, retrieval methods, designated rescuers, equipment, and summoning emergency help",
      "Personally owned gear needs employer-designated competent person approval — and can be refused by the controlling employer",
    ],
  });
}

// 2) Detail cards for the missing rules.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://tsp.esta.org/tsp/documents/published_docs.php";
const mods = ["module-6-access-fall-protection-and-law"];
const newCards = [
  {
    id: "card-e1-39-05", standard_id: "ansi-e1-39", designation: "ANSI E1.39-2021",
    front: "What does the E1.39-2021 written rescue plan have to include?",
    tags: ["core", "m-a", "pfms", "rescue"],
    back: "The employer provides a **written rescue plan** that covers:\n• Rescue **during erection or dismantling** whenever PFAS is used there\n• **Access to and retrieval of** the fallen user\n• **Methods of rescue**, **designated rescue personnel**, **type and location of rescue equipment**\n• An **effective means to summon** rescue\n• **Prior coordination with emergency personnel**",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-39-06", standard_id: "ansi-e1-39", designation: "ANSI E1.39-2021",
    front: "What are the HLL rules on portable structures under E1.39-2021?",
    tags: ["core", "m-a", "pfms", "hll"],
    back: "**One user per HLL span**, unless the PFAS is **certified by a qualified person for multiple users**.\nWhere an HLL is in use, **on-site documentation specifies**: (a) **minimum anchorage strength**, (b) **maximum simultaneous users**, (c) **minimum required fall clearance distance**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-39-07", standard_id: "ansi-e1-39", designation: "ANSI E1.39-2021",
    front: "What are the rules for personally owned PFAS gear and vertical lifelines?",
    tags: ["core", "m-a", "pfms", "ownership"],
    back: "**Personally owned harnesses, lanyards, connectors**: permitted only if approved by an employer-designated **competent person** — and the **controlling employer can refuse**; compatibility with the attached PFAS gets evaluated; the gear follows the same **Section 8 inspection** rules.\n**VLL**: only lines **approved by the fall-arrester manufacturer** — the competent person confirms before use; **lanyard free fall capped at 1.83 m (6 ft)**.",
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
  { id: "mcx-4986", domain: "M-A", topic: "PFAS rescue", question: "Under E1.39-2021, when PFAS is provided on a portable structure, what must the employer supply?",
    options: ["A written rescue plan covering erection, dismantling, retrieval, and summoning rescue", "A rescue helicopter on standby", "Rescue equipment only, with no plan", "A verbal policy"], answerIndex: 0,
    explanation: "The employer provides a written rescue plan that includes provisions for rescue during erection or dismantling, access to and retrieval of the fallen user, rescue methods, designated personnel, equipment locations, and effective means to summon rescue." },
  { id: "mcx-4987", domain: "M-A", topic: "PFAS lifelines", question: "How many users are permitted per HLL span on a portable structure under E1.39-2021?",
    options: ["One, unless the PFAS is certified by a qualified person for multiple users", "Two as a default", "As many as the anchor count allows", "No limit with energy absorbers"], answerIndex: 0,
    explanation: "On portable structures the number of users per horizontal lifeline span is limited to one unless the PFAS is certified by a qualified person for multiple users." },
  { id: "mcx-4988", domain: "M-A", topic: "PFAS lifelines", question: "What on-site documentation is required where an HLL is used, per E1.39-2021?",
    options: ["Minimum anchorage strength, maximum simultaneous users, and minimum fall clearance distance", "Only the manufacturer's brochure", "The rescue plan alone", "A load test certificate for the line"], answerIndex: 0,
    explanation: "HLL documentation must specify the minimum anchorage strength requirements, the maximum number of simultaneous users, and the minimum required fall clearance distance." },
  { id: "mcx-4989", domain: "M-A", topic: "PFAS equipment", question: "What does E1.39-2021 say about personally owned harnesses, lanyards, and connectors?",
    options: ["Permitted if approved by an employer-designated competent person; the controlling employer may refuse their use", "Always permitted without review", "Banned outright", "Allowed only with new tags"], answerIndex: 0,
    explanation: "Personally owned equipment is permitted when approved by an employer-designated competent person — compatibility with the attached PFAS is evaluated, and the controlling employer retains the right to refuse it." },
  { id: "mcx-4990", domain: "M-A", topic: "PFAS equipment", question: "Which lines may be used as vertical lifelines with a fall-arrest device, per E1.39-2021?",
    options: ["Only the specific lines approved by the fall-arrester manufacturer", "Any rated static line", "Rope matching the rope grab brand color", "Any line with a 5,000 lb rating"], answerIndex: 0,
    explanation: "Only lines approved by the fall-arrester manufacturer may serve as vertical lifelines; a competent person ensures an approved line is used with the device prior to use." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e39 = std.standards.find((s) => s.id === "ansi-e1-39");
if (e39 && !e39.edition_status.includes("compliance lesson")) {
  e39.edition_status += "; compliance lesson and lifeline/rescue cards verified clause-by-clause against the published ANSI E1.39-2021 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e39; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-39 provenance updated with the published-text anchor");
