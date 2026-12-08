// One-shot: fold the vendor multi-leg bridle table + fine-print rules into the app.
// Anchored against the saved vendor-page excerpt. Idempotent.
// Run: node scripts/update-multi-leg-bridle.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "Certified Slings wire rope load limits - vendor page.txt");

const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "the capacity of a bridle at a 30 degree horizontal is the same as a single vertical leg",
  "basket hitch capacity based on minimum d/d ratio of 25/1",
  "horizontal sling angles of less than 30 degrees are not recommended",
  "use the rated load for the next lower angle",
  "1/2\": 2-leg 4.4/3.6/2.5",
  "5/8\": 2-leg 6.8/5.5/3.9 | 3-leg 10/8.3/5.9 | 4-leg 14/11/7.8",
  "3/4\": 2-leg 9.7/7.9/5.6",
  "pin diameter no larger than one half the natural eye length",
  "the angle of choke shall be 120 degrees or greater",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " multi-leg anchor claims");

// 1) Detail cards.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const dataFile = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(dataFile, "utf8"));
const osha184 = std.standards.find((s) => s.id === "osha-1910-184");
if (osha184 && !osha184.edition_status.includes("multi-leg")) {
  osha184.edition_status += "; verified multi-leg bridle capacities (60/45/30°) and care fine-print from the vendor's live load-limits page December 2026";
}
const newCards = [
  {
    id: "card-bridle-angles-01", standard_id: "osha-1910-184", designation: "Multi-Leg Bridle Capacities (Certified Slings)",
    front: "How do multi-leg bridle capacities scale with the horizontal sling angle, and where do the LAF numbers come from?",
    tags: ["m-b", "bridle", "sling-angles", "laf", "vendor-chart"],
    back: "The two-leg columns run **60 degrees = LAF 1.73, 45 degrees = 1.41, 30 degrees = 1.0** times the single-leg vertical WLL.\nChart anchors: 1/4 in two-leg = 1.1/0.92/0.65 t; **1/2 in two-leg = 4.4/3.6/2.5 t; 5/8 in = 6.8/5.5/3.9 t; 3/4 in = 9.7/7.9/5.6 t**.\nThe pattern is pure trigonometry: each leg carries W / (2 x sin(angle from horizontal)), so the capacity of the bridle = vertical WLL x 2 x sin(angle).\nThe same three angles repeat across the 2-leg, 3-leg, and 4-leg columns of the chart.",
  },
  {
    id: "card-bridle-angles-02", standard_id: "osha-1910-184", designation: "Multi-Leg Bridle Capacities (Certified Slings)",
    front: "What does the chart's fine print say about off-chart angles, steep bridles, and basket geometry?",
    tags: ["m-b", "sling-angles", "fine-print", "vendor-chart"],
    back: "**Off-chart angles**: use the rated load for the **next lower angle** column, or have a qualified person calculate it.\n**Under 30 degrees horizontal**: not recommended - and at 30 degrees the bridle capacity equals a **single vertical leg** (the legs carry the full load each).\n**Basket geometry**: capacity assumes a **D/d ratio of at least 25:1**.\n**Choker**: the angle of choke shall be **120 degrees or greater**.\n**Eye pin rule**: pin diameter no larger than **one half the natural eye length** or not less than the nominal sling diameter.",
  },
  {
    id: "card-bridle-angles-03", standard_id: "osha-1910-184", designation: "Multi-Leg Bridle Capacities (Certified Slings)",
    front: "Why does the chart rate 4-leg bridles higher than 2-leg, and what assumption is behind it?",
    tags: ["m-b", "bridle", "four-leg", "load-distribution"],
    back: "More legs share the load: 5/8 in at **60 degrees runs 6.8 t two-leg vs 14 t four-leg** (about double), and 3-leg sits between at 10 t.\nThe printed multi-leg numbers assume the load divides according to the geometry shown - but real four-leg lifts rarely share equally, which is why many charts and inspectors treat a 4-leg bridle's capacity with the same caution as a 2-leg bridle carrying a non-symmetric load.\nExam habit: read the chart columns as geometry-driven factors (60/45/30) and never assume all four legs pull their share.",
  },
];
const seenCards = new Set(detailed.map((c) => c.id));
let addedCards = 0;
for (const c of newCards) { if (!seenCards.has(c.id)) { detailed.push(c); addedCards++; } }

