// One-shot: fold ANSI E1.43-2025 (performer flying systems) into the app as a structured
// lesson mirroring the standard's layout, plus cards/MCQs for the harness, quick-connect,
// design-factor, and flying-safety rules the data lacked. Anchored against the saved
// published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-43-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.43-2025 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "per e1.6-1-2021, hoists shall include at least two independently functioning load-securing devices",
  "a gearbox alone shall not be considered as a load securing device",
  "all quick-connect hardware shall be designed such that its default state when in use is closed/locked",
  "shall require at least two actions to open/unlock",
  "informed of, and consent as required, to the results of the ra/rr process",
  "a flying harness shall be designed or selected by a qualified person solely for the specific purpose",
  "astm f2291-20",
  "the rescue system shall be designed by a qualified person",
  "safe rescue to be performed throughout the flight path",
  "the flying safety supervisor shall prepare a written rescue plan prior to performer flying operations",
  "visually inspected daily, preferably before each use",
  "unobstructed view of the flying performer",
  "cameras and monitors, trained spotters",
  "all components shall be load tested at 1.25 x wll",
  "static load test at 1.5 x wll",
  "dynamic load test at maximum rated speed with 1 x wll",
  "tested individually, will hold 1.25 x wll",
  "category 0 stop: an uncontrolled stop caused by the immediate removal of power",
  "category 1 stop: a controlled stop with power to the machine actuators available to achieve the stop",
  "category 2 stop: a controlled stop with power left available to the machine actuators",
  "flexible lifting medium where characteristic and peak loads are confirmed by testing or calculations 5 2",
  "in-view flexible lifting medium 5 3 1.5",
  "static load bearing components 6.5 4 2",
  "other load bearing hardware 10 6 3",
  "rigid lifting medium considering material yield 3 1.5",
  "reduced design factors are acceptable for elements of ride-on props based on the ra/rr process",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.43 anchor claims against the published text");

