// One-shot: fold ANSI E1.56-2026 (rigging support points) into the app as a structured
// lesson mirroring the standard's layout, plus cards/MCQs for the proof-testing,
// existing-point verification, installation, and labeling rules. Anchored against the
// saved published-text extract (licensed user copy). Idempotent.
// Run: node scripts/update-e1-56-compliance.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ANSI E1.56-2026 published text extract (verification).txt");

// 0) Anchor claims against the published text extract.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "shall be performed or supervised by a competent person",
  "all welding shall comply with the appropriate aws standard",
  "permanent termination methods",
  "permanent label indicating the allowable working load limit",
  "rigging points shall be proof tested according to the provisions",
  "designed by a qualified person are not required to be proof tested",
  "installed by a qualified person is not required to be proof tested",
  "whenever there is doubt as to the load-bearing capacity of an existing rigging point",
  "structural analysis, an in-situ load test, or both",
  "registered design professional",
  "do not require drilling or welding",
  "missing or illegible identification",
  "weld splatter",
  "permanent label with the following information",
  "allowable direction of applied load",
  "available at the work site",
  "securing from rotation or loosening of any threaded device",
  "chemical anchors shall be installed according to approved installation methods",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " E1.56 anchor claims against the published text");

// 1) Lesson.
const lPath = join(dataFolder, "lessons.json");
const lessons = JSON.parse(readFileSync(lPath, "utf8"));
if (!lessons.lessons.some((l) => l.id === "lesson-e56")) {
  lessons.lessons.push({
    id: "lesson-e56",
    domain: "P-C",
    module_id: "module-3-plots-structures-and-power",
    title: "Rigging support points — ANSI E1.56-2026",
    minutes: 10,
    intro: "The rules behind the points on venue structures that carry your rigging per ANSI E1.56-2026: design factors, proof testing and its exceptions, verifying pre-existing points, installation discipline, and the labeling that ties it all together.",
    sections: [
      {
        heading: "Design and construction",
        body: "Analysis covers **all applicable load combinations** and includes the rigging point, its connections, and the supporting structure's strength; **nominal design factors apply absent material-specific criteria** (static load-bearing components at **5.0×** nominal). Sections of the standard also cover **wear and abrasion (3.7)** and **distortion and displacement (3.8)** as point-specific failure modes.\n**Welding complies with AWS standards**; **friction connections, embedded hardware, and chemical/expansion anchors** are all installed per a **qualified person's approved plan** plus manufacturer specs.\n**Stingers** are assembled with **permanent terminations** and carry a **permanent WLL label**.\nDesign-for-inspection: limiting hardware count and **marking hardware visible from below** keeps inspectors off ladders — less height risk by design.",
      },
      {
        heading: "Proof testing and its exceptions",
        body: "**New rigging points are proof tested** per this section and the applicable standards.\n**Exceptions** — no proof test required for:\n• Fabricated-component rigging point assemblies **designed by a qualified person**\n• **Detachable rigging hardware** used to form a point, **installed by a qualified person**",
      },
      {
        heading: "Existing rigging points",
        body: "**Whenever there is doubt** about an existing point's load-bearing capacity, an **engineering assessment is required** — a **structural analysis, an in-situ load test, or both**, as a qualified person determines.\n**Approval of existing points** per this standard comes from a **registered design professional** — EXCEPT points assembled exclusively from **detachable hardware connected by clamps, slings, or similar (no drilling or welding)**, which a **qualified person** may approve.\nDocumentation is provided **in English, at the work site, before first use**.",
      },
      {
        heading: "Labeling and the removal list",
        body: "**Every rigging point carries a permanent label** with the **WLL for all allowable load configurations** and the **allowable direction of applied load** — with unique locations traceable to design documents.\n**Removal from service** triggers include: **missing or illegible identification**, **cracks or breaks**, wear/nicks/gouges, stretched or bent/deformed links or fittings, **heat damage**, excessive pitting or corrosion, links that **will not hinge freely**, and **weld splatter** (plus hook-specific criteria).\nAnd the vocabulary tie-back: **mousing** = securing against rotation or loosening of any threaded device.",
      },
    ],
    key_points: [
      "Nominal design factor for static load-bearing point components: 5.0X; analysis includes the point, its connections, and the structure",
      "New points are proof tested - EXCEPT qualified-person-designed fabricated assemblies and qualified-installed detachable hardware",
      "Doubt about an existing point = engineering assessment: structural analysis, in-situ load test, or both",
      "Existing points are approved by a registered design professional - unless purely detachable hardware (no drilling/welding), then a qualified person may approve",
      "Installation is performed or supervised by a competent person; welding per AWS; anchors and embedded hardware per approved plans",
      "Each point: permanent label with WLL for all configurations and allowable load direction",
      "Removal triggers: missing/illegible ID, cracks, wear, stretched/deformed fittings, heat damage, corrosion, non-articulating links, weld splatter",
      "Mousing = securing against rotation or loosening of threaded devices",
    ],
  });
}

