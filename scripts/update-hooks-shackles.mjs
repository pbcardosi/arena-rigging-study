// One-shot: fold the user-supplied Crosby shackle-care + rated hook charts into the app data.
// Anchored against the saved excerpt. Idempotent. Run: node scripts/update-hooks-shackles.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const srcPath = join(studyDir, "..", "..", "research_notes", "ETCP Arena Rigging standards", "Crosby shackle and hook charts - user supplied.txt");

// 0) Anchor claims against the supplied excerpt.
const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
const t = norm(readFileSync(srcPath, "utf8"));
const claims = [
  "insure screw pin is tight before each lift",
  "use bolt type shackle for permanent installation",
  "do not side load round pin shackle",
  "use screw pin or bolt type to collect slings",
  "shackle load limit maximum included angle: 120°",
  "eyehook design factor: 5/1",
  "except alloy 30 ton and larger are 4-1/2 to 1",
  "shank and swivel design factor: 4-1/2 to 1",
  "do not sideload",
  "do not tip load",
  "do not backload",
  "hook load limit maximum included angle: 90°",
  "3/8 | 2 | HC | 3 | HA",
  "1/2 | 5 | JC | 7 | JA",
  "3/4 | 10 | LC | 15 | LA",
  "1 | 20 | OC | 30 | OA",
];
for (const c of claims) {
  if (!t.includes(norm(c))) { console.error("verification failed: " + c); process.exit(1); }
}
console.log("verified " + claims.length + " shackle/hook anchor claims");

// 1) Detail cards.
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const newCards = [
  {
    id: "card-hook-shackle-care-01", standard_id: "osha-1910-184", designation: "Crosby Shackle & Hook Care Chart",
    front: "What care rules does the Crosby chart attach to shackles, and what is the maximum included angle?",
    tags: ["osha", "m-b", "shackles", "hooks", "care-rules"],
    back: "**Shackle rules** (Crosby care chart):\n* Insure the screw pin is tight before each lift\n* Use a **bolt type** shackle for permanent installations\n* **Do not side load** a round pin shackle\n* Use screw pin or bolt type **to collect slings**\n* Shackle load limit: maximum included angle **120 degrees**\nExam pair-trap: hooks carry a stricter included angle (**90 degrees**) and a flat ban on side, tip, and back loading.",
  },
  {
    id: "card-hook-shackle-care-02", standard_id: "osha-1910-184", designation: "Crosby Hook Ratings Chart",
    front: "What design factors and loading bans does the Crosby chart apply to Quenched and Tempered hooks?",
    tags: ["osha", "m-b", "hooks", "design-factor"],
    back: "**Eye hooks: 5:1** design factor (alloy 30 t and larger: 4-1/2 to 1).\n**Shank and swivel hooks: 4-1/2 to 1**.\nRating scale (carbon/alloy tons): 3/8 in = 2/3, 1/2 in = 5/7, 5/8 in = 7-1/2/11, 3/4 in = 10/15, 1 in = 20/30, 1-1/4 in = 30/45.\n**Never**: side load, tip load, or back load a hook.\nMaximum included angle for hooks: **90 degrees**.",
  },
  {
    id: "card-hook-shackle-care-03", standard_id: "osha-1910-184", designation: "Crosby Shank & Swivel Hooks",
    front: "How do shank/swivel hook ratings differ from eye-hook ratings in the same chart?",
    tags: ["osha", "m-b", "hooks", "swivel"],
    back: "The chart rates shank and swivel hooks at a **4-1/2 to 1 design factor** while eye hooks run **5 to 1**.\nSo the same nominal size carries less on an eye hook than on a swivel hook: 3/8 in = 2 t carbon either way, but 1 in = **20 t shank/swivel** vs the eye-hook row's 20 t carbon at 1 in (check the column, never the size alone).\nThroat opening and the deformation indicator (A-A) are listed per size so a bent hook can be spotted against its original dimensions.",
  },
];
const seenCards = new Set(detailed.map((c) => c.id));
let addedCards = 0;
for (const c of newCards) { if (!seenCards.has(c.id)) { detailed.push(c); addedCards++; } }

