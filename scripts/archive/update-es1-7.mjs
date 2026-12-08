#!/usr/bin/env node
// One-shot: verify ES1.7-2021 against user-supplied text; enrich entry + cards + MCQs + checklist.
// Idempotent. Run: node scripts/update-es1-7.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataDir = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "ES1.7-2021-extracted.txt");

// 0) Anchor-claim verification against the supplied standard text.
const norm = (s) => s.replace(/-\s+/g, "").replace(/\s+/g, " ").replace(/-/g, "").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "Approved by the ANSI Board of Standards Review on 08 March 2021",
  "lightning within an event radius of not less than 8 miles",
  "shall only be assessed by professional meteorologists",
  "high-precision lightning monitoring",
  "Anemometers shall be located in accordance with ANSI E1.21",
  "30 minutes have passed with no new strikes within the alert radius",
  "wind speeds have reduced below the wind speed triggering thresholds for not less than thirty minutes",
  "Communication redundancy",
  "tested and verified prior to the event site being opened to public access",
  "Security and crowd management personnel shall be notified prior to public notification",
  "Heatstroke hazards shall be evaluated using the WBGT hazard table in Annex C",
  "maximum permissible time to complete any such action",
  "clearly identify the individual(s) responsible for weather hazard response decisions",
  "generally for the next few hours",
];
for (const claim of claims) {
  if (!t.includes(norm(claim))) { console.error("verification failed: " + claim); process.exit(1); }
}
console.log("verified " + claims.length + " ES1.7 anchor claims against supplied text");

