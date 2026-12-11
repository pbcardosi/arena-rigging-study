// Smoke test: data integrity + every module has cards. Run: node scripts/smoke.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(appDir, "data", "standards.json"), "utf8"));

const fail = (msg) => { console.error("FAIL:", msg); process.exit(1); };
if (!Array.isArray(data.standards) || data.standards.length !== 83) fail(`expected 83 standards, got ${data.standards?.length}`);
if (!data.standards.some((s) => s.designation === "ICOPER")) fail("ICOPER missing from standards");
if (!data.icoper?.sections?.length) fail("ICOPER sections missing");
if (data.icoper.sections.length !== 11) fail(`expected 11 ICOPER sections, got ${data.icoper.sections.length}`);
if (!Array.isArray(data.flashcards) || data.flashcards.length < data.standards.length) fail(`expected at least ${data.standards.length} flashcards, got ${data.flashcards?.length}`);
if (!data.detailed_flashcards?.length) fail("detailed_flashcards missing");
if (new Set(data.standards.map((s) => s.id)).size !== data.standards.length) fail("duplicate standard ids");
if (data.standards.some((s) => !s.module_ids?.length)) fail("standard with no module");
const official = data.standards.filter((s) => s.etcp_official).map((s) => s.designation).sort();
const expected = ["ANSI E1.1", "ANSI E1.2", "ANSI E1.15", "ANSI E1.21", "ANSI E1.8"].sort();
if (JSON.stringify(official) !== JSON.stringify(expected)) fail(`etcp_official mismatch: ${official}`);
for (const m of data.modules) {
  const n = data.flashcards.filter((c) => {
    const cardModules = c.module_ids || [];
    const s = data.standards.find((x) => x.id === c.standard_id);
    const stdModules = s ? s.module_ids : [];
    const applicableModules = cardModules.length > 0 ? cardModules : stdModules;
    return applicableModules.includes(m.id);
  }).length;
  if (!n) fail(`module ${m.id} has no flashcards`);
  console.log(`ok module ${m.id}: ${n} cards`);
}
if (!data.conflicts_and_gaps?.length) fail("no conflicts");
// System theme: dark tokens gated on prefers-color-scheme, meta opts form controls in.
const tokensCss = readFileSync(join(appDir, "tokens.css"), "utf8");
if (!tokensCss.includes("@media (prefers-color-scheme: dark)")) fail("tokens.css missing dark system-theme block");
if (!tokensCss.includes("color-scheme: dark")) fail("tokens.css dark block missing color-scheme: dark");
const html = readFileSync(join(appDir, "index.html"), "utf8");
if (!html.includes('name="color-scheme" content="light dark"')) fail('index.html missing color-scheme meta');
console.log("ok system theme: prefers-color-scheme dark tokens + color-scheme meta");
// Spaced repetition: unique card ids to schedule, SRS controls present, engine loaded.
if (new Set(data.flashcards.map((c) => c.id)).size !== data.flashcards.length) fail("duplicate flashcard ids (needed for SRS scheduling)");
const appJs = readFileSync(join(appDir, "app.js"), "utf8");
if (!appJs.includes("etcp-arena-srs-v1")) fail("app.js missing SRS storage key");
if (!appJs.includes("function srsRate")) fail("app.js missing srsRate");
for (const id of ["srs-start", "srs-exit", "srs-rate-again", "srs-rate-hard", "srs-rate-good", "srs-rate-easy", "srs-due"]) {
  if (!html.includes(`id="${id}"`)) fail(`index.html missing #${id}`);
}
console.log("ok spaced repetition: unique card ids, srsRate engine, review controls present");
// Missed-question loop: mistake deck + quiz history storage, capture hooks, history UI.
const appJs2 = appJs; // reuse
if (!appJs2.includes("etcp-arena-mistakes-v1") || !appJs2.includes("captureMistake")) fail("app.js missing mistake capture");
if (!appJs2.includes("etcp-arena-history-v1")) fail("app.js missing quiz history storage");
for (const id of ["quiz-history", "quiz-hist-list", "quiz-hist-note", "quiz-drill-weak"]) {
  if (!html.includes(`id="${id}"`)) fail(`index.html missing #${id}`);
}
console.log("ok missed-question loop: capture hooks, history UI, weak-domain drill present");
// Lessons: every scored sub-domain covered (content-driven; multiple lessons per domain allowed).
if (!appJs.includes("etcp-arena-lessons-v1")) fail("app.js missing lessons progress key");if (!appJs.includes("openLesson") || !appJs.includes("renderLessons")) fail("app.js missing lessons renderer");
if (!data.lessons || !data.lessons.lessons?.length) fail("lessons missing from data payload");
const expectedDomains = ["P-A", "P-B", "P-C", "I-A", "I-B", "I-C", "M-A", "M-B"].sort();
const lessonDomains = data.lessons.lessons.map((l) => l.domain);
if (!expectedDomains.every((d) => lessonDomains.includes(d)) || lessonDomains.some((d) => !expectedDomains.includes(d)))
  fail("lessons must cover only the scored sub-domains, got: " + lessonDomains.sort().join(","));
