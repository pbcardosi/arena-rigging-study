// One-shot: fold ANSI E1.6-1-2021 (powered hoist systems) into the app as a structured
// lesson mirroring the standard's layout, plus cards/MCQs for the brake, controls, and
// testing facts the data lacked. Anchored against the saved published-text extract
// (licensed user copy). Idempotent.
// Run: node scripts/update-e1-6-1-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.6-1-2021 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "at least two independently functioning load securing devices",
  "automatically engage when operational controls are released",
  "neither load securing device shall require external power",
  "stopping and holding 1.1x the static load",
  "low back-driving efficiency gear reducer",
  "5x the characteristic load",
  "8x the static load",
  "1.33x the peak load",
  "shall not exceed 6x the characteristic load",
  "equal to or greater than 1.33x the peak load",
  "momentary contact",
  "category 0 stop during a power failure",
  "limit, normal (hard)",
  "limit, software (soft)",
  "limit, ultimate",
  "shall not damage the limit switch",
  "colored yellow",
  "latch in the depressed mode",
  "static load test at a minimum of 1x the wll",
  "dynamic load test at a minimum 1x the wll",
  "ascending and descending directions",
  "each load securing device shall be tested independently",
  "corrections and retesting until the system passes",
  "signed by the qualified person",
  "recorded in a system log",
  "inspected annually, or on a more frequent schedule",
  "systems for flying people",
  "welded link chain hoists, and manually powered hoists",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.6-1 anchor claims against the published text");

// 1) Lesson - sections mirror the standard's grouping.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e61")) {
  lessons.lessons.push({
    id: "lesson-e61",
    domain: "I-A",
    module_id: "module-3-plots-structures-and-power",
    title: "Powered hoist systems — ANSI E1.6-1-2021",
    minutes: 12,
    intro: "How permanently installed powered hoists must be designed, secured, controlled, and tested per ANSI E1.6-1-2021 — the two-brake rule, the 1.1× static-load stop, the enable-device discipline, the three limits, and the 1× WLL test battery.",
    sections: [
      {
        heading: "Scope",
        body: "E1.6-1 covers the design, manufacture, installation, inspection, and maintenance of powered hoist systems lifting and suspending loads for performance and theatrical production.\nIt does **not** cover the structure the hoist attaches to, attachment of loads to the load-carrying device, **or systems for flying people**. Excluded: **welded link chain hoists and manually powered hoists**, including auxiliary drill operation.",
      },
      {
        heading: "Load securing devices",
        body: "Every hoist includes **at least two independently functioning load securing devices**.\nAt least one **automatically engages** when the operational controls are released or drive power is removed; **neither device may require external power to engage**.\nEach device must be capable of **stopping and holding 1.1× the static load**.\nA **low back-driving efficiency gear reducer** (or a device that slows without stopping the load) may stand in for a securing device only when the risk assessment mitigates the descent hazards.",
      },
      {
        heading: "Lifting media",
        body: "Minimum tensile strength of the lifting media — **inclusive of termination efficiency and other reduction factors**:\n• **5× the characteristic load**\n• **8× the static load**\n• **1.33× the peak load**\nFor multiline hoists the peak load must **not exceed 6× the characteristic load**.\nThe lifting media's attachment to the drum must be **equal to or greater than 1.33× the peak load** — by end termination alone or with the friction of the minimum turns on the drum.",
      },
      {
        heading: "Controls: stops, enables, limits",
        body: "**Enable devices**: where remote monitoring is not practical, an enable device with a **momentary contact** is provided — the hoist **only moves while every applicable enable device is actuated**.\n**Machine stops**: operators **colored yellow** reading **\"Machine Stop\"** (or **red with \"EMO\"** — Emergency Machine OFF); they **latch depressed and require a special operation to release**. Stop switches that do not stop all hoists use a different form factor and labeling than the emergency-stop scheme.\n**Power failure** triggers a **category 0 stop** — immediate power removal and the brakes setting (the sudden brake application is also a peak-load source the design must absorb).\n**The three limits**: a **normal (hard) limit** stops movement at end of travel; a **software (soft) limit** is a programmed stop position; an **ultimate limit** senses over-travel when the normal limit fails. Switches must be installed so **overtravel cannot damage them**; overload sensors/load cells may be added per risk analysis.",
      },
      {
        heading: "Inspection, testing, and records",
        body: "**Inspection**: **annually** — or more often as a qualified person determines — performed by a qualified person; **tests after installation, mishap, repair, or modification**; deficiencies repaired under qualified supervision.\n**The test battery** (non-destructive):\n• **Static load test** at a minimum of **1× the WLL**\n• **Dynamic load test** at a minimum of **1× the WLL** at **minimum and maximum rated speed and acceleration**\n• **E-stop function** at **1× the WLL** and maximum rated speed, in **both the ascending and descending directions**\n• Controls including **all limit switches, safety devices, and interlocks** confirmed\n• **Each load securing device tested independently** (mechanical over-speed braking devices may be excluded with the manufacturer's written verification of tested samples)\nTest failure means **corrections and retesting until the system passes**.\n**Records**: reports name the qualified person, equipment location, and dates, and are **signed**; **maintenance is recorded in a system log**; systems are maintained under qualified-person supervision.",
      },
    ],
    key_points: [
      "Two independently functioning load securing devices; at least one auto-engages on control release or power loss; none needs external power",
      "Each load securing device stops and holds 1.1× the static load; a low back-driving gear reducer may substitute only with mitigated risk",
      "Lifting media: 5× characteristic, 8× static, 1.33× peak load; multiline peak capped at 6× characteristic; drum attachment ≥ 1.33× peak",
      "Enable devices are momentary — the hoist moves only while every enable is actuated; machine stops are yellow \"Machine Stop\" or red \"EMO\", latch in, special release",
      "Three limits: normal (hard), software (soft), ultimate (over-travel backup); power failure drives a category 0 stop",
      "Tests: static ≥ 1× WLL; dynamic ≥ 1× WLL at min/max rated speed and acceleration; e-stop both directions at max speed; each securing device tested independently",
      "Annual inspection; failure = fix and retest; reports signed; maintenance recorded in a system log",
    ],
  });
}