// 2) MCQs grounded in the excerpt.
const mcqPath = join(dataFolder, "mcq-extra.json");
const mcqExtra = JSON.parse(readFileSync(mcqPath, "utf8"));
const newQ = [
  { id: "mcx-4601", domain: "M-B", topic: "Hooks", question: "Per the rated-hook chart, what design factor applies to Quenched and Tempered EYE hooks in carbon and alloy up to the largest sizes?",
    options: ["5 to 1", "4-1/2 to 1 for all", "3 to 1", "8 to 1"], answerIndex: 0,
    explanation: "Eye hooks run a 5:1 design factor across the chart; only alloy eye hooks 30 tons and larger drop to 4-1/2 to 1." },
  { id: "mcx-4602", domain: "M-B", topic: "Hooks", question: "What design factor applies to Quenched and Tempered SHANK and swivel hooks?",
    options: ["4-1/2 to 1", "5 to 1", "3 to 1", "6 to 1"], answerIndex: 0,
    explanation: "Shank and swivel hooks are rated at a 4-1/2 to 1 design factor, one half-step under the eye hook's 5:1 - a chart pair-trap the exam plants." },
  { id: "mcx-4603", domain: "M-B", topic: "Hooks", question: "A 1 in Quenched and Tempered hook is needed in the SHANK style. What carbon capacity does the chart list?",
    options: ["20 tons", "30 tons", "15 tons", "25 tons"], answerIndex: 0,
    explanation: "The chart's 1 in row lists 20 tons carbon (30 t alloy). Identify the hook style first, then read the matching column." },
  { id: "mcx-4604", domain: "M-B", topic: "Shackles", question: "Which shackle style does the care chart specify for PERMANENT installations?",
    options: ["Bolt type shackle", "Round pin shackle", "Screw pin shackle", "Any style with tight pins"], answerIndex: 0,
    explanation: "Use a bolt type shackle for permanent installation; screw pins are for applications where the pin is removed regularly, and their tightness is checked before each lift." },
  { id: "mcx-4605", domain: "M-B", topic: "Shackles", question: "What does the care chart require regarding a screw pin before every lift?",
    options: ["Insure the screw pin is tight before each lift", "Replace the pin each lift", "Lubricate and back off one turn", "Hand-tight is enough"], answerIndex: 0,
    explanation: "The first care rule: insure the screw pin is tight before each lift - a loose screw pin is the classic dropped-load cause." },
  { id: "mcx-4606", domain: "M-B", topic: "Hooks", question: "Which three loading practices are expressly banned for rated hooks on the care chart?",
    options: ["Side load, tip load, and back load", "Side load, choke, and basket", "Off-center, slow, and wet", "Double, choke, and girth"], answerIndex: 0,
    explanation: "The chart bans sideloading, tip loading, and backloading of hooks. Chokers and baskets are sling hitches - hooks take the load in the saddle, in line." },
  { id: "mcx-4607", domain: "M-B", topic: "Shackles", question: "What is the maximum included angle for SHACKLE load limit per the care chart?",
    options: ["120 degrees", "90 degrees", "60 degrees", "45 degrees"], answerIndex: 0,
    explanation: "Shackle included angle tops out at 120 degrees; hooks limit at 90 degrees. The pair is a planted exam trap - memorize them as a set." },
  { id: "mcx-4608", domain: "M-B", topic: "Shackles", question: "What is the pin's purpose in using a shackle to COLLECT slings, per the care chart?",
    options: ["Use a screw pin or bolt type shackle to collect slings", "Round pin shackles collect slings best", "Collect slings without a shackle", "Only welded shackles collect slings"], answerIndex: 0,
    explanation: "The chart directs using screw pin or bolt type shackles to collect (gather) slings at a master link - and forbids side loading round pin shackles." },
];
const seenQ = new Set(mcqExtra.map((q) => q.id));
let addedQ = 0;
for (const q of newQ) { if (!seenQ.has(q.id)) { mcqExtra.push(q); addedQ++; } }

writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(mcqPath, JSON.stringify(mcqExtra, null, "\t") + "\n", "utf8");
console.log("cards added: " + addedCards + "; MCQ added: " + addedQ);