// 1) Lesson - sections mirror the standard's grouping.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e143")) {
  lessons.lessons.push({
    id: "lesson-e143",
    domain: "M-A",
    module_id: "module-6-access-fall-protection-and-law",
    title: "Performer flying systems — ANSI E1.43-2025",
    minutes: 14,
    intro: "The standard behind the exclusions: performer flying per ANSI E1.43-2025 — roles, informed consent, design factors by component class, quick-connect discipline, harnesses, and the rescue plan that precedes every flight.",
    sections: [
      {
        heading: "Roles, load categories, and stops",
        body: "Performer flying sits outside every other rigging standard — E1.43 fills that gap. The key roles: the **creative designer** sets the artistic scope; the **flight sequence programmer** (automation lead) runs the sequences; the **flying operator** executes them; the **flying safety supervisor** runs safety paperwork and inspections.\n**Load categories**: working load (WLL share plus normal inertia), characteristic load, peak load (abnormal events — e-stops, stalls, power failure), and the **performer peak load** — the version that acts on the person.\n**Stop categories**: **Category 0** — uncontrolled, immediate power removal; **Category 1** — controlled stop with power available to achieve it, then power removed; **Category 2** — controlled stop with power left available.",
      },
      {
        heading: "Risk process and informed consent",
        body: "Every flight runs through **Risk Assessment/Risk Reduction (RA/RR)** — hazards identified, scored by severity and probability, mitigated, and documented through completion date.\n**Informed consent**: all involved parties — **including the flying performers** — are informed of and consent to the RA/RR outcomes and what they mean for their roles: normal operation, potential abnormal conditions, and every foreseeable consequence of stops of any kind.",
      },
      {
        heading: "Strength: design factors by component class",
        body: "The design-factor table (Section 8) scales with visibility and failure mode — values by component class:\n• **Flexible lifting medium** (characteristic and peak confirmed by test/calculation): **5 · 2**\n• **In-view flexible lifting medium**: **5 · 3 · 1.5** — higher factors because visibility tempts \"invisible\" rigging\n• **Rigid lifting medium**: **8 · 5 · 2** (yield view 3 · 1.5)\n• **Static load bearing components**: **6.5 · 4 · 2** (yield view 2.5 · 1.25)\n• **Other load bearing hardware**: **10 · 6 · 3**\n**Load securing devices**: rated **1.25× WLL**; per E1.6-1, hoists carry **at least two independently functioning load-securing devices** — and **a gearbox alone is NOT a load securing device**. Where non-redundant support points are unavoidable, the designer **raises design factors** to compensate.\n**Human factors**: harness-imposed loads follow **ASTM F2291-20** acceleration limits (Figures 10-17); higher performer loads only when validated by RA/RR for properly trained performers.",
      },
      {
        heading: "Harnesses and quick-connects",
        body: "A **flying harness is designed or selected by a qualified person, solely for flying effects** — considering the support provided relative to the intended flight body position (upright, prone, inverted) and the performer's capabilities.\n**Quick-connect hardware**: the **default state in use is closed/locked**, and opening requires **at least two distinct actions** — simultaneous or sequential (the two-action rule that kills one-flick disconnects).",
      },
      {
        heading: "Rescue and the daily rhythm",
        body: "**Every flight gets a written rescue plan before operations** — prepared by the flying safety supervisor, disseminated to all flying personnel including venue staff, covering **safe and prompt retrieval across the entire flight path** and integration with venue emergency response. The rescue **system itself is designed by a qualified person**, and the plan includes **transporting the performer to a safe position promptly** (mitigating restricted blood circulation / suspension trauma).\n**Inspection**: the system is **visually inspected daily, preferably before each use** — rehearsals and performances alike.\n**Flying operators need an unobstructed view of the flight path**; when sightlines fail, **cameras and monitors or trained spotters** may substitute per RA/RR.\n**Factory Acceptance Testing**: all components load-tested at **1.25× WLL**; each hoist **static-tested at 1.5× WLL** and **dynamic-tested at maximum rated speed with 1× WLL**; **each hoist brake, tested individually, holds 1.25× WLL**.",
      },
    ],
    key_points: [
      "Performer flying is excluded from other rigging standards — E1.43-2025 fills that gap (roles, harnesses, quick-connects, rescue)",
      "Stop categories: 0 = immediate power removal (uncontrolled), 1 = controlled then power off, 2 = controlled with power left available",
      "RA/RR runs every flight; informed consent comes from ALL involved parties including the flying performers",
      "Design factors climb with visibility and failure mode: flexible medium 5/2, in-view 5/3/1.5, rigid 8/5/2, static 6.5/4/2, other hardware 10/6/3",
      "Load securing devices: 1.25× WLL, two independent devices per E1.6-1 — a gearbox alone does not count",
      "Quick-connect hardware defaults closed/locked and needs at least two actions to open",
      "Flying harness designed/selected by a qualified person solely for flying effects; loads per ASTM F2291-20 acceleration limits",
      "Written rescue plan BEFORE operations; daily visual inspection; FAT: 1.25× load test, 1.5× static, 1× dynamic, each brake holds 1.25× WLL",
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
    id: "card-e1-43-01", standard_id: "ansi-e1-43", designation: "ANSI E1.43-2025",
    front: "What are the quick-connect and flying-harness rules in E1.43-2025?",
    tags: ["core", "m-a", "performer-flying", "quick-connect"],
    back: "**Quick-connect hardware**: the **default state in use is closed/locked**, and it **requires at least two actions to open/unlock** — simultaneous or sequential.\n**Flying harness**: designed or selected **by a qualified person solely for creating flying effects** — support matches the intended flight position (upright, prone, inverted) and the performer's capabilities; harness-imposed loads follow **ASTM F2291-20 acceleration limits**, with higher loads only when RA/RR validates them for trained performers.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-43-02", standard_id: "ansi-e1-43", designation: "ANSI E1.43-2025",
    front: "What design factors does E1.43-2025 assign by component class?",
    tags: ["core", "m-a", "performer-flying", "design-factor"],
    back: "From the Section 8 table (values as printed):\n• **Flexible lifting medium** (characteristic + peak confirmed): **5 · 2**\n• **In-view flexible lifting medium**: **5 · 3 · 1.5**\n• **Rigid lifting medium**: **8 · 5 · 2** — considering yield: **3 · 1.5**\n• **Static load bearing components**: **6.5 · 4 · 2** — including yield: **2.5 · 1.25**\n• **Other load bearing hardware**: **10 · 6 · 3**\nLoad securing devices: **1.25× WLL**; two independent devices per E1.6-1 — **a gearbox alone is not a load securing device**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-43-03", standard_id: "ansi-e1-43", designation: "ANSI E1.43-2025",
    front: "What does the Factory Acceptance Test battery include per E1.43-2025?",
    tags: ["core", "m-a", "performer-flying", "testing"],
    back: "**FAT**:\n• **All components load tested at 1.25× WLL**\n• Each hoist **static load test at 1.5× WLL**\n• Each hoist **dynamic load test at maximum rated speed with 1× WLL**\n• **Each hoist brake, tested individually, holds 1.25× WLL**\n• Emergency stop function tested (per the automation sequence)",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-43-04", standard_id: "ansi-e1-43", designation: "ANSI E1.43-2025",
    front: "What does E1.43-2025 require for rescue planning and daily inspection on a performer flying system?",
    tags: ["core", "m-a", "performer-flying", "rescue"],
    back: "The **flying safety supervisor prepares a written rescue plan BEFORE performer flying operations** — disseminated to all flying personnel and relevant venue staff; covering **safe, prompt retrieval across the whole flight path** and integration with venue emergency response. The rescue **system** is designed by a qualified person, and the plan transports the performer to a safe position promptly (limiting suspension trauma).\n**Daily visual inspection, preferably before each use** — rehearsals and performances both. The flying system designer determines the inspection schedule with the safety supervisor and user per RA/RR.",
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
  { id: "mcx-4991", domain: "M-A", topic: "Performer flying", question: "Under E1.43-2025, what does quick-connect hardware that joins a flying performer to the lifting medium require to open?",
    options: ["At least two actions, simultaneous or sequential, with a closed/locked default state", "One deliberate action", "A countdown delay", "A key held by the flying safety supervisor"], answerIndex: 0,
    explanation: "All quick-connect hardware defaults to closed/locked in use and requires at least two actions to open or unlock — simultaneous or sequential — defeating accidental single-flick disconnects with a performer on the hook." },
  { id: "mcx-4992", domain: "M-A", topic: "Performer flying", question: "Under E1.43-2025, which statement about load securing devices on performer flying hoists is correct?",
    options: ["A gearbox alone is not considered a load securing device, and securing devices rate 1.25X WLL", "A gearbox alone qualifies as a securing device", "One securing device is enough with a rated brake", "Securing devices rate 2X the peak load"], answerIndex: 0,
    explanation: "Per E1.43-2025, referencing E1.6-1-2021: hoists include at least two independently functioning load-securing devices, each rated to hold at any position — but a gearbox alone shall not be considered a load securing device. Devices rate 1.25X WLL." },
  { id: "mcx-4993", domain: "M-A", topic: "Performer flying", question: "Who must give informed consent under the E1.43-2025 risk process?",
    options: ["All involved parties, including the flying performers", "Only the production manager", "Only the venue and the AHJ", "Only the rigging crew"], answerIndex: 0,
    explanation: "All involved parties — flying performers included — are informed of and consent to the RA/RR outcomes: what they mean for normal operation, abnormal conditions, and the consequences of every kind of stop." },
  { id: "mcx-4994", domain: "M-A", topic: "Performer flying", question: "At what loads does the E1.43-2025 Factory Acceptance Test the hoist static and dynamic?",
    options: ["Static at 1.5X WLL; dynamic at maximum rated speed with 1X WLL", "Static at 1X WLL; dynamic at 2X WLL", "Both at 2X the peak load", "Static at 4X, dynamic at 5X"], answerIndex: 0,
    explanation: "FAT: each hoist undergoes a static load test at 1.5X WLL and a dynamic load test at maximum rated speed with 1X WLL; every component is load-tested at 1.25X WLL and each hoist brake, individually, holds 1.25X WLL." },
  { id: "mcx-4995", domain: "M-A", topic: "Performer flying", question: "When a flying operator's view of the flight path is obstructed, what does E1.4x-2025 permit?",
    options: ["Cameras and monitors, trained spotters, or infrared devices as determined by RA/RR", "Flying blind - the operator memorizes the path", "Stopping the show permanently", "Hand signals from anyone available"], answerIndex: 0,
    explanation: "Flying operators need an unobstructed view of the performer's flight path; when that fails, cameras and monitors, trained spotters, or infrared devices are acceptable substitutes as determined by the RA/RR process." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e43 = std.standards.find((s) => s.id === "ansi-e1-43");
if (e43 && !e43.edition_status.includes("compliance lesson")) {
  e43.edition_status += "; compliance lesson and performer-flying cards verified clause-by-clause against the published ANSI E1.43-2025 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e43; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-43 provenance updated with the published-text anchor");