// 1) Standards entry + basic card refresh.
const sPath = join(dataDir, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const es17 = std.standards.find((s) => s.id === "ansi-es1-7");
es17.edition_status =
  "ES1.7-2021 current; verified against ES1.7-2021 text supplied by user (approved by ANSI BSR 08 March 2021). " +
  "A draft revision (BSR ES1.7) is among the 2026 public review documents; watch the TSP newsroom for publication.";
es17.app_use =
  "Weather preparedness plan and action-threshold cards; scope covers public-access events (indoor and outdoor). " +
  "Verified requirements: site climate profile gathering weather history within an event radius of not less than 8 miles (section 3.2); " +
  "event-specific weather risk assessment defining mitigation times and monitoring/alerting/trigger radius boundaries (section 3.5); " +
  "a designated person for weather hazard response decisions (section 4.1); communication redundancy with unaided-voice exception (section 5.2), " +
  "security and crowd management notified before the public (section 5.4), systems tested before the site opens (section 5.5); " +
  "forecasting plus on-site monitoring required with data assessed only by professional meteorologists (section 6), " +
  "high-precision lightning monitoring within the plan radius (6.2.1.1), anemometers located per ANSI E1.21 (6.2.1.2); " +
  "show stop with resume rules: wind below thresholds for at least 30 minutes and lightning 30 minutes with no new strikes in the alert radius, " +
  "each subject to professional meteorologist approval (8.2.1/8.2.2); heatstroke and dehydration evaluated with the WBGT hazard table in Annex C (9).";
es17.needs_reverification = false;

const fPath = join(dataDir, "flashcards.json");
const fc = JSON.parse(readFileSync(fPath, "utf8"));
const basic = fc.find((c) => c.id === "card-ansi-es1-7");
if (basic) {
  basic.designation = "ANSI ES1.7-2021";
  basic.back =
    "Event Safety: Weather Preparedness (BSR approved 08 Mar 2021). Scope: public-access events, indoor and outdoor; private events only where permits are required.\n" +
    "Verified requirements: written weather preparedness plan; site climate profile with weather history within 8 miles; event-specific risk assessment pairing action radii with timing thresholds; a designated weather-response person; redundant, tested communications with security notified before the public; professional-meteorologist-only data assessment; 30-minute show-resume rules for wind and lightning; WBGT table for heat hazards.\n" +
    "Tier: Peripheral (ES1). Domains: P-A environmental; I-A safety guidelines. A draft revision is in the 2026 review pipeline.";
  basic.tags = basic.tags.filter((x) => x !== "needs-reverification");
  basic.needs_reverification = false;
}

// 2) Detail cards.
const dPath = join(dataDir, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const newCards = [
  {
    id: "card-es1-7-01", standard_id: "ansi-es1-7", designation: "ANSI ES1.7-2021",
    front: "What must an ES1.7 weather preparedness plan contain, and how does the risk assessment structure it?",
    tags: ["peripheral", "es1", "p-a", "weather", "omp"],
    back: "**Plan required** (3.4.1): a written weather preparedness plan, specific to the event and the site's weather patterns, including the site climate profile.\n**Climate profile** (3.2): documented history of winds, temperatures, precipitation, and **lightning within an event radius of not less than 8 miles**.\n**Risk assessment** (3.5): the time needed to execute each mitigation action, the maximum permissible time to complete it, and **radius boundaries** for monitoring, alerting, and triggering, coordinated with timing thresholds (3.5.4). Multiple radii are permitted - outermost to trigger, innermost as the must-complete line.\n**Designated person** (4.1): the plan shall clearly identify who makes weather response decisions; multiple designated persons are allowed only if in direct communication (4.2).",
  },
  {
    id: "card-es1-7-02", standard_id: "ansi-es1-7", designation: "ANSI ES1.7-2021",
    front: "What does ES1.7 require for weather communications?",
    tags: ["peripheral", "es1", "p-b", "weather", "communications"],
    back: "**Redundancy required** (5.2): failure of one element must not disable emergency communications; the only exception is when **all event participants are within earshot** and unaided voice works reliably (5.2.1).\n**Coverage**: extends to all personnel and attendees (5.3).\n**Sequence**: security and crowd management notified **before the public** (5.4), and the sequence shall not delay public communication.\n**Tested** (5.5): verified **before the site opens** to public access.\n**PA discipline** (5.6): accurate, unambiguous announcements that **continue throughout** the action, consistent across all channels. Monitoring data use: **assessed only by professional meteorologists** (6).",
  },
  {
    id: "card-es1-7-03", standard_id: "ansi-es1-7", designation: "ANSI ES1.7-2021",
    front: "When can a weather-stopped show resume under ES1.7, and what monitoring feeds the decisions?",
    tags: ["peripheral", "es1", "i-c", "weather", "show-stop"],
    back: "**Show stop with delay** (8.1): only where weather is **continuously monitored and assessed by a professional meteorologist** during the stop.\n**Wind resume** (8.2.1): wind below the trigger thresholds for **at least 30 minutes**, or meteorologist approval.\n**Lightning resume** (8.2.2): **30 minutes with no new strikes within the alert radius**, or meteorologist approval per NOAA's Lightning Safety Toolkit for Outdoor Venues.\n**Monitoring** (6.2): on-site monitoring required; **high-precision lightning monitoring** within the plan radius; **anemometers located per ANSI E1.21**; off-site monitoring talks to on-site staff in real time.\n**Heat** (9): heatstroke and dehydration evaluated with the **WBGT hazard table in Annex C**.",
  },
];
const seenC = new Set(detailed.map((x) => x.id));
let addedCards = 0;
for (const c of newCards) { if (!seenC.has(c.id)) { detailed.push(c); addedCards++; } }

// 3) MCQs grounded in the text.
const mcqPath = join(dataDir, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  { id: "mcx-4401", domain: "P-A", topic: "Weather preparedness", question: "Per ANSI ES1.7, the site climate profile gathers weather history (winds, temperatures, precipitation, lightning) within an event radius of:",
    options: ["Not less than 8 miles", "Exactly 5 miles", "Not less than 1 mile", "Whatever the promoter chooses"], answerIndex: 0,
    explanation: "ES1.7 section 3.2: the site climate profile gathers history of winds, temperatures, precipitation, and lightning within an event radius of not less than 8 miles." },
  { id: "mcx-4402", domain: "P-A", topic: "Weather preparedness", question: "Per ES1.7 section 6, who may assess the monitoring data used for forecasting purposes?",
    options: ["Professional meteorologists only", "The designated weather person", "Any ETCP-certified rigger", "The production electrician"], answerIndex: 0,
    explanation: "ES1.7 section 6: weather forecasting and on-site monitoring are required, and monitoring data used for forecasting shall only be assessed by professional meteorologists." },
  { id: "mcx-4403", domain: "P-A", topic: "Weather preparedness", question: "Per ES1.7 section 8.2.2, a show stopped for lightning may resume when:",
    options: ["30 minutes have passed with no new strikes in the alert radius, or a professional meteorologist approves", "15 minutes without thunder overhead", "The rain stops", "The lightning detector shows one strike fewer than before"], answerIndex: 0,
    explanation: "ES1.7 8.2.2: resume only after 30 minutes with no new strikes within the alert radius, or upon a professional meteorologist using NOAA's Lightning Safety Toolkit guidance." },
  { id: "mcx-4404", domain: "P-A", topic: "Weather preparedness", question: "Per ES1.7 section 6.2.1.2, where are anemometers installed?",
    options: ["In accordance with ANSI E1.21 (current edition)", "Next to the FOH audio desk", "At the nearest roof edge regardless of obstructions", "Anywhere within the venue"], answerIndex: 0,
    explanation: "ES1.7 6.2.1.2 requires anemometers be placed per ANSI E1.21 (current edition); without production structures, per the manufacturer or a qualified person." },
  { id: "mcx-4405", domain: "P-B", topic: "Risk management", question: "Per ES1.7 section 4.1, weather hazard response decisions belong to:",
    options: ["Individual(s) clearly identified in the plan's organizational structure", "Nobody in particular; whoever is nearest", "The audience on advice", "The headliner's stage manager"], answerIndex: 0,
    explanation: "ES1.7 4.1: the organizational structure shall clearly identify the individual(s) responsible for weather response decisions, with defined roles in the decision process. Life safety is the highest priority." },
  { id: "mcx-4406", domain: "P-B", topic: "Risk management", question: "Per ES1.7 section 5.4, which group is notified before the public when a weather hazard plan activates?",
    options: ["Security and crowd management personnel", "The vendors", "Social media followers", "The insurance carrier"], answerIndex: 0,
    explanation: "5.4: security and crowd management personnel shall be notified prior to public notification, yet the sequence must never delay public communication of the hazard." },
  { id: "mcx-4407", domain: "P-B", topic: "Risk management", question: "Per ES1.7 section 5.2, when is communication redundancy NOT required?",
    options: ["When everyone is within earshot and unaided voice reaches all participants reliably", "When rain is light", "For events under one hour", "When cell phones are prohibited"], answerIndex: 0,
    explanation: "5.2.1 exception: redundancy drops away only where all event participants are within earshot and emergency communication can be quickly and reliably delivered by unaided voice." },
  { id: "mcx-4408", domain: "I-C", topic: "Operations", question: "Per ES1.7 section 8.2.1, after a wind-caused show stop, normal operations resume when:",
    options: ["Wind has stayed below the trigger thresholds for at least 30 minutes, or a professional meteorologist approves", "The wind drops by half", "The stage roof re-checks pass", "Rigging crews vote to resume"], answerIndex: 0,
    explanation: "8.2.1: wind speeds must sit below the triggering thresholds for not less than thirty minutes, or a professional meteorologist approves resumption." },
  { id: "mcx-4409", domain: "I-C", topic: "Operations", question: "Per ES1.7 section 9, heatstroke and dehydration hazards are evaluated:",
    options: ["Using the WBGT hazard table in Annex C", "By ambient temperature alone", "Only outdoors", "By counting water bottles"], answerIndex: 0,
    explanation: "ES1.7 section 9: heatstroke and dehydration risks shall be evaluated using the WBGT (wet bulb globe temperature) hazard table in Annex C." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
writeFileSync(fPath, JSON.stringify(fc, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
console.log("entry verified; basic card refreshed; detail cards added: " + addedCards + "; MCQ added: " + addedQ);

// 4) Checklist item 2 note (drafts status): ES1.7 revision pending.
const clPath = join(dataDir, "re-verification-checklist.md");
let cl = readFileSync(clPath, "utf8");
cl = cl.replace(
  "- BSR E1.81 — draft retained (2nd public review closed 08 Sep 2026; awaiting publication)",
  "- BSR E1.81 — draft retained (2nd public review closed 08 Sep 2026; awaiting publication)\n- BSR ES1.7 — revision draft in the 2026 public-review pipeline (published ES1.7-2021 verified 2026-12 from user-supplied text; item 1 progress)"
);
writeFileSync(clPath, cl, "utf8");
console.log("checklist updated: ES1.7 revision noted");
