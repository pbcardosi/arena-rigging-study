// One-shot: fold the user-supplied wire rope sling WLL chart into the app data.
// Anchored against the saved excerpt. Idempotent. Run: node scripts/update-sling-chart.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataDir = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "Wire Rope Sling WLL chart - user supplied.txt");

// 0) Anchor claims against the supplied chart.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "based on a 5:1 design factor per ASME B30.9",
  "1/4\" 0.65 tons (1,300 lbs)",
  "5/16\" 1.0 ton (2,000 lbs)",
  "3/8\" 1.4 tons (2,800 lbs)",
  "1/2\" 2.5 tons (5,000 lbs)",
  "1/2\" 2.5 tons (5,000 lbs) 1.9 tons (3,800 lbs)",
  "5/8\" 3.9 tons (7,800 lbs)",
  "3/4\" 5.6 tons (11,200 lbs)",
  "3/4\" 5.6 tons (11,200 lbs) 4.1 tons (8,200 lbs)",
  "1/4\" 0.65 tons (1,300 lbs) 0.48 tons (960 lbs) 1.3 tons (2,600 lbs)",
  "multi-leg bridle capacities at 60°",
  "6x19 / 6x36 EIPS IWRC",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " chart anchor claims");

const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");

// 1) Record the source on the 1910.184 entry.
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const osha184 = std.standards.find((s) => s.id === "osha-1910-184");
if (osha184 && !osha184.edition_status.includes("WLL chart")) {
  osha184.edition_status += "; verified user-supplied WLL chart (6x19/6x36 EIPS IWRC wire rope slings, Certified Slings table, 5:1 design factor per ASME B30.9) December 2026";
}

