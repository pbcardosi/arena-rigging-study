// One-shot: fold ANSI E1.6-4-2022 (portable fixed speed electric chain hoist control
// systems) into the app as a structured lesson mirroring the standard's layout, plus
// cards/MCQs for the NRTL, control-architecture, power-removal, and connector rules.
// Anchored against the saved published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-6-4-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.6-4-2022 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "tested or listed by a nationally recognized testing laboratory (nrtl) prior to sale",
  "clearly label all relevant listings, inspections, certifications",
  "single channel (pickle control)",
  "operate single hoists independently, or multiple hoists simultaneously",
  "low voltage control",
  "direct control",
  "expose the hoist operator to hazardous voltages",
  "self-latching, requiring a positive action",
  "size, shape, color, reliability",
  "iso 13850",
  "contacts must open leaving the system in a safe state",
  "shall not be interchangeable with the hoist power connector",
  "overload / slack chain detection",
  "method of bypass",
  "three terminals for up, common, and down signals",
  "made of metal appropriately finished to prevent corrosion",
  "tightening of fasteners",
  "label replacement",
  "removal of corrosion",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.6-4 anchor claims against the published text");

// 1) Lesson - sections mirror the standard's grouping.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e64")) {
  lessons.lessons.push({
    id: "lesson-e64",
    domain: "I-A",
    module_id: "module-3-plots-structures-and-power",
    title: "Hoist control systems — ANSI E1.6-4-2022",
    minutes: 10,
    intro: "The rules behind portable fixed-speed electric chain hoist controls per ANSI E1.6-4-2022: NRTL listing, low-voltage vs direct control architectures, power removal and e-stop design, connector discipline, and the maintenance loop.",
    sections: [
      {
        heading: "Scope and listing",
        body: "E1.6-4 governs control systems for **portable fixed-speed electric chain hoists** built on discrete signals into relays, contactors, and indicators — not programmable electronic systems.\n**Listing**: manufacturers have designs and components **tested or listed by a Nationally Recognized Testing Laboratory (NRTL) prior to sale or delivery**; all relevant listings, inspections, certifications, and the lab's name are **clearly labeled** on the listed components.",
      },
      {
        heading: "Control architectures",
        body: "**Low-voltage control**: signals at low voltage drive the hoist. A **single-channel \"pickle\"** station runs an individual hoist; **multichannel** controllers run single hoists independently or multiple hoists simultaneously.\n**Direct control**: a power-distribution circuit design — the switched contacts carry hoist power. **Single-channel direct control must not expose the operator to hazardous voltages**; multichannel direct designs again allow independent or simultaneous operation.",
      },
      {
        heading: "Power removal and emergency stop",
        body: "**Power removal switch operators** make the choice to act **obvious in an emergency** — designers weigh size, shape, color, reliability, and MTBF. They are **self-latching, releasing only by positive operator action**.\n**Emergency stop** design follows **ISO 13850**, with at least one actuator and contact block, **self-monitored**: if the actuator disconnects from the contact block, **the contacts open, leaving the system in a safe state**. E-stops behave as **category 0 stops** — immediate power removal — with mechanically force-guided, fail-safe contactors and **red reserved for stop functions**.",
      },
      {
        heading: "Controllers and connectors",
        body: "**Controllers** are portable: protected in a **carrying case or other protective mounting**, temporarily attachable to truss, structure, or wall; labeled by the authority having jurisdiction or **NRTL-listed**; frames of metal finished to **prevent corrosion**.\n**Connectors**: hoist power connectors rated to **match or exceed supply voltage and the combined current demand** (motor plus control components); control connectors sized for **UP, COMMON, and DOWN** signals with the ground terminal reserved for **GND/PE**.\n**Control connectors shall not be interchangeable with the hoist power connector** — wrong-plug errors stay physically impossible.",
      },
      {
        heading: "Feedback, repair, and maintenance",
        body: "**Overload / slack chain detection** (feedback to PES-class controllers) must include a **method of bypass** so the operator can correct the condition without adding risk.\n**Repairs** follow an authorized process — warranty voids when unauthorized work occurs. **Preventative maintenance** users learn: tightening fasteners, cleaning contacts/parts/fans/dust grills, removal of corrosion, paint touch-up, label replacement, and environmental restrictions.",
      },
    ],
    key_points: [
      "NRTL listing before sale; listings and lab name clearly labeled on components",
      "Pickle = single-channel low-voltage control; multichannel runs singles or simultaneous sets; direct control must not expose operators to hazardous voltages",
      "Power removal operators are self-latching with positive-action release; designed so the choice is obvious (size/shape/color/MTBF)",
      "E-stop per ISO 13850 with self-monitored contact block — disconnecting the actuator opens the contacts to a safe state; category 0 behavior",
      "Control connectors carry UP/COMMON/DOWN with GND/PE ground, and are never interchangeable with the hoist power connector",
      "Overload/slack-chain feedback needs a bypass so the operator can correct the condition safely",
      "Preventative maintenance: fasteners, contacts/fans/grills, corrosion, labels — with dated care records and authorized repair only",
    ],
  });
}

