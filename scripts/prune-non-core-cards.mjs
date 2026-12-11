// One-shot: remove the peripheral + core-adjacent flashcards (non-core), and tag the
// untagged osha-1910.184 cards as core (they are core exam material). Idempotent.
// Run: node scripts/prune-non-core-cards.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const dPath = join(dataFolder, "detailed_flashcards.json");
const bPath = join(dataFolder, "flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const basic = JSON.parse(readFileSync(bPath, "utf8"));

const isNonCore = (c) => {
  const tags = c.tags || [];
  return tags.includes("peripheral") || tags.includes("core-adjacent");
};

let removedDetailed = 0, removedBasic = 0, tagged = 0;
for (const [deck, arr, path] of [["detailed", detailed, dPath], ["basic", basic, bPath]]) {
  const before = arr.length;
  const kept = arr.filter((c) => !isNonCore(c));
  removedDetailed += deck === "detailed" ? before - kept.length : 0;
  removedBasic += deck === "basic" ? before - kept.length : 0;
  console.log("removed from", deck + ":", before - kept.length, "of", before);
  // tag the osha-1910-184 cards as core (they are core exam content, untagged to date)
  for (const c of kept) {
    if (c.standard_id === "osha-1910-184") {
      const tags = c.tags || [];
      if (!tags.includes("core") && !tags.includes("core-adjacent") && !tags.includes("peripheral")) {
        c.tags = ["core", ...tags];
        tagged++;
      }
    }
  }
  writeFileSync(path, JSON.stringify(kept, null, deck === "basic" ? null : 2) + "\n", "utf8");
}
console.log("removed detailed:", removedDetailed, "| removed basic:", removedBasic, "| osha-1910-184 cards tagged core:", tagged);
