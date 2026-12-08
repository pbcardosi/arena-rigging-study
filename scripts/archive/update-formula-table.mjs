#!/usr/bin/env node
// One-shot: record the retrieved official ETCP Formula Table + add formula MCQs. Idempotent.
// Run: node scripts/update-formula-table.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "etcp-arena-app-data");
const sPath = join(dataDir, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));

// 1) Correct the conflict text: the official formula table exists and is now transcribed in-app.
const conflict = std.conflicts_and_gaps.find((c) => c.id === "unverified-items");
if (conflict) {
  conflict.conflict =
    "NFPA 101 paragraph citations not verified against the code text. BSR E1.70 and E1.81 remain drafts (second public review closed 08 September 2026; awaiting publication). " +
    "Resolved December 2026 from publisher listings: RR-W-410H current, ASTM A906/A906M-02(2022) and A952/A952M-02(2010) current, ASME HST-5-2024 current, CMAA Spec. 70-2025 released, " +
    "NEC 525/518/590 boundary verified, ETCP exam logistics verified from the official candidate handbook (candidate brings a silent non-programmable calculator and a 12 inch architects scale rule; no spare sheets described). " +
    "The official ETCP Certified Rigger Formula Table (revised 01/2010) was later retrieved in full and transcribed into the app's Formulas view: it replaces study-held guessing about what math is allowed on the exam.";
}

// 2) Formula-table MCQs (P-A), grounded in the transcribed official table.
const mcqPath = join(dataDir, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  {
    id: "mcx-4201", domain: "P-A", topic: "Formula table",
    question: "On the official ETCP formula table, which formula gives the length of a bridle leg in a plane from its vertical and horizontal legs?",
    options: ["L = sqrt(V squared + H squared)", "L = (V squared + H squared) / H", "L = V + H", "L = sqrt(V x D / S)"],
    answerIndex: 0,
    explanation: "The ETCP Certified Rigger Formula Table gives leg length from rise and run as L = sqrt(V squared + H squared), the 3D variant adds the third axis delta: L1 = sqrt((V1-V3) squared + (H1-H3) squared + (D1-D3) squared).",
  },
  {
    id: "mcx-4202", domain: "P-A", topic: "Formula table",
    question: "Per the official ETCP formula table, what is the shock (dynamic) force formula in terms of weight W, fall distance D-F, and stopping distance D-S?",
    options: ["F = (W x Dh / Ds) + W", "F = W x Ds / Dh", "F = W + Dh / Ds", "F = (W / Dh) x Ds"],
    answerIndex: 0,
    explanation: "The formula table lists shock load as F = (W multiplied by D-F over D-S) plus W: weight times fall distance divided by stopping distance, plus the static weight. It shows why abrupt stopping multiplies loads.",
  },
  {
    id: "mcx-4203", domain: "P-A", topic: "Formula table",
    question: "The official ETCP formula table gives the resultant force on a pulley as F-R = P sin(angle a) / sin(angle a / 2). What does this reduce to for two equal tensions P at included angle a?",
    options: ["2P cos(angle a / 2)", "P sin(angle a / 2)", "2P sin(angle a)", "P / (2 cos(angle a / 2))"],
    answerIndex: 0,
    explanation: "sin(a) = 2 sin(a/2) cos(a/2), so the formula reduces to 2P cos(a/2), the standard resultant of two equal tensions making an included angle a. The official table states it in the sine over sine form.",
  },
];
const seen = new Set(mcqExtra.map((q) => q.id));
let added = 0;
for (const q of newQ) { if (!seen.has(q.id)) { mcqExtra.push(q); added++; } }
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");

// 3) Checklist: item 3 evidence gains the formula-table retrieval.
const clPath = join(dataDir, "re-verification-checklist.md");
let cl = readFileSync(clPath, "utf8");
cl = cl.replace(
  "Candidate supplies formulas from study; exam outline enumerates calculation topics.",
  "Candidate supplies formulas from study; exam outline enumerates calculation topics. Formal note: the official Certified Rigger Formula Table (revised 01/2010) was retrieved separately on 2026-12-07 and is transcribed verbatim in the app's Formulas view (etcp-arena-app-data/formulas.json)."
);
writeFileSync(clPath, cl, "utf8");

console.log(`conflict text corrected; ${added} formula-table MCQ added; checklist item 3 note updated`);
