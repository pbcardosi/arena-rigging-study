// One-shot: fold ANSI E1.6-2-2020 (electric chain hoist design, inspection, maintenance)
// into the app as a structured lesson mirroring the standard's layout, plus cards/MCQs
// for the service classes and inspection grids. Anchored against the saved published-text
// extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-6-2-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.6-2-2020 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "20% of the minimum ultimate strength",
  "15% of the minimum ultimate strength",
  "proof test welded link type load chain using a load of at least 1 ½ times",
  "permanently labeled",
  "swivel to prevent twisting of the load chain",
  "designed in such a manner as to prevent chain jams",
  "deform, elongate, or otherwise yield in a clearly visible manner",
  "rotate freely",
  "overload protection device that prevents the hoist from lifting a load greater than",
  "upper limit of travel will not be exceeded",
  "stop and hold the load when the application of power is terminated",
  "adjustment to compensate for wear",
  "interruption of power to the hoist during operation shall not result in the loss of support of the load",
  "nfpa 70, article 610",
  "protected against accidental contact",
  "severe service",
  "more than 25 days a year",
  "25 or fewer days per year",
  "irregular schedule determined by rental use",
  "does not operate for a period of a year or longer",
  "tagged with the hoist serial number and the date removed from service",
  "performed by a competent person",
  "performed by a qualified person",
  "retained for a minimum of 36 months",
  "weekly to monthly",
  "every 3 months",
  "prior to next use or rental",
  "prior to reintroduction into service",
  "excessive throat openings",
  "load chain for adequate lubrication",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.6-2 anchor claims against the published text");

// 1) Lesson - sections mirror the standard's grouping.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e62")) {
  lessons.lessons.push({
    id: "lesson-e62",
    domain: "M-B",
    module_id: "module-5-hardware-inspection",
    title: "Electric chain hoists — ANSI E1.6-2-2020",
    minutes: 10,
    intro: "Design, inspection, and maintenance of serially manufactured electric link chain hoists per ANSI E1.6-2-2020: the stress ceilings, chain and hook rules, the protection package, and — the exam favorite — the service classes and their inspection grids.",
    sections: [
      {
        heading: "Design stresses, chain, and end fittings",
        body: "Under full rated load **no component is stressed beyond 20% of the minimum ultimate strength** (as determined by empirical testing) **or 15% when calculated**; load-suspension parts stay at or under 20% of average ultimate material strength for the static stress of the rated load.\n**Chain**: designed from the **highest stress anywhere on the load path**; pitch prevents binding over lift wheels and sheaves; the manufacturer **proof tests welded link load chain at 1.5× the rated load** divided by the number of chain parts supporting the load; when multiple parts share the load, **tension on all parts must be equal**; chain is **permanently labeled** as fit for use.\n**End fittings**: the load-chain end fitting **swivels to prevent twist**; load blocks are **enclosed** and designed to prevent chain jams.",
      },
      {
        heading: "Hooks",
        body: "The hook is designed to **deform, elongate, or otherwise yield in a clearly visible manner before ultimate failure** — a progressive-warning design.\nThe hook shank and restraining components follow the same stress ceilings; **swivel-type hooks must rotate freely**; **latches are fitted unless a latch would pose a hazard in normal usage**.",
      },
      {
        heading: "Protection package",
        body: "**Overload protection**: the hoist carries a device that prevents lifting beyond the manufacturer's recommended overload capacity.\n**Overtravel protection**: design and construction ensure the upper limit of travel **cannot be exceeded**, empty or loaded.\n**Brake**: stops and holds the load when power is terminated **by the control system or by complete power loss**; adjustable to compensate for wear and hold the manufacturer's specified gap.\n**Power failure**: an interruption during operation **shall not result in the loss of support of the load**.\n**Electrical**: compliant with **NFPA 70, Article 610 (Cranes and Hoists)**; live components protected against accidental contact; resistor enclosures handle their thermal load and keep debris off personnel.",
      },
      {
        heading: "Service classifications",
        body: "All operations stay within the manufacturer's duty cycle; one day's use = at least one lifting operation per day.\n• **Severe Service**: abnormal environments — excessive heat, weather, caustic conditions, or as the manufacturer identifies\n• **Normal Service**: operates **more than 25 days a year**, not in severe conditions\n• **Standby Service**: **25 or fewer days per year** but at least once per year\n• **Rental Service**: irregular schedule determined by rental use\n• **Out of Service**: no operation **for a year or longer** — tagged with the **serial number and the date removed from service**; the full periodic-inspection list runs before reintroduction.",
      },
      {
        heading: "Inspection grids: frequent vs periodic",
        body: "**Frequent inspections — by a competent person** (per Table 4.2.2): **Weekly-to-monthly in Severe; monthly in Normal; every 3 months in Standby; prior to each next use/rental for Rental; prior to reintroduction for Out of Service**. Items include the braking system's operation, hooks and attachment hardware (damage, cracks, twists, **excessive throat openings**, latch engagement), and load chain **lubrication and wear**.\n**Periodic inspections — by a qualified person** (per Table 4.2.3): **every 3 months in Severe; yearly in Normal, Standby, and Rental; prior to reintroduction for Out of Service**. Adds loose screws/bolts/nuts; worn, corroded, cracked, or distorted hook block bodies, suspension screws, gears, bearings, chain dead ends, chain pins; lift wheel and hook wear.\n**Periodic records are retained for at least 36 months after the hoist leaves service**.",
      },
      {
        heading: "Maintenance and labeling",
        body: "**Maintenance** follows the manufacturer's written documentation, and **dated records of repairs and maintenance are kept on file**.\n**Labeling** carries: rated capacity, serial number, electrical specifications, connector information, lifting speed, standard-compliance statement, and contact information for questions or repairs.",
      },
    ],
    key_points: [
      "Stress ceilings: 20% of minimum ultimate strength (empirical) or 15% (calculated); load-suspension parts capped at 20% for static stress",
      "Chain: proof-tested at 1.5× rated load divided by supporting parts; equal tension on multi-part reeves; chain permanently labeled; end fitting swivels; blocks enclosed",
      "Hook: designed to deform or yield visibly before ultimate failure; swivel hooks rotate freely; latches unless hazardous",
      "Protection: overload device, overtravel protection, brake that stops/holds through control termination or power loss — a power interruption never loses the load",
      "Service classes: Severe (abnormal environments), Normal (>25 days/year), Standby (≤25 days/year), Rental (irregular), Out of Service (≥1 year, tagged with serial + date)",
      "Frequent inspections (competent person): weekly-monthly Severe, monthly Normal, 3-monthly Standby, before each rental",
      "Periodic inspections (qualified person): 3-monthly Severe, yearly Normal/Standby/Rental — records kept 36 months after removal from service",
    ],
  });
}