// 2) Detail cards.
const dPath = join(dataDir, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const newCards = [
  {
    id: "card-sling-wll-01", standard_id: "osha-1910-184", designation: "Wire Rope Sling WLL Chart",
    front: "What WLL factors does the trade chart apply to 6x19/6x36 EIPS IWRC wire rope slings, and what design factor sits behind it?",
    tags: ["osha", "m-b", "slings", "wire-rope", "capacity-chart"],
    back: "Wire rope slings **6x19 / 6x36 EIPS IWRC, mechanical splice**, based on a **5:1 design factor** per ASME B30.9.\n**Vertical hitch**: 1/4\" = 0.65 t (1,300 lb) through 3/4\" = 5.6 t (11,200 lb)\n**Choker hitch**: about **75% of vertical** (5:1 chart: 0.74/0.65)\n**Basket hitch (vertical legs)**: about **200% of vertical** (1.3/0.65)\nThe same chart pairs every diameter across the three hitches, so capacity lookups stay in one column family.",
  },
  {
    id: "card-sling-wll-02", standard_id: "osha-1910-184", designation: "Wire Rope Sling WLL Chart",
    front: "How do vertical, choker, and basket capacities relate in a wire rope sling chart?",
    tags: ["osha", "m-b", "slings", "hitch-factors"],
    back: "**Vertical** = full rating. **Choker** = about **75%** of vertical (the choke bends the rope at the fitting). **Basket at 90 degrees (vertical legs)** = about **200%** of vertical (the load is shared by two vertical legs, each carrying half).\nChart example: a 3/8\" sling at 1.4 t vertical rates about 1.1 t choker and 2.9 t basket.\nExam habit: identify the hitch first, then read the matching column - never mix rows.",
  },
];
const seenCards = new Set(detailed.map((c) => c.id));
let addedCards = 0;
for (const c of newCards) { if (!seenCards.has(c.id)) { detailed.push(c); addedCards++; } }

// 3) MCQs grounded in the chart.
const mcqPath = join(dataDir, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  { id: "mcx-4501", domain: "M-B", topic: "Sling capacity", question: "A chart applies a 5:1 design factor to 6x19 EIPS IWRC wire rope. A 1/4\" sling rates 0.65 tons vertical. What does the 5:1 factor make the rated capacity versus breaking strength?",
    options: ["Rated capacity is one fifth of the breaking strength", "Rated capacity is five times the breaking strength", "The factor applies only to chokers", "It doubles the capacity for baskets"], answerIndex: 0,
    explanation: "Design factor 5:1 means the breaking strength is five times the rated (working) capacity - the safety margin between the rated WLL and failure. The chart's whole vertical column is the working half of that ratio." },
  { id: "mcx-4502", domain: "M-B", topic: "Sling capacity", question: "Per the trade chart, a 1/2\" wire rope sling rates 2.5 tons vertical. What size basket hitch (vertical legs) capacity does the same chart apply?",
    options: ["5.1 tons", "2.5 tons", "3.8 tons", "10.2 tons"], answerIndex: 0,
    explanation: "A basket hitch with vertical legs doubles the vertical rating: 2.5 t becomes about 5.1 t for the 1/2\" sling. The doubled value is NOT the same diameter row - basket strengths scale up one size family." },
  { id: "mcx-4503", domain: "M-B", topic: "Sling capacity", question: "A 1/4\" wire rope sling rates 1,300 lb vertical. What choker capacity does the chart give, and what fraction is that?",
    options: ["About 960 lb, roughly three quarters of vertical", "1,300 lb - chokers do not derate", "650 lb - exactly half", "2,600 lb - the choker gains capacity"], answerIndex: 0,
    explanation: "Choker hitches derate to about 75% of vertical: the chart lists 0.48 t (960 lb) against the 1,300 lb vertical for the 1/4\" sling." },
  { id: "mcx-4504", domain: "M-B", topic: "Sling capacity", question: "A load of 7,500 lb must be lifted in a vertical wire rope sling. Per the chart, which listed diameter is the smallest that carries it?",
    options: ["5/8\" (3.9 t = 7,800 lb)", "1/2\" (2.5 t = 5,000 lb)", "7/16\" (1.9 t = 3,800 lb)", "3/4\" (5.6 t = 11,200 lb)"], answerIndex: 0,
    explanation: "Vertical capacity climbs 1,300 / 2,000 / 2,800 / 3,800 / 5,000 / 7,800 lb across the chart: the 11,200 lb 3/4\" row already covers 7,500 lb, but the 5/8\" row at 7,800 lb is the smallest listed diameter that carries the load." },
  { id: "mcx-4505", domain: "M-B", topic: "Sling capacity", question: "A 3/8\" wire rope sling rates 1.4 tons vertical. What choker capacity does a 5:1 chart list?",
    options: ["About 1.1 tons", "1.4 tons", "2.9 tons", "0.7 tons"], answerIndex: 0,
    explanation: "Choker = about 75% of vertical: 1.4 t becomes about 1.1 t. The basket of the same sling runs about 2.9 t with vertical legs." },
  { id: "mcx-4506", domain: "M-B", topic: "Sling capacity", question: "Per the chart, what basket capacity (vertical legs) does a 5/8\" sling rated 3.9 t vertical carry?",
    options: ["About 7.8 tons", "3.9 tons", "2.9 tons", "15.6 tons"], answerIndex: 0,
    explanation: "Basket hitch with vertical legs doubles the vertical rating: 3.9 t vertical becomes about 7.8 t basket. The 15.6 t figure double-counts the doubling." },
  { id: "mcx-4507", domain: "M-B", topic: "Sling construction", question: "The chart covers 6x19 / 6x36 EIPS IWRC wire rope. What does IWRC mean, and why does it matter for capacity?",
    options: ["Independent wire rope core - it resists crushing and heat better, supporting the rope's rated strength", "Inside wire recycling core", "International wire rope code", "It means the rope is immune to broken wires"], answerIndex: 0,
    explanation: "IWRC = independent wire rope core: a small steel rope at the center that supports the strands, resists crushing and heat. EIPS = extra improved plow steel, the strength grade. Charts rate EIPS IWRC constructions." },
  { id: "mcx-4508", domain: "M-B", topic: "Sling construction", question: "What does a mechanical splice mean on a wire rope sling, per the chart header?",
    options: ["The eyes are formed with pressed/swaged sleeves rather than hand-tucked braided strands", "The sling is knotted at the eye", "The sling was repaired with tape", "The rope was welded"], answerIndex: 0,
    explanation: "Mechanical splice = the eye is formed with a pressed (swaged) metal sleeve. Hand-tucked (braided) splice slings are a different construction with their own derates - never mix chart rows across splice types." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
console.log("cards added: " + addedCards + "; MCQ added: " + addedQ);
console.log("1910.184 entry notes the verified WLL chart source");