for (const id of ["lessons-list", "lesson-reader", "lesson-mark-read", "lesson-drill", "lesson-flashcards"]) {
  if (!html.includes(`id="${id}"`)) fail(`index.html missing #${id}`);
}
console.log("ok lessons: sub-domain coverage, reader wired, progress backed up");
// PWA: manifest parses (png-only icons), service worker caches the shell, registration guarded to http(s).
const manifest = JSON.parse(readFileSync(join(appDir, "manifest.webmanifest"), "utf8"));
if (!manifest.start_url || manifest.display !== "standalone") fail("manifest missing start_url or display");
if (manifest.icons?.some((i) => i.type === "image/svg+xml")) fail("manifest still references hand-drawn svg icons");
if (!/href="icon-192\.png(\?v=\d+)?"/.test(html)) fail("index.html header icon not switched to the approved art");
if (!html.includes('href="styles.css?v=')) fail("index.html styles are not cache-versioned");
const stylesCss = readFileSync(join(appDir, "styles.css"), "utf8");
if (!stylesCss.includes("[hidden] { display: none !important; }")) fail("styles.css missing [hidden] display guard (dropdown would render permanently)");
const sw = readFileSync(join(appDir, "sw.js"), "utf8");
if (!sw.includes("cache.addAll(ASSETS)")) fail("sw.js missing precache of app shell");
if (!sw.includes("data/standards.json")) fail("sw.js not caching the data payload");
if (!appJs.includes('"serviceWorker" in navigator') || !appJs.includes("location.protocol")) fail("app.js missing guarded SW registration");
for (const f of ["icon-192.png", "icon-512.png", "icon-maskable-192.png", "icon-maskable-512.png", "apple-touch-icon.png", "favicon.ico"]) {
  if (readFileSync(join(appDir, f)).length < 300) fail(`missing or empty icon ${f}`);
}
if (!html.includes('rel="apple-touch-icon"')) fail("index.html missing apple-touch-icon link");
if (!/href="favicon\.ico(\?v=\d+)?"/.test(html)) fail("index.html missing favicon link");
console.log("ok pwa: manifest + service worker + guarded registration + icons");
// Backup / restore lives in the app menu (brand icon). Items: save/open/print/reset/exit.
for (const id of ["app-menu", "app-menu-btn", "backup-import"]) {
  if (!html.includes(`id="${id}"`)) fail(`index.html missing #${id}`);
}
for (const item of ["save", "open", "print", "reset", "exit"]) {
  if (!html.includes(`data-menu="${item}"`)) fail(`index.html missing app-menu item ${item}`);
}
if (!appJs.includes("etcp-arena-history-v1") || !appJs.includes("buildBackup") || !appJs.includes("importBackup")) fail("app.js missing backup/restore engine");
if (!appJs.includes("resetAllData")) fail("app.js missing resetAllData");
if (!appJs.includes('etcp-arena-progress-v1')) fail("app.js missing progress storage key reference");
// Exam-day flagging: flag button, palette present, state wired.
for (const id of ["quiz-flag", "quiz-palette", "quiz-palette-btn"]) {
  if (!html.includes(`id="${id}"`)) fail(`index.html missing #${id}`);
}
if (!appJs.includes("toggleQuizFlag") || !appJs.includes("updateQuizPalette")) fail("app.js missing flagging functions");
// Drill summary: score card + misses loop present.
for (const id of ["mcq-summary", "mcq-score-big", "mcq-redrill-misses", "mcq-again", "mcq-nav"]) {
  if (!html.includes(`id="${id}"`)) fail(`index.html missing #${id}`);
}
if (!appJs.includes("showDrillSummary") || !appJs.includes("redrillMisses")) fail("app.js missing drill summary engine");
// Grouped navigation: 4 group tabs opening dropdowns; file menu in the brand-icon dropdown.
for (const g of ["learn", "drill", "test", "reference"]) {
  if (!html.includes(`data-group="${g}"`)) fail(`index.html missing nav group ${g}`);
}
if (!html.includes('id="group-menu"')) fail("index.html missing group dropdown");
if (!html.includes('id="app-menu-btn"') || !html.includes('class="header-brand"')) fail("index.html missing brand icon + wordmark header");
if (!appJs.includes("openGroupMenu") || !appJs.includes("closeGroupMenu")) fail("app.js missing group dropdown engine");
for (const v of ["study", "lessons", "flashcards", "library", "conflicts", "icoper", "mcq", "quiz", "formulas"]) {
  if (!appJs.includes(v + ': "')) fail(`app.js group map missing view ${v}`);
}
console.log("ok app-menu: icon dropdown navigation + file items wired");
// Scripts load exactly once (double includes made every toggle fire twice).
const dupScripts = ["app.js", "data.js"].filter((f) => (html.match(new RegExp(`src="${f}`, "g")) || []).length !== 1);
if (dupScripts.length) fail(`duplicate script include(s): ${dupScripts.join(", ")}`);
console.log(`ok ${data.standards.length} standards, ${data.flashcards.length} flashcards (incl. ${data.detailed_flashcards?.length} detailed), ${data.conflicts_and_gaps.length} conflicts, ${data.icoper.sections.length} ICOPER sections`);