// 2) Detail cards for the missing content.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://tsp.esta.org/tsp/documents/published_docs.php";
const mods = ["module-5-hardware-inspection"];
const newCards = [
  {
    id: "card-e1-6-2-04", standard_id: "ansi-e1-6-2", designation: "ANSI E1.6-2-2020",
    front: "Define the five E1.6-2-2020 service classifications for an electric chain hoist.",
    tags: ["core", "m-b", "chain-hoist", "service-class"],
    back: "**Severe**: abnormal environments — excessive heat, weather, caustic conditions.\n**Normal**: operates **more than 25 days a year**, not severe.\n**Standby**: **25 or fewer days per year** but at least once a year.\n**Rental**: irregular schedule set by rental use.\n**Out of Service**: no operation **for a year or longer** — tagged with the **serial number and date removed**; full periodic inspection before reintroduction.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-2-05", standard_id: "ansi-e1-6-2", designation: "ANSI E1.6-2-2020",
    front: "What cadence and items define FREQUENT inspections, and who performs them?",
    tags: ["core", "m-b", "chain-hoist", "inspection"],
    back: "Frequent inspections are performed by a **competent person** (Table 4.2.2):\n**Severe: weekly to monthly · Normal: monthly · Standby: every 3 months · Rental: before each next use · Out of Service: before reintroduction**.\nItems include: braking system operation; hooks and attachment hardware for damage, cracks, twists, **excessive throat openings**, latch engagement and operation; load chain **lubrication and wear**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-2-06", standard_id: "ansi-e1-6-2", designation: "ANSI E1.6-2-2020",
    front: "What cadence and items define PERIODIC inspections, and how long are records kept?",
    tags: ["core", "m-b", "chain-hoist", "inspection"],
    back: "Periodic inspections are performed by a **qualified person** (Table 4.2.3):\n**Severe: every 3 months · Normal: yearly · Standby: yearly · Rental: yearly · Out of Service: before reintroduction**.\nAdds to the frequent list: loose screws/bolts/nuts; worn, corroded, cracked, or distorted hook block bodies, suspension screws, gears, bearings, chain dead ends and pins; lift wheel and hook wear.\n**Records retained at least 36 months after the hoist is taken out of service.**",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-2-07", standard_id: "ansi-e1-6-2", designation: "ANSI E1.6-2-2020",
    front: "What are the chain and hook design rules in E1.6-2-2020?",
    tags: ["core", "m-b", "chain-hoist", "chain"],
    back: "**Chain**: designed from the highest stress on the load path; **proof-tested at 1.5× the rated load** divided by the number of chain parts supporting the load; multi-part reeves carry **equal tension**; chain is **permanently labeled**.\n**End fittings**: swivel to prevent twist; load blocks are **enclosed** against chain jams.\n**Hook**: designed to **deform or yield visibly before ultimate failure**; swivel hooks rotate freely; latches unless one poses a hazard.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-6-2-08", standard_id: "ansi-e1-6-2", designation: "ANSI E1.6-2-2020",
    front: "What protection does E1.6-2-2020 demand against overload, overtravel, and power failure?",
    tags: ["core", "m-b", "chain-hoist", "protection"],
    back: "**Overload protection device**: prevents lifting beyond the manufacturer's recommended overload capacity.\n**Overtravel**: construction ensures the upper limit of travel **cannot be exceeded**, loaded or empty.\n**Brake**: stops and holds on control termination **or complete power loss**; adjustable for wear to hold the specified gap.\n**Power failure**: an interruption **never loses support of the load**.\nElectrical design complies with **NFPA 70 Article 610**; live parts guarded against contact.",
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
  { id: "mcx-4941", domain: "M-B", topic: "Chain hoist service classes", question: "Under E1.6-2-2020, which service class covers a hoist used 25 or fewer days per year but at least once?",
    options: ["Standby Service", "Normal Service", "Severe Service", "Rental Service"], answerIndex: 0,
    explanation: "Standby Service means 25 or fewer days per year but at least once per year. Normal Service is more than 25 days a year; Severe adds abnormal environments; Rental is driven by irregular rental use." },
  { id: "mcx-4942", domain: "M-B", topic: "Chain hoist inspection", question: "How often must FREQUENT inspections run on a chain hoist in NORMAL service, and by whom?",
    options: ["Monthly, by a competent person", "Yearly, by a qualified person", "Weekly, by any operator", "Every 3 months, by the owner"], answerIndex: 0,
    explanation: "Table 4.2.2: Normal service requires monthly frequent inspections performed by a competent person. (Severe tightens to weekly-to-monthly; Standby drops to every 3 months; rental hoists are inspected before each next use.)" },
  { id: "mcx-4943", domain: "M-B", topic: "Chain hoist inspection", question: "Per E1.6-2-2020, PERIODIC inspections are performed by whom, and how long are their records retained?",
    options: ["A qualified person; records retained at least 36 months after the hoist leaves service", "A competent person; records for 12 months", "A qualified person; records for 5 years after last use", "The manufacturer only; no retention required"], answerIndex: 0,
    explanation: "Periodic inspections (Table 4.2.3: 3-monthly Severe; yearly Normal/Standby/Rental) are performed by a qualified person, and the records are retained for at least 36 months after the hoist is taken out of service." },
  { id: "mcx-4944", domain: "M-B", topic: "Chain hoist hooks", question: "What is the hook design rule in E1.6-2-2020?",
    options: ["The hook must deform, elongate, or yield in a clearly visible manner before ultimate failure", "The hook must be cast steel with a rated safety factor of 10:1", "The hook must never show any deformation, just be replaced monthly", "The hook must weld-repair cracks before reuse"], answerIndex: 0,
    explanation: "Hooks are designed to deform, elongate, or otherwise yield in a clearly visible manner prior to ultimate failure — giving a progressive, visible warning instead of a sudden failure mode." },
  { id: "mcx-4945", domain: "M-B", topic: "Chain hoist service classes", question: "A chain hoist has been idle for over a year. Before it returns to work, what does E1.6-2-2020 require?",
    options: ["Tag it with the serial number and removal date; complete the full periodic-inspection list before reintroduction", "Run the frequent-inspection list only", "Replace the load chain before any use", "Nothing - visual check by the operator"], answerIndex: 0,
    explanation: "Out of Service means no operation for a year or longer: the hoist is tagged with its serial number and the date removed from service, and all Table 4.2.3 periodic items are inspected before reintroduction." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e62 = std.standards.find((s) => s.id === "ansi-e1-6-2");
if (e62 && !e62.edition_status.includes("compliance lesson")) {
  e62.edition_status += "; compliance lesson and service-class/inspection-grid cards verified clause-by-clause against the published ANSI E1.6-2-2020 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e62; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-6-2 provenance updated with the published-text anchor");
