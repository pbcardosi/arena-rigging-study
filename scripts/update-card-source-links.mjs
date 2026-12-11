// One-shot: normalize the detailed flashcards' source_url values for ESTA-family
// standards to TSP free-download links (keeping known-good direct TSP PDF links).
// Idempotent. Run: node scripts/update-card-source-links.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const dPath = join(dataFolder, "detailed_flashcards.json");
const detailed = JSON.parse(readFileSync(dPath, "utf8"));
const bPath = join(dataFolder, "flashcards.json");
const basic = JSON.parse(readFileSync(bPath, "utf8"));
const TSP_DOCS = "https://tsp.esta.org/tsp/documents/published_docs.php";

let changed = 0;
const fixDeck = (deck, name) => {
  for (const c of deck) {
    if (!/^(ansi-e1|icoper)/i.test(c.standard_id || "")) continue; // ESTA family only
    const cur = c.source_url || "";
    const bad =
      !cur ||
      cur.includes("webstore.ansi.org") ||
      cur.includes("etcp.esta.org") ||
      cur.includes("osha.gov") ||
      cur.includes("working_groups") ||
      cur.includes("StandardsWatch") ||
      (cur.includes("tsp.esta.org/tsp/documents/docs/") && cur.includes("E1.56")); // typo'd E1.56 direct link
    if (bad) {
      c.source_url = TSP_DOCS;
      changed++;
      console.log("fixed:", name, c.id, "<-", cur || "NONE");
    }
  }
};
fixDeck(detailed, "detailed");
fixDeck(basic, "basic");

// Standards entry for E1.56 typo sweep too (safety net).
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
for (const s of std.standards) {
  if (/^(ansi-e1|icoper)/i.test(s.id) && (s.source_url || "").includes("webstore.ansi.org")) {
    s.source_url = TSP_DOCS;
    changed++;
    console.log("fixed standard:", s.id);
  }
}

writeFileSync(dPath, JSON.stringify(detailed, null, 2) + "\n", "utf8");
writeFileSync(bPath, JSON.stringify(basic, null, 2) + "\n", "utf8");
writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("changed " + changed + " card links");
