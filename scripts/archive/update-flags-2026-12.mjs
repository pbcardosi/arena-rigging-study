#!/usr/bin/env node
// One-shot: clear/annotate remaining app-data flags from web-verified publisher listings (Dec 2026).
// Run: node scripts/update-flags-2026-12.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "etcp-arena-app-data");
const notesDir = join(dataDir, "..", "research_notes", "ETCP Arena Rigging standards");

// 0) Anchor-claim verification against the locally saved official ETCP handbook extract.
// Hyphens are unreliable in PDF extraction (soft hyphenation reassembly), so compare hyphen-free:
// absorb a hyphen that sits at a line break (followed by whitespace), then strip all remaining hyphens.
const norm = (s) => s.replace(/-\s+/g, "").replace(/\s+/g, " ").replace(/-/g, "");
const handbook = norm(readFileSync(join(notesDir, "ETCP_Handbook_Rigging-extracted.txt"), "utf8"));
const hClaims = [
  "Only silent, non-programmable calculators without paper-tape printing capability are permitted during testing",
  "A standard 12\" architects scale rule is recommended",
  "Calculate sling length and forces, including",
  "c. Trigonometry",
  "e. Breast-lines",
];
for (const claim of hClaims) {
  if (!handbook.includes(norm(claim))) { console.error(`verification failed: "${claim}" not in ETCP handbook extract`); process.exit(1); }
}
console.log("verified 5 ETCP handbook anchor claims");

