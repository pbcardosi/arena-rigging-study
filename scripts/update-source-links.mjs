// One-shot: normalize source links for all ESTA-family standards to the TSP free
// download page (or keep existing direct TSP PDF links). ANSI webstore, ETCP education,
// working-group, and news-letter links become the TSP published-docs page, where every
// one of these standards downloads free under the TSP EULA. Idempotent.
// Run: node scripts/update-source-links.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const studyDir = dirname(fileURLToPath(import.meta.url));
const dataFolder = join(studyDir, "..", "..", "etcp-arena-app-data");
const sPath = join(dataFolder, "standards.json");
const std = JSON.parse(readFileSync(sPath, "utf8"));
const TSP_DOCS = "https://tsp.esta.org/tsp/documents/published_docs.php";

let changed = 0;
for (const s of std.standards) {
  if (!/ansi-e1/i.test(s.id)) continue; // ESTA family only
  const cur = s.source_url || "";
  const bad =
    cur.includes("webstore.ansi.org") ||
    cur.includes("etcp.esta.org") ||
    cur.includes("working_groups") ||
    cur.includes("StandardsWatch") ||
    cur === "";
  if (bad && cur !== TSP_DOCS) {
    s.source_url = TSP_DOCS;
    changed++;
    console.log("fixed:", s.id, "<-", cur || "NONE");
  }
}

// ICOPER is also a TSP-published code of practice (free download).
const icoper = std.standards.find((s) => s.id === "icoper");
if (icoper && !icoper.source_url) {
  icoper.source_url = TSP_DOCS;
  changed++;
  console.log("fixed: icoper <- NONE");
}

writeFileSync(sPath, JSON.stringify(std, null, 2) + "\n", "utf8");
console.log("changed " + changed + " source links");