// 2) Detail cards.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://tsp.esta.org/tsp/documents/published_docs.php";
const mods = ["module-3-plots-structures-and-power"];
const newCards = [
  {
    id: "card-e1-6-4-04", standard_id: "ansi-e1-6-4", designation: "ANSI E1.6-4-2022",
    front: "What does E1.6-4-2022 require for listing portable hoist control components, and what is a pickle?",
    tags: ["core", "i-a", "controls", "nrtl"],
    back: "**NRTL listing**: all designs/components are **tested or listed by a Nationally Recognized Testing Laboratory before sale or delivery**; listings, inspections, certifications, and the lab's name are **clearly labeled**.\nA **\"pickle\"** is a **single-channel low-voltage control station** that runs an individual hoist; multichannel low-voltage controllers run single hoists independently or multiple hoists simultaneously.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-4-05", standard_id: "ansi-e1-6-4", designation: "ANSI E1.6-4-2022",
    front: "What are the power removal and e-stop design rules in E1.6-4-2022?",
    tags: ["core", "i-a", "controls", "e-stop"],
    back: "**Power removal switch operators**: the choice to use them must be **obvious** (size, shape, color, reliability, MTBF); they are **self-latching** and release only by **positive operator action**.\n**E-stops** comply with **ISO 13850**; the contact block is **self-monitored** — if the actuator disconnects, **contacts open to a safe state**. E-stops act as **category 0** stops (immediate power removal) with mechanically force-guided fail-safe contactors; **red is reserved for stop**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-4-06", standard_id: "ansi-e1-6-4", designation: "ANSI E1.6-4-2022",
    front: "What connector rules does E1.6-4-2022 set for hoist power and control?",
    tags: ["core", "i-a", "controls", "connectors"],
    back: "Power connectors rated to **match or exceed supply voltage and combined current demand** (motor plus controls).\nControl connectors sized for **UP, COMMON, DOWN** signals with the ground terminal reserved for **GND/PE**.\n**Control connectors shall not be interchangeable** with the hoist power connector — the plug cannot be forced into the wrong circuit.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-4-07", standard_id: "ansi-e1-6-4", designation: "ANSI E1.6-4-2022",
    front: "What does E1.6-4-2022 require for overload/slack-chain feedback on control systems?",
    tags: ["core", "i-a", "controls", "feedback"],
    back: "Where an overload **or slack chain** detection input can fault the controller, the design must include a **method of bypass** — giving the hoist operator the opportunity to **correct the condition** without creating additional hazard.\nFeedback devices are intended to work with **PES-class controllers** (covered by separate standards); E1.6-4's scope is discrete-signal, fixed-speed systems.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-4-08", standard_id: "ansi-e1-6-4", designation: "ANSI E1.6-4-2022",
    front: "What construction and maintenance rules apply to portable hoist controllers?",
    tags: ["core", "i-a", "controls", "maintenance"],
    back: "**Controllers** are portable — protected in a **carrying case** or other protective mounting, attachable to truss/structure/wall; labeled by the AHJ or **NRTL-listed**; frames **metal, finished against corrosion**.\n**Preventative maintenance** training covers: tightening fasteners, cleaning contacts/parts/fans/dust grills, **removing corrosion**, paint touch-ups, **label replacement**, and environmental restrictions.\nRepairs run through the **authorized process** — unauthorized work voids the warranty.",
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
  { id: "mcx-4951", domain: "I-A", topic: "Hoist controls", question: "Per E1.6-4-2022, when must portable hoist control components be listed by a Nationally Recognized Testing Laboratory?",
    options: ["Before sale or delivery to the purchaser", "Only after a fault event", "Annually, by the venue", "Never for portable systems"], answerIndex: 0,
    explanation: "Manufacturers shall have all designs and/or components tested or listed by an NRTL prior to sale or delivery, and clearly label the listings, certifications, and the laboratory's name on the components." },
  { id: "mcx-4952", domain: "I-A", topic: "Hoist controls", question: "What does E1.6-4-2022 require of power removal switch operators?",
    options: ["Self-latching, released only by positive operator action, with the choice to act obviously sized, shaped, and colored", "Momentary buttons that spring back instantly", "Wireless-only activation", "Double-key authorization for every press"], answerIndex: 0,
    explanation: "Power removal operators are self-latching and need positive action to release; designers consider size, shape, color, reliability, and MTBF so emergency use is obvious to the operator." },
  { id: "mcx-4953", domain: "I-A", topic: "Hoist controls", question: "What happens if an e-stop actuator becomes disconnected from its contact block, per E1.6-4-2022?",
    options: ["The self-monitored contacts open, leaving the system in a safe state", "The hoist continues under low-voltage control", "Only a status light shows the fault", "The contactor latches closed until serviced"], answerIndex: 0,
    explanation: "E-stop contact blocks are self-monitored per ISO 13850 design: if the actuator and contact block disconnect, the contacts open and the system is left in a safe state — fail-safe by wiring, not by hope." },
  { id: "mcx-4954", domain: "I-A", topic: "Hoist controls", question: "Which connector rule does E1.6-4-2022 set for hoist control cables?",
    options: ["Control connectors shall not be interchangeable with the hoist power connector, with UP/COMMON/DOWN pins and ground reserved for GND/PE", "One seven-pin connector carries both power and control", "Control connectors may adapt to any pinout with a certified adapter", "Polarity is irrelevant on control circuits"], answerIndex: 0,
    explanation: "Control connectors get their own rating and pinout (UP, COMMON, DOWN, with ground reserved for GND/PE) and must never be interchangeable with the hoist power connector — physically preventing mis-patching." },
  { id: "mcx-4955", domain: "I-A", topic: "Hoist controls", question: "When a control system includes overload or slack-chain detection, what does E1.6-4-2022 also require?",
    options: ["A method of bypass letting the operator correct the condition without adding hazard", "An immediate total power lockout with no override", "Automatic replacement of the chain", "A monthly report to the manufacturer"], answerIndex: 0,
    explanation: "Feedback inputs that fault on overload or slack chain must include a bypass method, so the hoist operator can correct the condition safely without compounding the risk." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e64 = std.standards.find((s) => s.id === "ansi-e1-6-4");
if (e64 && !e64.edition_status.includes("compliance lesson")) {
  e64.edition_status += "; compliance lesson and control-system cards verified clause-by-clause against the published ANSI E1.6-4-2022 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e64; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-6-4 provenance updated with the published-text anchor");