const sPath = join(dataDir, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const byId = (id) => std.standards.find((s) => s.id === id);

// 1) Fed. RR-W-410 — current letter verified as H (December 2015).
const rr = byId("fed-rr-w-410");
rr.edition_status =
  "Rev. H (December 2015) is the latest revision found; verified via public specification listings December 2026 " +
  "(everyspec RR-W-410H; revision chain: F published Dec 2007 superseding D, H 2015). No revision after H found in public repositories.";
rr.needs_reverification = false;

// 2) ASTM A906/A952 — current editions and scopes verified at astm.org.
const astm = byId("astm-a906-a952");
astm.title = "Grade 80 and Grade 100 Alloy Steel Chain Slings (A906/A906M); Forged Grade 80 and Grade 100 Steel Lifting Components and Welded Attachment Links (A952/A952M)";
astm.edition_status =
  "A906/A906M-02(2022) and A952/A952M-02(2010) current; verified at astm.org December 2026. " +
  "A906 scope: requirements and methods for rating and testing alloy chain slings, assembled from A391/A391M Grade 80 chain, A973/A973M Grade 100 chain, and A952/A952M components; welded and mechanically assembled slings. " +
  "Excludes elevated temperatures above 400 F (200 C), harmful/corrosive environments, and nonsymmetrical legs or loading. Use governed by OSHA 1910.184 and ASME B30.9/B30.10. " +
  "A952 scope: forged alloy steel lifting components and welded coupling and master links for A906 slings, Grades 80 and 100; performance standard.";
astm.app_use =
  "Grade 80/100 alloy chain sling recognition and scope cards; ASTM editions verified from publisher (Dec 2026). Chain per A391 (G80) and A973 (G100); components per A952; sling rating/testing per A906. " +
  "Exam-relevant contrasts: elevated temperature limit 400 F (200 C); performance/assembly spec vs use specs (OSHA 1910.184, B30.9, B30.10).";
astm.needs_reverification = false;

// 3) ASME HST-5 — 2024 is the current edition; the 2014-body note was stale.
const hst5 = byId("asme-hst-5");
hst5.edition_status =
  "ASME HST-5-2024 current per asme.org (39 pages, ISBN 9780791877340), verified December 2026; supersedes HST-5-2014. " +
  "The heading/body conflict in the research notes was a stale record: the published listing is 2024, and the 2014 description text had not been refreshed.";
hst5.needs_reverification = false;

// 4) NEC Article 525 — boundary vs 518/590 verified (Mike Holt NEC 2017/2020/2023 newsletters).
const nec525 = byId("nfpa-70-art-525");
nec525.edition_status =
  "NEC edition as adopted by the AHJ (NFPA publishes the NEC on a three-year cycle; 2023 edition common). " +
  "Boundary verified December 2026 (Mike Holt NEC newsletters): carnivals, circuses, fairs, and similar events are wired per Article 525, NOT Article 590; " +
  "trade shows follow Article 518; construction and other temporary wiring follows Article 590, and Article 590 explicitly does not apply to Article 525 events. " +
  "525 covers portable wiring and equipment including wiring in or on portable structures; Chapters 1-4 still apply except as modified.";
nec525.needs_reverification = false;

// 5) BSR E1.70 / E1.81 — drafts: review status refreshed, stay flagged until published.
const e170 = byId("bsr-e1-70");
e170.edition_status =
  "Draft — second public review posted 17 April 2026 and closed 08 September 2026 (tsp.esta.org public review list). " +
  "Not published as an ANSI standard as of December 2026; watch TSP newsroom for BSR action.";
const e181 = byId("bsr-e1-81");
e181.edition_status =
  "Draft — second public review posted 17 April 2026 and closed 08 September 2026. Suggested draft scope: signs identifying hazards " +
  "on statically suspended, rope and sandbag, manual counterweight, powered hoist, manual hoist, and fire-curtain systems; performer flying signage excluded. " +
  "Not published as of December 2026; watch TSP newsroom for BSR action.";

// 6) NFPA 101 — edition verified (2027 current per nfpa.org); paragraph numbers stay unverified.
const nfpa101 = byId("nfpa-101");
nfpa101.edition_status =
  "Edition verified December 2026 at nfpa.org: NFPA 101-2027 is the current edition (2024 edition changes include interior exit discharge up to 75% of required exits where sprinklered). " +
  "Jurisdictions adopt editions variably (e.g., 2024 widely adopted); use the AHJ's adopted edition. Paragraph numbers cited in app content remain unverified; hold those citations from scored claims.";

// 7) Conflicts entry: trim resolved items, keep live ones.
const conflict = std.conflicts_and_gaps.find((c) => c.id === "unverified-items");
if (conflict) {
  conflict.title = "Unverified: NFPA 101 paragraph numbers; E1.70 and E1.81 drafts pending publication";
  conflict.conflict =
    "NFPA 101 paragraph citations not verified against the code text. BSR E1.70 and E1.81 remain drafts (second public review closed 08 September 2026; awaiting publication). " +
    "Resolved December 2026 from publisher listings: RR-W-410H current, ASTM A906/A906M-02(2022) and A952/A952M-02(2010) current, ASME HST-5-2024 current, CMAA Spec. 70-2025 released, " +
    "NEC 525/518/590 boundary verified, ETCP exam logistics verified from the official candidate handbook (no formula sheet provided; silent non-programmable calculator and 12 inch architects scale rule brought by candidate).";
  conflict.app_handling = "needs_reverification=true retained for NFPA 101 and the two draft standards; all other flags cleared.";
}

// 8) Reference MCQs grounded in the newly verified publisher facts.
const mcqPath = join(dataDir, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  {
    id: "mcx-4101", domain: "M-B", topic: "Slings",
    question: "Per ASTM A906/A906M, alloy chain slings are assembled using chain manufactured to which specifications?",
    options: ["A391/A391M for Grade 80 chain and A973/A973M for Grade 100 chain", "A906 for chain and A952 for chain", "A391 for both grades", "A973 for Grade 80 and A391 for Grade 100"],
    answerIndex: 0,
    explanation: "A906/A906M-02(2022) covers rating and testing of alloy chain slings assembled from A391/A391M Grade 80 chain, A973/A973M Grade 100 chain, and A952/A952M forged components; welded and mechanically assembled slings are both covered.",
  },
  {
    id: "mcx-4102", domain: "M-B", topic: "Slings",
    question: "Which condition is explicitly excluded from ASTM A906/A906M alloy chain sling scope?",
    options: ["Use at elevated temperatures above 400 F (200 C)", "Mechanically assembled slings", "Grade 100 chain", "Proof testing of assemblies"],
    answerIndex: 0,
    explanation: "A906 excludes slings used above 400 F (200 C), in harmful or corrosive environments, and for nonsymmetrical legs or loading. Use of the products is governed by OSHA 1910.184 and ASME B30.9/B30.10, not by A906.",
  },
  {
    id: "mcx-4103", domain: "I-A", topic: "NEC articles",
    question: "A touring production is wiring an outdoor carnival event with public in attendance. Which NEC article governs the portable wiring, and which article explicitly does NOT apply?",
    options: ["Article 525 governs; Article 590 excludes these events", "Article 590 governs; Article 525 is for permanent installations", "Article 518 governs; Article 525 is for fairs only", "Article 525 governs; Article 518 excludes public events"],
    answerIndex: 0,
    explanation: "Portable wiring for carnivals, circuses, fairs, and similar events is installed per Article 525, not Article 590 (construction temporary wiring). Trade shows follow Article 518. Article 525 is more stringent than job-site temporary wiring because the public is in contact with equipment.",
  },
  {
    id: "mcx-4104", domain: "I-C", topic: "Operations",
    question: "Per ASME HST-5-2024, the standard covers which equipment?",
    options: ["Air (pneumatic) powered chain hoists in vertical lifting of freely suspended loads", "Electric chain hoists (covered by E1.6-2)", "Manual lever hoists (covered by E1.67)", "Wire rope hoists only"],
    answerIndex: 0,
    explanation: "ASME HST-5-2024 (current edition; supersedes HST-5-2014) covers performance requirements for air powered chain hoists for vertical lifting of freely suspended unguided loads with lug, hook/clevis, or trolley suspension. Electric chain hoists are covered by ANSI E1.6-2; manual hoists by E1.67.",
  },
];
const seen = new Set(mcqExtra.map((q) => q.id));
let added = 0;
for (const q of newQ) { if (!seen.has(q.id)) { mcqExtra.push(q); added++; } }

writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");

// 9) Checklist update (exact plain-hyphen lines)
const clPath = join(dataDir, "re-verification-checklist.md");
let cl = readFileSync(clPath, "utf8");
const drop = (needle) => {
  const i = cl.indexOf(needle);
  if (i === -1) { console.error(`checklist line not found: ${needle}`); process.exit(1); }
  cl = cl.slice(0, i) + cl.slice(i).slice(cl.slice(i).indexOf("\n") + 1);
};
drop("- ASME HST-5 — 2024 heading vs 2014 body conflict (item 5)");
drop("- ASTM A906 / A952 — editions/scopes not verified (item 6)");
drop("- Fed. RR-W-410 — current letter after Rev. H not confirmed in ASSIST (item 6)");
drop("- NFPA 70 Art. 525 — 525 vs 590 vs 518 boundary conflicted in secondaries (item 8)");
cl = cl.replace("- BSR E1.70 — draft, 2nd public review 2026 (item 2)", "- BSR E1.70 — draft retained (2nd public review closed 08 Sep 2026; awaiting publication)");
cl = cl.replace("- BSR E1.81 — draft, 2nd public review 2026 (item 2)", "- BSR E1.81 — draft retained (2nd public review closed 08 Sep 2026; awaiting publication)");
cl = cl.replace("- NFPA 101 — paragraph numbers not verified from primary text (item 9)", "- NFPA 101 — paragraph numbers not verified from primary text (edition verified: NFPA 101-2027 current per nfpa.org)");
cl = cl.replace(
  "formula-sheet contents transcribed only if actually retrieved.\n  Checked on: ____  Evidence: ____",
  "formula-sheet contents transcribed only if actually retrieved.\n  Checked on: 2026-12-07  Evidence: official handbook downloaded and text-extracted (research_notes/ETCP Arena Rigging standards/ETCP_Handbook_Rigging-extracted.txt): no formula sheet exists. Items to bring: silent, non-programmable calculator without paper-tape printing (checked at admission) and a standard 12 inch architects scale rule. Candidate supplies formulas from study; exam outline enumerates calculation topics.",
  1
);
cl = cl.replace(/(  5\. HST-5 edition resolved[\s\S]*?)  Checked on: ____  Evidence: ____/, "$1  Checked on: 2026-12-07  Evidence: asme.org listing HST-5-2024 (39 pp, ISBN 9780791877340); supersedes HST-5-2014; conflict was a stale note");
cl = cl.replace(/(  6\. Federal\/ASTM rows verified[\s\S]*?)  Checked on: ____  Evidence: ____/, "$1  Checked on: 2026-12-07  Evidence: astm.org A906/A906M-02(2022) and A952/A952M-02(2010); everyspec RR-W-410H (Dec 2015) latest letter; mikeholt.com NEC newsletters for the 525/518/590 boundary; overheadlifting.org CMAA 70-2025 release");
writeFileSync(clPath, cl, "utf8");

console.log(`flags cleared: RR-W-410 (H 2015), ASTM A906-02(2022)/A952-02(2010), ASME HST-5-2024, NEC Art. 525`);
console.log(`annotated: BSR E1.70/E1.81 (review closed 08 Sep 2026), NFPA 101 (2027 edition current; paragraph numbers still unverified)`);
console.log(`ETCP formula-sheet conflict resolved from handbook; conflict list trimmed; ${added} MCQ added`);