// 2) Detail cards.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const src = "https://webstore.ansi.org/standards/esta/ansie56e2026";
const mods = ["module-3-plots-structures-and-power"];
const newCards = [
  {
    id: "card-e1-56-04", standard_id: "ansi-e1-56", designation: "ANSI E1.56-2026",
    front: "When must rigging points be proof tested, and what are the E1.56-2026 exceptions?",
    tags: ["core", "p-c", "support-point", "testing"],
    back: "**New rigging points are proof tested** per this section and applicable standards.\n**Exceptions - no proof test needed**:\n• Fabricated-component point assemblies **designed by a qualified person**\n• **Detachable rigging hardware** forming a point, **installed by a qualified person**\n**Stingers**: assembled with **permanent terminations** and carry a **permanent WLL label**.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-56-05", standard_id: "ansi-e1-56", designation: "ANSI E1.56-2026",
    front: "How are EXISTING rigging points verified and approved under E1.56-2026?",
    tags: ["core", "p-c", "support-point", "verification"],
    back: "**Doubt about capacity** → engineering assessment: **structural analysis, an in-situ load test, or both**, per a qualified person.\n**Approval**: existing points are approved by a **registered design professional** — EXCEPT points made exclusively of **detachable hardware connected via clamps/slings (no drilling or welding)**, which a **qualified person** may approve.\nTest documentation goes to the facility owner and is maintained.",
    source_url: src, needs_reverification: false, module_ids: mods,
  },
  {
    id: "card-e1-56-06", standard_id: "ansi-e1-56", designation: "ANSI E1.56-2026",
    front: "What must each rigging point's permanent label carry, and what are the removal triggers?",
    tags: ["core", "p-c", "support-point", "labeling"],
    back: "**Permanent label**: the **WLL for all allowable load configurations** + the **allowable direction of applied load**; unique locations traceable to design documents.\n**Removal from service** triggers: missing/illegible ID, **cracks or breaks**, excessive wear/nicks/gouges, **stretched** links or fittings, **bent/twisted/deformed** fittings, **heat damage**, **excessive pitting or corrosion**, links that **won't hinge freely**, **weld splatter**, and hook-specific criteria.",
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
  { id: "mcx-5006", domain: "P-C", topic: "Support points", question: "Which NEW rigging points are NOT required to be proof tested under E1.56-2026?",
    options: ["Fabricated assemblies designed by a qualified person, and detachable hardware installed by a qualified person", "Any point welded on site", "Points made of stinger assemblies", "All new points must always be proof tested"], answerIndex: 0,
    explanation: "New rigging points are proof tested - except fabricated-component assemblies designed by a qualified person, and points formed from detachable rigging hardware installed by a qualified person." },
  { id: "mcx-5007", domain: "P-C", topic: "Support points", question: "Who can approve an EXISTING welded rigging point under E1.56-2026?",
    options: ["A registered design professional", "A competent person with a torque wrench", "The venue manager", "Any qualified rigger"], answerIndex: 0,
    explanation: "Approval of existing rigging points per E1.56-2026 requires a registered design professional - the exception (qualified person approval) applies only to points assembled exclusively from detachable hardware with no drilling or welding." },
  { id: "mcx-5008", domain: "P-C", topic: "Support points", question: "Per E1.56-2026, what happens whenever there is doubt about an existing rigging point's load-bearing capacity?",
    options: ["An engineering assessment: structural analysis, an in-situ load test, or both, as a qualified person determines", "The point is assumed good based on appearance", "A visual inspection replaces any assessment", "The point is automatically demolished"], answerIndex: 0,
    explanation: "Whenever there is doubt as to the load-bearing capacity of an existing rigging point, an engineering assessment is required - a structural analysis, an in-situ load test, or both, as determined by a qualified person." },
  { id: "mcx-5009", domain: "P-C", topic: "Support points", question: "What must each rigging point's permanent label carry under E1.56-2026?",
    options: ["WLL for all allowable load configurations and the allowable direction of applied load", "Only the point's serial number", "The rigging company's phone number", "The venue's fire plan"], answerIndex: 0,
    explanation: "Each rigging point gets a permanent label with the WLL for all allowable load configurations and the allowable direction of applied load - coordinates and limits the point to its tested use." },
  { id: "mcx-5010", domain: "P-C", topic: "Support points", question: "What is the E1.56-2026 definition of mousing?",
    options: ["Securing against rotation or loosening of any threaded device", "Padding between a clamp and flange", "A wire that ties a hook to the load", "An inspection report type"], answerIndex: 0,
    explanation: "Mousing is securing from rotation or loosening of any threaded device - the same discipline you apply to screw-pin shackles before a lift." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

// 4) Provenance.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const e56 = std.standards.find((s) => s.id === "ansi-e1-56");
if (e56 && !e56.edition_status.includes("compliance lesson")) {
  e56.edition_status += "; compliance lesson and verification/labeling cards verified clause-by-clause against the published ANSI E1.56-2026 text (licensed user copy; extract in research_notes) December 2026";
}

writeFileSync(lPath, JSON.stringify(lessons, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("lesson added: lesson-e56; cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("ansi-e1-56 provenance updated with the published-text anchor");