// Question-bank quality: no repeats, every question counts toward a test, and the
// right answer isn't given away by being the longest option.
{
  const outline = new Set(data.exam_outline.domains.flatMap((d) => d.subdomains.map((s) => s.code)));
  const stray = data.mcq.filter((q) => !outline.has(q.domain)).map((q) => q.id);
  if (stray.length) fail(`questions outside the exam outline (never used in tests): ${stray.join(", ")}`);
  const seen = new Map();
  for (const q of data.mcq) {
    const k = q.question.toLowerCase().replace(/\s+/g, " ").trim();
    if (seen.has(k)) fail(`duplicate question: ${seen.get(k)} and ${q.id}`);
    seen.set(k, q.id);
    if (new Set(q.options).size !== 4) fail(`${q.id}: options are not 4 distinct answers`);
  }
  const longest = data.mcq.filter((q) => {
    const c = q.options[q.answerIndex].length;
    return q.options.every((o, i) => i === q.answerIndex || o.length < c);
  }).length;
  const share = longest / data.mcq.length;
  if (share > 0.45) fail(`right answer is the longest option in ${(share * 100).toFixed(0)}% of questions`);
  console.log(`ok mcq quality: ${data.mcq.length} questions, no duplicates, right answer longest in ${(share * 100).toFixed(0)}%`);
}
