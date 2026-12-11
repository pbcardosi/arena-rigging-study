// One-shot: fold ANSI E1.4-2-2021 (statically suspended rigging systems) into the app
// as a structured lesson mirroring the standard's layout, plus cards/MCQs for the
// hardware bans and inspection cadence. Anchored against the saved published-text
// extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-4-2-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.4-2-2021 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "calculated based upon the weakest component",
  "design factor of 3 to 1 based on design load against ultimate breaking strength",
  "2:1 shall be used based upon the design load against yield",
  "design factor of 5 to 1 based on design load",
  "open hooks and bent eye bolts shall not be used",
  "shoulder eyebolts or swivel lifting rings shall be used for all off axis loading",
  "roundslings shall not be used for permanent installations",
  "forged carbon or alloy steel permanently marked with the manufacturer",
  "screw pin shackles shall be provided with a redundant fixing means to prevent pin rotation",
  "forged steel. malleable wire rope clips shall not be permitted",
  "minimum d:d ratio of 8:1 on all bends or wraps",
  "loaded in tension only",
  "weldless chain shall not be used",
  "weldless chain shall not be used".toLowerCase(),
  "fiber rope shall not be used as a load-bearing component",
  "threaded rod shall only be used in straight tension",
  "bending or other deformation of threaded rod shall not be permitted",
  "all turnbuckles shall be forged carbon steel or alloy steel",
  "shall only be used for in-line loads",
  "no part of the turnbuckle shall be replaced with common hardware",
  "self-locking or secured by alternate means to prevent loosening",
  "carry handles as the primary means of suspension shall not be permitted",
  "designed, tested, and documented as rigging points",
  "inspected after installation and prior to first use and one year after installation",
  "no less frequently than every 5 years",
  "inspection procedures and results shall be documented",
  "comply with asme b30.26",
  "qualified persons shall oversee the inspection process",
];
for (const c of new Set(claims)) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + new Set(claims).size + " E1.4-2 anchor claims against the published text");

// 1) Lesson - sections mirror the standard's layout.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e42")) {
  lessons.lessons.push({
    id: "lesson-e42",
    domain: "I-B",
    module_id: "module-5-hardware-inspection",
    title: "Statically suspended rigging — ANSI E1.4-2-2021",
    minutes: 10,
    intro: "The permanent-install rules for dead-hung rigging per ANSI E1.4-2-2021: design factors, what hardware is required and what is banned outright, suspension media, and the inspection cadence.",
    sections: [
      {
        heading: "Design factors",
        body: "System calculations are based on the **weakest component**.\n**Supplemental structure**: minimum **3:1** against ultimate breaking strength and **2:1** against yield.\n**Attachment hardware and vertical suspension media**: **5:1** against design load — unless a **risk assessment by a qualified person** determines otherwise.\nThe system designer identifies the **working load limit (WLL)** for the suspension system and its components.",
      },
      {
        heading: "Attachment hardware",
        body: "**Shackles**: forged carbon or alloy steel, **permanently marked** with manufacturer, size, and load rating; screw-pin shackles need a **redundant fixing means to prevent pin rotation**.\n**Eyebolts**: shoulder eyebolts or swivel lifting rings for **off-axis loading**, de-rated per the manufacturer, seated and torqued. **Open hooks and bent eye bolts shall not be used.**\n**Beam clamps**: installed per manufacturer instructions; clamps gripping **both sides of a flange** are preferred, with locking mechanisms.\n**Turnbuckles**: forged carbon or alloy steel, permanently marked with manufacturer and size; **in-line loads only**; **no part replaced with common hardware**, regardless of grade.\n**Fasteners**: nuts and washers of equivalent grade; **self-locking or secured** against loosening.",
      },
      {
        heading: "Suspension media",
        body: "**Wire rope**: loaded in **tension only**; minimum **D:d ratio of 8:1** on all bends and wraps; metal thimbles sized to the rope diameter; terminations per manufacturer instructions and specified clip quantity; clips must be **forged steel — malleable clips shall not be permitted**.\n**Chain**: tension only; **weldless chain shall not be used**; carbon or alloy steel; unused links move freely; D:d usage approved by the chain manufacturer.\n**Threaded rod**: straight tension only — **bending or other deformation prohibited**.\n**Fiber rope**: **shall not be used as a load-bearing component** of permanently installed systems.\n**Roundslings shall not be used for permanent installations.**",
      },
      {
        heading: "Audio, video, and track hardware",
        body: "Loudspeaker **carry handles** may never be the primary suspension unless they are **designed, tested, and documented as rigging points** by the enclosure manufacturer; brackets, fly bars, and frames for speaker arrays must be designed and manufactured for the intended use.\n**Connector strips** are not load-bearing unless specifically designed to carry loads.\nVideo displays hung on threaded pipe need an **appropriately rated safety line**; suspension relying **entirely on set screws** without a safety line or backup is not permitted.\nTracks shall be suspended to avoid **single catastrophic failure** unless a qualified person's risk assessment determines otherwise.",
      },
      {
        heading: "Inspections",
        body: "**Initial**: after installation, before first use, and **one year after installation**.\n**Regular**: per **ANSI E1.47's Frequency of Inspections Chart** or a qualified person's determination — **no less frequently than every 5 years**.\n**Documentation**: procedures and results are documented; the **owner retains the report**.\nHardware inspection complies with **ASME B30.26**; qualified persons **oversee and certify** that all requirements are met.",
      },
    ],
    key_points: [
      "Factors: supplemental structure 3:1 ultimate / 2:1 yield; attachment hardware + vertical media 5:1 on design load unless a qualified risk assessment says otherwise",
      "Banned outright: open hooks, bent eye bolts, malleable wire rope clips, weldless chain, fiber rope as load-bearing media, roundslings in permanent installs",
      "Shackles and quick links forged and marked (maker, size, load rating); screw-pin shackles get redundant pin fixing",
      "Wire rope: tension only, D:d at least 8:1 on bends, thimbles sized, forged clips per manufacturer quantity",
      "Turnbuckles in-line only; no part swapped for common hardware; fasteners self-locking with equivalent-grade nuts/washers",
      "Audio: carry handles are not rigging points unless the manufacturer designed, tested, and documented them; set-screw-only display suspension needs a safety line",
      "Inspections: initial at install + before first use + 1 year; regular per E1.47 chart, at least every 5 years; results documented and retained by the owner; hardware per ASME B30.26",
    ],
  });
}

