// one-shot: finish icon wiring (favicon png, manifest png-only, sw assets, css version)
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const base = join(dirname(fileURLToPath(import.meta.url)), "..");

// index.html: svg favicon -> png; version the css so the new styles arrive
let html = readFileSync(join(base, "index.html"), "utf8");
html = html.replace('<link rel="icon" type="image/svg+xml" href="icon.svg">', '<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">');
html = html.replace('href="tokens.css"', 'href="tokens.css?v=8"');
html = html.replace('href="styles.css"', 'href="styles.css?v=8"');
writeFileSync(join(base, "index.html"), html, "utf8");

// manifest: png-only icon entries
const mpath = join(base, "manifest.webmanifest");
const m = JSON.parse(readFileSync(mpath, "utf8"));
m.icons = [
  { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
  { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
  { src: "icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
  { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
];
writeFileSync(mpath, JSON.stringify(m, null, 2) + "\n", "utf8");

// sw.js: drop the svg precache entries
let sw = readFileSync(join(base, "sw.js"), "utf8");
sw = sw.replace('  "icon.svg",\n', "").replace('  "icon-maskable.svg",\n', "");
writeFileSync(join(base, "sw.js"), sw, "utf8");

// remove superseded icons + process artifacts
for (const f of ["icon.svg", "icon-maskable.svg", "icon-a.jpg", "icon-b.jpg", "icon-choice.html", "icon-candidate.jpg", "icon-candidate-2.jpg"]) {
  try { unlinkSync(join(base, f)); console.log("removed", f); } catch { /* already gone */ }
}
console.log("icon wiring finished");