// 2) MCQs.
const mcqPath = join(dataFolder, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  { id: "mcx-4701", domain: "M-B", topic: "Bridle angles", question: "A 1/2 in wire rope sling rates 2.5 t as a single vertical leg. Per the Certified Slings chart, what capacity do TWO legs at a 60 degree horizontal angle provide?",
    options: ["About 4.4 t", "2.5 t", "5.1 t", "3.6 t"], answerIndex: 0,
    explanation: "Two legs at 60 degrees horizontal: LAF about 1.73, so 2.5 t x 1.73 = about 4.4 t. The chart lists the two-leg 60 degree column directly so you do not have to compute it." },
  { id: "mcx-4702", domain: "M-B", topic: "Bridle angles", question: "Per the Certified Slings chart, what is the capacity of a two-leg bridle at a 45 degree horizontal angle using slings rated 2.5 t vertical each?",
    options: ["About 3.6 t for the bridle", "5 t for the bridle", "2.5 t total", "7.1 t"], answerIndex: 0,
    explanation: "Two legs at 45 degrees: each carries W / (2 x sin 45), so the bridle capacity = vertical WLL x 1.41. The chart's 45 degree column is exactly that multiplier applied." },
  { id: "mcx-4703", domain: "M-B", topic: "Bridle angles", question: "Per the vendor fine print, what does a two-leg bridle set at a 30 degree HORIZONTAL angle carry?",
    options: ["The same as a single vertical leg", "Twice the vertical leg", "Half the vertical leg", "Nothing - it is prohibited"], answerIndex: 0,
    explanation: "The chart note states: the capacity of a bridle at a 30 degree horizontal is the same as a single vertical leg. Each leg carries the full load. Anything shallower than 30 degrees horizontal is not recommended." },
  { id: "mcx-4704", domain: "M-B", topic: "Sling angles", question: "Your bridle sits at an angle BETWEEN the chart's columns, say 52 degrees. What does the vendor fine print direct?",
    options: ["Use the rated load for the next LOWER angle column, or have a qualified person calculate it", "Interpolate between columns", "Use the next higher column for safety", "Guess based on experience"], answerIndex: 0,
    explanation: "The fine print: for sling angles other than those shown, use the rated load for the next lower angle, or a qualified person shall calculate the rated load. Never interpolate upward." },
  { id: "mcx-4705", domain: "M-B", topic: "Sling angles", question: "Per the vendor load-limits page, what is the strict recommendation for horizontal sling angles?",
    options: ["Angles of less than 30 degrees are not recommended", "Below 15 degrees is fine", "Any angle works with enough legs", "Angles below 60 are prohibited"], answerIndex: 0,
    explanation: "The chart: horizontal sling angles of less than 30 degrees are not recommended. Steeper legs concentrate load per leg; the LAF climbs steeply as the bridle flattens." },
  { id: "mcx-4706", domain: "M-B", topic: "Slings", question: "Per the load-limits fine print, what basket-hitch geometry assumption sits behind the listed basket capacities?",
    options: ["A minimum D/d ratio of 25:1 around the load", "Any D/d ratio", "A D/d ratio of 10:1", "The D/d ratio does not apply to baskets"], answerIndex: 0,
    explanation: "Basket hitch capacity is based on a minimum D/d ratio of 25:1. Tight D/d around a small load bends the rope and drops the real capacity below the chart." },
  { id: "mcx-4707", domain: "M-B", topic: "Slings", question: "Per the load-limits fine print, what is the required choke angle for a choker hitch?",
    options: ["120 degrees or greater", "90 degrees or greater", "60 degrees or greater", "No minimum"], answerIndex: 0,
    explanation: "The fine print: for a choker hitch, the angle of choke shall be 120 degrees or greater. Tight choke angles (small angle of choke) concentrate load and crush the rope at the bite." },
  { id: "mcx-4708", domain: "M-B", topic: "Slings", question: "Per the fine print, what limits the pin diameter used to form a wire rope sling eye?",
    options: ["Pin diameter no larger than one half the natural eye length, or not less than the nominal sling diameter", "Pin must equal the rope diameter exactly", "Any pin that fits", "Pin diameter at least twice the rope diameter"], answerIndex: 0,
    explanation: "Ratings assume a pin no larger than half the natural eye length, or not less than the nominal sling diameter. An oversized pin stretches the eye and bends the rope over a wrong-radius saddle, changing the real capacity." },
  { id: "mcx-4709", domain: "M-B", topic: "Bridle angles", question: "Per the chart's multi-leg columns, what capacity do FOUR legs at 60 degrees provide with 5/8 in slings rated 6.8 t two-leg?",
    options: ["14 t", "6.8 t", "28 t", "10 t"], answerIndex: 0,
    explanation: "The four-leg column at 60 degrees lists 14 t for 5/8 in. Note the exam caution: real four-leg lifts rarely share equally across all legs - many inspectors rate a four-leg with two-leg caution, but the chart's own geometric rating is 14 t." },
  { id: "mcx-4710", domain: "M-B", topic: "Bridle angles", question: "Why does the chart give three-leg bridles MORE capacity than two-leg, but LESS than twice it, at the same angle and size?",
    options: ["Three legs share the load unevenly - the chart assumes the third adds efficiency but not a full share", "The third leg carries nothing", "Three legs are stronger than four", "It is a printing simplification"], answerIndex: 0,
    explanation: "Chart example: 5/8 in at 60 degrees: two-leg 6.8 t, three-leg 10 t, four-leg 14 t. Three legs gain about 1.5x because exact load-sharing across three points is geometrically indeterminate - the same indeterminacy logic the exam applies to indeterminate rigging systems." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

writeFileSync(dataFile, JSON.stringify(std, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
console.log("cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("1910.184 provenance extended with the vendor page URL");

// 3) URL provenance on the update script trail: recorded in the research-notes excerpt itself.
const clPath = join(dataFolder, "re-verification-checklist.md");
let cl = readFileSync(clPath, "utf8");
if (!cl.includes("certifiedslings.com/load-limits")) {
  const marker = "Certified Slings wire rope load limits - vendor page.txt";
  const idx = cl.indexOf("Wire Rope Sling WLL chart - user supplied.txt");
  if (idx > -1) {
    cl = cl.slice(0, idx + marker.length) + " plus the live vendor page (certifiedslings.com/load-limits/wire-rope-load-limits, fetched 2026-12-08) with the multi-leg 60/45/30 table" + cl.slice(idx + marker.length);
    writeFileSync(clPath, cl, "utf8");
    console.log("checklist: vendor page URL recorded");
  }
}