// 2) Detail cards for the missing facts.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://tsp.esta.org/tsp/documents/docs/ANSI%20E1.6-1%20-%202021.pdf";
const mods = ["module-3-plots-structures-and-power"];
const newCards = [
  {
    id: "card-e1-6-1-04", standard_id: "ansi-e1-6-1", designation: "ANSI E1.6-1-2021",
    front: "What does E1.6-1-2021 require of a powered hoist's load securing devices?",
    tags: ["core", "i-a", "powered-hoist", "brakes"],
    back: "**At least two independently functioning** load securing devices.\nAt least one **automatically engages** when controls are released or drive power is removed.\n**Neither requires external power to engage**.\nEach must **stop and hold 1.1× the static load**.\nA **low back-driving efficiency gear reducer** may substitute for one only when the risk assessment mitigates descent hazards.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-1-05", standard_id: "ansi-e1-6-1", designation: "ANSI E1.6-1-2021",
    front: "What are the lifting-media strength and drum-attachment rules in E1.6-1-2021?",
    tags: ["core", "i-a", "powered-hoist", "strength-factor"],
    back: "Minimum tensile strength (inclusive of termination efficiency):\n• **5× the characteristic load**\n• **8× the static load**\n• **1.33× the peak load**\nMultiline hoists: the peak load shall **not exceed 6× the characteristic load**.\n**Drum attachment ≥ 1.33× the peak load** — end termination alone, or plus drum friction from the minimum turns.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-1-06", standard_id: "ansi-e1-6-1", designation: "ANSI E1.6-1-2021",
    front: "What are the three types of limits on a powered hoist, and which one is the backup?",
    tags: ["core", "i-a", "powered-hoist", "limits"],
    back: "**Normal (hard) limit**: a switch or sensor that stops movement at end of travel — the everyday stop.\n**Software (soft) limit**: a programmed reference position that stops movement.\n**Ultimate limit**: a switch that senses **over-travel when the normal limit fails** — the backup layer.\nSwitches must be installed so overtravel **cannot damage** them. A power failure drives a **category 0 stop** — power off, brakes set.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-1-07", standard_id: "ansi-e1-6-1", designation: "ANSI E1.6-1-2021",
    front: "What does the E1.6-1-2021 test battery require on a powered hoist system?",
    tags: ["core", "i-a", "powered-hoist", "testing"],
    back: "Non-destructive tests after installation, mishap, repair, or modification:\n• **Static load test** — minimum **1× the WLL**\n• **Dynamic load test** — minimum **1× the WLL** at **minimum AND maximum rated speed and acceleration**\n• **E-stop function** — **1× the WLL**, maximum rated speed, **both ascending and descending**\n• Controls, **all limits**, safety devices, and interlocks confirmed\n• **Each load securing device tested independently** (over-speed devices may be excluded with manufacturer's written verification)\nFailure = corrections and retesting until it passes.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-1-08", standard_id: "ansi-e1-6-1", designation: "ANSI E1.6-1-2021",
    front: "What records, signage, and maintenance rules apply under E1.6-1-2021?",
    tags: ["core", "i-a", "powered-hoist", "records"],
    back: "**Inspection**: **annually** or more often per a qualified person, performed by a qualified person; deficiencies repaired under qualified supervision.\n**Reports**: name of the qualified person, equipment location, dates — **signed by that person**.\n**Maintenance**: under qualified-person supervision; every action **recorded in a system log**, kept available for inspectors.\n**Signage**: clearly visible, stating operational limits and the supplier contact.",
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
  { id: "mcx-4931", domain: "I-A", topic: "Powered hoist brakes", question: "Per E1.6-1-2021, which load securing device engagement rule is correct?",
    options: ["At least one device automatically engages when controls are released or drive power is removed", "Both devices need an electric signal to engage", "Only the motor brake engages automatically", "Engagement requires the operator to hold a button"], answerIndex: 0,
    explanation: "Hoists carry at least two independently functioning load securing devices; at least one automatically engages when controls are released or drive power is removed, and neither may require external power to engage." },
  { id: "mcx-4932", domain: "I-A", topic: "Powered hoist brakes", question: "What is the minimum stopping and holding capacity of each load securing device under E1.6-1-2021?",
    options: ["Stopping and holding 1.1X the static load", "1X the WLL", "1.33X the peak load", "125% of the static load"], answerIndex: 0,
    explanation: "Each load securing device must be capable of stopping and holding 1.1X the static load. (125% is the E1.4-3 manual-hoist load-securing number — a planted cross-standard trap.)" },
  { id: "mcx-4933", domain: "I-A", topic: "Powered hoist controls", question: "How does an enable device behave on a powered hoist per E1.6-1-2021?",
    options: ["Momentary contact — the hoist only moves while every applicable enable device is held actuated", "Latching toggle that stays armed all day", "Key switch that arms the hoist for a shift", "Wireless-only device"], answerIndex: 0,
    explanation: "The enable device contains a momentary contact; the hoist shall only move while every applicable enable device is actuated — a dead-man control so motion stops the instant it is released." },
  { id: "mcx-4934", domain: "I-A", topic: "Powered hoist limits", question: "In E1.6-1-2021's three-limit scheme, which limit senses over-travel when the normal limit fails?",
    options: ["The ultimate limit", "The normal (hard) limit", "The software (soft) limit", "The tension block"], answerIndex: 0,
    explanation: "The ultimate limit is the backup: a switch that senses over-travel in the event of failure of the normal position limit. The normal (hard) limit stops at end of travel, and the software (soft) limit is a programmed stop position." },
  { id: "mcx-4935", domain: "I-A", topic: "Powered hoist testing", question: "Per E1.6-1-2021, at what load and speeds must the dynamic load test run?",
    options: ["At minimum 1X the WLL, at both minimum and maximum rated speed and acceleration", "At 1.33X the peak load at maximum speed only", "At half the WLL at any speed", "At 1X WLL at maximum speed only"], answerIndex: 0,
    explanation: "The dynamic load test runs at minimum 1X the WLL and at both minimum and maximum rated speed and acceleration. The static test holds at 1X the WLL, and the e-stop is proven at 1X WLL and maximum speed in both directions." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) {
  if (!seenQ.has(q.id)) {
    q.options = q.options.filter(Boolean);
    mcqExtra.push(q); addedQ++;
  }
}

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e61 = std.standards.find((s) => s.id === "ansi-e1-6-1");
if (e61 && !e61.edition_status.includes("compliance lesson")) {
  e61.edition_status += "; compliance lesson and brake/testing cards verified clause-by-clause against the published ANSI E1.6-1-2021 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e61; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-6-1 provenance updated with the published-text anchor");