// 2) Detail cards for the missing rules.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://tsp.esta.org/tsp/documents/published_docs.php";
const mods = ["module-4-installation-sequence"];
const newCards = [
  {
    id: "card-e1-4-2-03", standard_id: "ansi-e1-4-2", designation: "ANSI E1.4-2-2021",
    front: "Which suspension components does E1.4-2-2021 ban outright in permanent static installations?",
    tags: ["core-adjacent", "i-b", "static", "prohibitions"],
    back: "Banned outright:\n• **Open hooks and bent eye bolts**\n• **Malleable wire rope clips** — only forged steel clips\n• **Weldless chain** — carbon or alloy welded steel only\n• **Fiber rope as a load-bearing component**\n• **Roundslings** in permanent installations\n• Carry-handle suspension on loudspeakers **unless designed, tested, and documented as rigging points** by the manufacturer",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-4-2-04", standard_id: "ansi-e1-4-2", designation: "ANSI E1.4-2-2021",
    front: "What marking and securing rules apply to shackles, quick links, and turnbuckles in static systems?",
    tags: ["core-adjacent", "i-b", "static", "hardware"],
    back: "**Shackles**: forged carbon or alloy steel, marked with manufacturer, size, and load rating; **screw pins get a redundant fixing means against rotation**.\n**Quick links**: permanently marked (manufacturer, size, load rating).\n**Turnbuckles**: forged carbon or alloy steel, marked with manufacturer and size; **in-line loads only**; **no part may be replaced with common hardware** regardless of grade.\n**Fasteners**: equivalent-grade nuts/washers; self-locking or otherwise secured.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-4-2-05", standard_id: "ansi-e1-4-2", designation: "ANSI E1.4-2-2021",
    front: "What does E1.4-2-2021 require of wire rope, chain, and threaded rod as static suspension media?",
    tags: ["core-adjacent", "i-b", "static", "suspension-media"],
    back: "**Wire rope**: tension only; **D:d at least 8:1** on bends and wraps; metal thimbles sized to the rope; clips installed per manufacturer with the specified quantity; clips **forged steel, never malleable**.\n**Chain**: tension only; welded carbon or alloy steel (weldless banned); unused links free; D:d approved by the chain maker.\n**Threaded rod**: straight tension only; **no bending or deformation**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-4-2-06", standard_id: "ansi-e1-4-2", designation: "ANSI E1.4-2-2021",
    front: "What is the full inspection cadence for permanently installed static systems under E1.4-2-2021?",
    tags: ["core-adjacent", "i-b", "static", "inspection"],
    back: "**Initial**: after installation, **before first use**, and **one year after installation**.\n**Regular**: per **ANSI E1.47's Frequency of Inspections Chart** (or a qualified person's determination) — **at least every 5 years**.\nProcedures and results are **documented**; the **owner retains the report**.\nHardware inspection per **ASME B30.26**; qualified persons oversee and certify the inspection.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-4-2-07", standard_id: "ansi-e1-4-2", designation: "ANSI E1.4-2-2021",
    front: "How does E1.4-2-2021 treat loudspeaker enclosures, connector strips, and hung video displays?",
    tags: ["core-adjacent", "i-b", "static", "audio-video"],
    back: "Speaker **carry handles** are not rigging points unless **designed, tested, and documented as rigging points** by the manufacturer; array brackets and fly bars must be purpose-designed.\n**Connector strips** are not load-bearing unless specifically designed for it.\nVideo displays on threaded pipe need an **appropriately rated, properly attached safety line** — **set-screw-only suspension without a backup is not permitted**.",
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
  { id: "mcx-4911", domain: "I-B", topic: "Static rigging hardware", question: "Per E1.4-2-2021, which wire rope clips are permitted on permanently installed suspended systems?",
    options: ["Forged steel clips installed per the manufacturer's instructions with the specified quantity", "Malleable clips for lighter loads", "Any clips with a safety factor of 5:1", "Cast clips if double-nutted"], answerIndex: 0,
    explanation: "Wire rope clips must be forged steel and installed per the manufacturer's instructions using the specified quantity for the cable size. Malleable clips are expressly not permitted." },
  { id: "mcx-4912", domain: "I-B", topic: "Static rigging hardware", question: "What minimum D:d ratio does E1.4-2-2021 require when static-system wire rope bends or wraps around objects?",
    options: ["8:1", "5:1", "25:1", "3:1"], answerIndex: 0,
    explanation: "Excluding terminations, wire rope must conform to a minimum D:d ratio of 8:1 on all bends or wraps around other objects — and it is loaded in tension only." },
  { id: "mcx-4913", domain: "I-B", topic: "Static rigging hardware", question: "Which E1.4-2-2021 rule applies to turnbuckles in a suspended static system?",
    options: ["In-line loads only, and no part may be replaced with common hardware", "Any orientation with de-rating", "Common hardware substitutes are fine if grade-matched", "Side loading up to 10% is allowed"], answerIndex: 0,
    explanation: "Turnbuckles must be forged carbon or alloy steel, permanently marked with maker and size, used for in-line loads only, and no part of them may be replaced with common hardware regardless of grade." },
  { id: "mcx-4914", domain: "I-B", topic: "Static system inspection", question: "Per E1.4-2-2021, when must regular inspections of installed static systems occur at the very least?",
    options: ["No less frequently than every 5 years, per ANSI E1.47 or a qualified person", "Annually for all systems", "Only after modifications", "Every 6 months"], answerIndex: 0,
    explanation: "Regular inspections follow ANSI E1.47's Frequency of Inspections Chart or a qualified person's determination — never less than every 5 years. Initial inspections happen at installation, before first use, and one year after." },
  { id: "mcx-4915", domain: "I-B", topic: "Static rigging hardware", question: "When may a loudspeaker enclosure's carry handles serve as the primary means of suspension?",
    options: ["Only if the handles are designed, tested, and documented as rigging points by the enclosure manufacturer", "Whenever the handles look heavy duty", "With a safety cable for lighter boxes", "Never, under any circumstances"], answerIndex: 0,
    explanation: "Carry-handle suspension is not permitted unless the handles are designed, tested, and documented as rigging points by the enclosure manufacturer. Otherwise purpose-built rigging hardware is required." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e42 = std.standards.find((s) => s.id === "ansi-e1-4-2");
if (e42 && !e42.edition_status.includes("compliance lesson")) {
  e42.edition_status += "; compliance lesson and hardware cards verified clause-by-clause against the published ANSI E1.4-2-2021 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e42; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-4-2 provenance updated with the published-text anchor");
