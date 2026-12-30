"use strict";
/* ETCP Arena Rigging study app — vanilla JS, no build step.
   Data comes from data.js (window.APP_DATA), generated from
   ../etcp-arena-app-data/standards.json by scripts/build-data.mjs. */

const STORE_KEY = "etcp-arena-progress-v1";
const FLAGGED_KEY = "etcp-arena-flagged-v1";
const ITEMSTATS_KEY = "etcp-arena-itemstats-v1";
const ASTASK_KEY = "etcp-arena-assignments-v1";
const STUDENT_KEY = "etcp-arena-student-v1";
const QUIZ_SAVE_KEY_GLOBAL = "etcp-arena-quiz-inprogress-v1"; // same as QUIZ_SAVE_KEY, needed before it is declared
let itemStats = {};
try { itemStats = JSON.parse(localStorage.getItem(ITEMSTATS_KEY) || "{}") || {}; } catch { /* private mode */ }
function saveItemStats() { try { localStorage.setItem(ITEMSTATS_KEY, JSON.stringify(itemStats)); } catch { /* private mode */ } }
function recordItemResult(mcq, isCorrect) {
  if (!mcq) return;
  const st = itemStats[mcq.id] || (itemStats[mcq.id] = { a: 0, c: 0 });
  st.a++;
  if (isCorrect) st.c++;
  st.last = Date.now();
  saveItemStats();
  markStudyDay();
}
let flagged = {};
try { flagged = JSON.parse(localStorage.getItem(FLAGGED_KEY) || "{}") || {}; } catch { /* private mode */ }
function saveFlagged() { try { localStorage.setItem(FLAGGED_KEY, JSON.stringify(flagged)); } catch { /* private mode */ } }
const data = window.APP_DATA;
if (!data) throw new Error("APP_DATA missing — run: node scripts/build-data.mjs");

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Format flashcard back text: **bold**, line breaks, bullet points
const formatCard = (text) => {
  if (!text) return "";
  let html = esc(text);
  // Bold markers: **bold**
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // Line breaks
  html = html.replace(/\n/g, "<br>");
  return html;
};

/* ---------- progress (localStorage, best-effort) ---------- */
let progress = {};
try { progress = JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {}; } catch { progress = {}; }
function saveProgress() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch { /* private mode */ }
  updateKnownStat();
}
function updateKnownStat() {
  const el = $("[data-stat='known']");
  if (el) el.textContent = String(Object.values(progress).filter((v) => v === "known").length);
}

/* ---------- study streak (local calendar days with any study activity) ---------- */
const STUDY_DAYS_KEY = "etcp-arena-days-v1";
let studyDays = {};
try { studyDays = JSON.parse(localStorage.getItem(STUDY_DAYS_KEY) || "{}") || {}; } catch { studyDays = {}; }
function dayKey(t) {
  const d = new Date(t);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function markStudyDay(t) {
  const k = dayKey(t || Date.now());
  if (studyDays[k]) return;
  studyDays[k] = true;
  try { localStorage.setItem(STUDY_DAYS_KEY, JSON.stringify(studyDays)); } catch { /* private mode */ }
  renderStreak();
}
function streakInfo() {
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const back = (n) => dayKey(today.getTime() - n * 86400000);
  const studiedToday = !!studyDays[back(0)];
  let current = 0;
  for (let n = studiedToday ? 0 : 1; studyDays[back(n)]; n++) current++;
  const sorted = Object.keys(studyDays).sort();
  let best = 0, run = 0, prev = null;
  for (const k of sorted) {
    const t = new Date(k + "T12:00:00").getTime();
    run = prev !== null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1;
    best = Math.max(best, run); prev = t;
  }
  const last14 = Array.from({ length: 14 }, (_, i) => ({ key: back(13 - i), on: !!studyDays[back(13 - i)] }));
  return { current, best, studiedToday, total: sorted.length, last14 };
}
function streakHtml() {
  const s = streakInfo();
  const msg = s.current === 0
    ? (s.total ? "Your streak has ended. Study today to start a new one." : "Answer a question, rate a flashcard or read a lesson to start a streak.")
    : s.studiedToday ? "You've studied today. Come back tomorrow to keep it going." : "Study today to keep your streak going.";
  return `<div class="streak-main"><strong data-testid="streak-current">${s.current}</strong><span>day${s.current === 1 ? "" : "s"} in a row</span></div>
    <div class="streak-side">
      <p class="streak-msg" data-testid="streak-message">${msg}</p>
      <div class="streak-dots" aria-label="Last 14 days">${s.last14.map((d) => `<span class="streak-dot${d.on ? " on" : ""}" title="${d.key}${d.on ? ": studied" : ""}"></span>`).join("")}</div>
      <p class="streak-meta" data-testid="streak-best">Best: ${s.best} day${s.best === 1 ? "" : "s"} · ${s.total} study day${s.total === 1 ? "" : "s"} in total</p>
    </div>`;
}
function renderStreak() {
  $$("[data-streak]").forEach((el) => { el.innerHTML = streakHtml(); });
}
const STUDY_DAYS_SEEDED_KEY = "etcp-arena-days-seeded-v2";
// A schedule entry the learner actually rated (not one the app created on opening Flashcards).
// Older rated entries have no `r` flag: first ratings give reps >= 1 with ivl 1 or 4, while
// app-created entries are reps 0, or reps 1 with ivl 7 for "known" standards.
function srsWasRated(c) { return !!c && (c.r === 1 || c.reps >= 2 || (c.reps === 1 && c.ivl !== 7)); }
function seedStudyDays() {
  // One-time rebuild of study days from recorded activity. It runs once per browser
  // (and again after a backup import), so app-created timestamps never add fake days.
  try { if (localStorage.getItem(STUDY_DAYS_SEEDED_KEY)) return; } catch { return; }
  studyDays = {};
  const stamps = [];
  Object.values(itemStats).forEach((v) => v && v.last && stamps.push(v.last));
  Object.values(srs).forEach((v) => srsWasRated(v) && v.last && stamps.push(v.last));
  Object.values(lessonProgress).forEach((v) => typeof v === "number" && stamps.push(v));
  quizHistory.forEach((h) => h && h.at && stamps.push(h.at));
  stamps.forEach((t) => { studyDays[dayKey(t)] = true; });
  try {
    localStorage.setItem(STUDY_DAYS_KEY, JSON.stringify(studyDays));
    localStorage.setItem(STUDY_DAYS_SEEDED_KEY, "1");
  } catch { /* private mode */ }
}

/* ---------- backup / restore ---------- */
const BACKUP_KEYS = {
  [STORE_KEY]: "object",
  "etcp-arena-srs-v1": "object",
  "etcp-arena-mistakes-v1": "object",
  "etcp-arena-history-v1": "array",
  "etcp-arena-lessons-v1": "object",
  [FLAGGED_KEY]: "object",
  [ITEMSTATS_KEY]: "object",
  [ASTASK_KEY]: "object",
  [STUDENT_KEY]: "object",
  "etcp-arena-days-v1": "object",
};
function buildBackup() {
  const data = {};
  for (const key of Object.keys(BACKUP_KEYS)) {
    try { data[key] = JSON.parse(localStorage.getItem(key) || "null"); } catch { data[key] = null; }
  }
  return JSON.stringify({ app: "etcp-arena-study", version: 1, exportedAt: new Date().toISOString(), data }, null, 1);
}
function exportBackup() {
  const blob = new Blob([buildBackup()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const d = new Date();
  const stamp = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  a.href = url;
  a.download = "etcp-arena-backup-" + stamp + ".json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
// Restore from a backup string. Writes the known keys, leaves unknown keys alone,
// and returns a summary for display (caller reloads the page afterwards).
// Combining keeps work from both devices. Every rule picks or unites and never adds, so
// opening the same backup twice changes nothing the second time.
const UNDO_COMBINE_KEY = "etcp-arena-before-combine-v1";
function combineSaved(key, mine, theirs, backup) {
  if (mine === null || mine === undefined) mine = Array.isArray(theirs) ? [] : {};
  if (key === "etcp-arena-history-v1") {
    const seen = new Set();
    return [...mine, ...theirs]
      .filter((h) => { const k = JSON.stringify([h && h.at, h && h.mode, h && h.correct, h && h.total]); if (!h || seen.has(k)) return false; seen.add(k); return true; })
      .sort((a, b) => new Date(a.at) - new Date(b.at)).slice(-60);
  }
  const pick = {
    // Marked "still learning" on either device stays "still learning".
    [STORE_KEY]: (a, b) => (a === "learning" || b === "learning" ? "learning" : a || b),
    // The most recent real rating wins; entries the app made by itself never beat one.
    "etcp-arena-srs-v1": (a, b, id) => {
      if (!id.startsWith("mistake-") && srsWasRated(a) !== srsWasRated(b)) return srsWasRated(a) ? a : b;
      return (b.last || 0) > (a.last || 0) ? b : a;
    },
    "etcp-arena-mistakes-v1": (a, b) => ((b.wrongCount || 0) > (a.wrongCount || 0) ? b : a),
    [ITEMSTATS_KEY]: (a, b) => {
      const top = (b.a || 0) > (a.a || 0) || ((b.a || 0) === (a.a || 0) && (b.last || 0) > (a.last || 0)) ? b : a;
      return { ...top, last: Math.max(a.last || 0, b.last || 0) || undefined };
    },
  }[key] || ((a, b) => a || b);
  const out = { ...mine };
  for (const [id, val] of Object.entries(theirs)) {
    if (val === null || val === undefined) continue;
    out[id] = out[id] === null || out[id] === undefined ? val : pick(out[id], val, id);
  }
  if (key === STUDY_DAYS_KEY) {
    // Older backups have no study days, so also count the days their activity shows.
    const stamps = [];
    Object.values(backup[ITEMSTATS_KEY] || {}).forEach((v) => v && v.last && stamps.push(v.last));
    Object.values(backup["etcp-arena-lessons-v1"] || {}).forEach((v) => typeof v === "number" && stamps.push(v));
    (backup["etcp-arena-history-v1"] || []).forEach((h) => h && h.at && stamps.push(h.at));
    stamps.forEach((s) => { out[dayKey(s)] = true; });
  }
  return out;
}
function importBackup(text, combine = false) {
  let parsed;
  try { parsed = JSON.parse(text); } catch { return { ok: false, error: "That file is not valid JSON." }; }
  if (!parsed || typeof parsed !== "object" || parsed.app !== "etcp-arena-study" || typeof parsed.data !== "object") {
    return { ok: false, error: "That file is not an ETCP Arena Study backup." };
  }
  if (parsed.version !== 1) {
    return { ok: false, error: "Unsupported backup version (" + parsed.version + ")." };
  }
  // Validate everything first, then replace all saved progress in one pass; if any
  // write fails, put every key back the way it was.
  const summary = {};
  const writes = [];
  for (const key of Object.keys(BACKUP_KEYS)) {
    const type = BACKUP_KEYS[key];
    let val = parsed.data[key];
    if (combine && key === STUDY_DAYS_KEY && !val) val = {};
    if (val === null || val === undefined) { if (!combine) writes.push([key, null]); continue; }
    const typeOk = type === "object" ? (typeof val === "object" && !Array.isArray(val)) : Array.isArray(val);
    if (!typeOk) return { ok: false, error: "Unexpected shape for " + key + "; nothing was changed." };
    if (combine) {
      let mine = null;
      try { mine = JSON.parse(localStorage.getItem(key) || "null"); } catch { /* unreadable: use the backup's */ }
      if (mine !== null && (typeof mine !== "object" || Array.isArray(mine) !== (type === "array"))) mine = null;
      try { val = combineSaved(key, mine, val, parsed.data); } catch { return { ok: false, error: "That backup could not be combined; nothing was changed." }; }
    }
    const payload = JSON.stringify(val);
    if (payload.length > 4_000_000) return { ok: false, error: "Backup entry too large for this browser (" + key + "); nothing was changed." };
    writes.push([key, payload]);
    summary[key] = type === "array" ? val.length : Object.keys(val).length;
  }
  // Opening the same backup again changes nothing, so it must not replace the undo copy.
  if (combine && writes.some(([key, payload]) => localStorage.getItem(key) !== payload)) writes.push([UNDO_COMBINE_KEY, buildBackup()], [STUDY_DAYS_SEEDED_KEY, "1"]);
  const before = {};
  try { for (const [key] of writes) before[key] = localStorage.getItem(key); } catch { return { ok: false, error: "Saving failed (private mode); nothing was changed." }; }
  try {
    for (const [key, payload] of writes) {
      if (payload === null) localStorage.removeItem(key); else localStorage.setItem(key, payload);
    }
    if (!combine) {
      localStorage.removeItem(QUIZ_SAVE_KEY_GLOBAL);
      localStorage.removeItem("etcp-arena-days-seeded-v2");
    }
  } catch {
    for (const key of Object.keys(before)) {
      try { if (before[key] === null) localStorage.removeItem(key); else localStorage.setItem(key, before[key]); } catch { /* best effort */ }
    }
    return { ok: false, error: "Saving failed (storage full); your previous progress was kept." };
  }
  return { ok: true, summary };
}
// Puts back the progress saved just before the last combine.
function undoCombine() {
  const text = localStorage.getItem(UNDO_COMBINE_KEY);
  if (!text) return;
  if (!window.confirm("Undo the last combine? This device goes back to how it was before, and anything studied here since then is lost.")) return;
  const result = importBackup(text);
  if (!result.ok) { window.alert("Undo failed: " + result.error); return; }
  try { localStorage.setItem(STUDY_DAYS_SEEDED_KEY, "1"); localStorage.removeItem(UNDO_COMBINE_KEY); } catch { /* private mode */ }
  location.reload();
}
// App menu wiring. One capture-phase controller owns the menu state; every
// open/close is idempotent, so duplicated listeners cannot corrupt the state.
function resetAllData() {
  if (!window.confirm("Delete ALL saved progress: marks, review schedule, missed-question cards, and quiz history? Consider saving a backup first.")) return;
  if (!window.confirm("This cannot be undone. Really reset everything?")) return;
  for (const key of [...Object.keys(BACKUP_KEYS), QUIZ_SAVE_KEY_GLOBAL, UNDO_COMBINE_KEY]) {
    try { localStorage.removeItem(key); } catch { /* private mode */ }
  }
  location.reload();
}
document.addEventListener("click", (e) => {
  const menu = $("#app-menu");
  if (!menu) return;
  const onButton = e.target.closest("#app-menu-btn");
  const inMenu = e.target.closest("#app-menu");
  if (menu.hidden) {
    if (onButton) {
      menu.hidden = false;
      $("#app-menu-btn").setAttribute("aria-expanded", "true");
    }
    return;
  }
  if (onButton || !inMenu) {
    menu.hidden = true;
    $("#app-menu-btn").setAttribute("aria-expanded", "false");
    return;
  }
  const item = e.target.closest("button[data-menu]");
  if (item) {
    menu.hidden = true;
    $("#app-menu-btn").setAttribute("aria-expanded", "false");
    const action = item.dataset.menu;
    if (action === "save") exportBackup();
    else if (action === "open") $("#backup-import").click();
    else if (action === "undo-combine") undoCombine();
    else if (action === "reset") resetAllData();
    else if (action === "print") window.print();
  }
}, true);
document.addEventListener("keydown", (e) => {
  const typing = e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA");
  if (e.key === "Escape") {
    if (typing) { e.target.blur(); return; }
    const menu = $("#app-menu");
    if (menu && !menu.hidden) {
      menu.hidden = true;
      $("#app-menu-btn").setAttribute("aria-expanded", "false");
      return;
    }
    const groupMenu = $("#group-menu");
    if (groupMenu && !groupMenu.hidden) {
      groupMenu.hidden = true;
      $$("nav [data-group]").forEach((b) => b.setAttribute("aria-expanded", "false"));
      return;
    }
  }
  // any alphanumeric/space keypress dismisses open menus — but not while typing in a field
  if (typing) return;
  const anyMenu = $("#app-menu") || $("#group-menu");
  if (anyMenu && !anyMenu.hidden && e.key && e.key !== "Shift" && e.key !== "Control" && e.key !== "Alt" && e.key !== "Meta") {
    closeAllMenus();
  }
}, true);
// The instant the mouse is pressed (or scrolled) anywhere outside an open menu,
// close it. Capture phase + pointerdown so no click synthesis is required.
function closeMenuIfOutside(e) {
  const menu = $("#app-menu");
  const groupMenu = $("#group-menu");
  if (e.target.closest("#app-menu") || e.target.closest("#app-menu-btn")) return;
  if (e.target.closest("#group-menu") || (e.target.closest("nav [data-group]"))) return;
  if (menu && !menu.hidden) {
    menu.hidden = true;
    $("#app-menu-btn").setAttribute("aria-expanded", "false");
  }
  if (groupMenu && !groupMenu.hidden) {
    groupMenu.hidden = true;
    $$("nav [data-group]").forEach((b) => b.setAttribute("aria-expanded", "false"));
  }
}
document.addEventListener("pointerdown", closeMenuIfOutside, true);
document.addEventListener("mousedown", closeMenuIfOutside, true);
document.addEventListener("wheel", closeMenuIfOutside, { capture: true, passive: true });
try { $("[data-menu='undo-combine']").hidden = !localStorage.getItem(UNDO_COMBINE_KEY); } catch { /* private mode */ }
$("#backup-import").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || "");
    const dialog = $("#import-dialog");
    dialog.returnValue = "";
    dialog.onclose = () => {
      const how = dialog.returnValue;
      if (how !== "combine" && how !== "replace") return;
      if (how === "replace" && !window.confirm("Replace erases the progress on this device and uses only the backup. Continue?")) return;
      const result = importBackup(text, how === "combine");
      if (!result.ok) { window.alert("Import failed: " + result.error); return; }
      window.alert(how === "combine" ? "Progress combined. The page will reload." : "Backup opened. The page will reload.");
      location.reload();
    };
    dialog.showModal();
  };
  reader.onerror = () => window.alert("Could not read that file.");
  reader.readAsText(file);
});

/* ---------- find anywhere (global search) ---------- */
function closeAppMenu() {
  const menu = $("#app-menu");
  if (!menu) return;
  menu.hidden = true;
  $("#app-menu-btn").setAttribute("aria-expanded", "false");
}
let searchRuns = [];
function jumpToFlashcard(cardId) {
  if (reviewMode) exitReview();
  showView("flashcards");
  $("#session-module").value = "all";
  if ($("#session-module").selectedIndex === -1) $("#session-module").value = $("#session-module").options[0].value;
  buildQueue();
  const i = queue.findIndex((c) => c.id === cardId);
  if (i >= 0) { index = i; flipped = false; renderCard(); }
}
function jumpToMcq(mcqId) {
  $("#mcq-domain").value = "all";
  trackMcqCode = null;
  buildMCQQueue();
  showView("mcq");
  const i = mcqQueue.findIndex((x) => x.id === mcqId);
  if (i >= 0) { mcqIndex = i; renderMCQ(); }
}
function scrollHit(sel) {
  const el = document.querySelector(sel);
  if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("flash-hit"); setTimeout(() => el.classList.remove("flash-hit"), 1400); }
}
function collectSearchResults(q) {
  const ql = q.toLowerCase();
  const hits = [];
  const counts = {};
  const add = (group, label, hay, run) => {
    counts[group] = counts[group] || 0;
    if (hits.length < 30 && counts[group] < 5 && hay.toLowerCase().includes(ql)) {
      counts[group]++;
      hits.push({ group, label, run });
    }
  };
  data.standards.forEach((s) => add("Standards", s.designation + ": " + s.title, `${s.designation} ${s.title} ${s.edition_status} ${s.app_use}`, () => {
    showView("library");
    $("#library-search").value = q;
    $("#library-search").dispatchEvent(new Event("input", { bubbles: true }));
    scrollHit(`.library-item`);
  }));
  (data.lessons ? data.lessons.lessons : []).forEach((l) => add("Lessons", l.title, l.title + " " + l.sections.map((sec) => sec.heading + " " + sec.body).join(" "), () => {
    showView("lessons");
    openLesson(l.id);
  }));
  data.flashcards.forEach((c) => add("Flashcards", (c.front || "").slice(0, 70), `${c.front} ${c.back} ${(c.tags || []).join(" ")}`, () => jumpToFlashcard(c.id)));
  data.mcq.forEach((q2) => add("Multiple Choice", (q2.question || "").slice(0, 70), `${q2.question} ${q2.options.join(" ")} ${q2.explanation}`, () => jumpToMcq(q2.id)));
  (data.icoper ? data.icoper.sections : []).forEach((s) => add("ICOPER", s.number + " " + s.title, `${s.number} ${s.title} ${s.summary}`, () => {
    showView("icoper");
    scrollHit(`[data-icoper="${s.number}"]`);
  }));
  data.conflicts_and_gaps.forEach((c) => add("Conflicts", c.title, `${c.title} ${c.conflict} ${c.teach_rule}`, () => {
    showView("conflicts");
    scrollHit(`[data-conflict="${c.id}"]`);
  }));
  $$("[data-chart]").forEach((b) => add("Charts", b.querySelector("h3").textContent, b.textContent, () => {
    showView("charts");
    scrollHit(`[data-chart="${b.dataset.chart}"]`);
  }));
  return hits;
}
$("#global-search").addEventListener("input", (e) => {
  const q = e.target.value.trim();
  const res = $("#search-results");
  if (q.length < 2) { res.hidden = true; res.innerHTML = ""; searchRuns = []; return; }
  const hits = collectSearchResults(q);
  searchRuns = hits.map((h) => h.run);
  res.innerHTML = hits.map((h, i) =>
    `<button type="button" class="search-hit" data-run="${i}"><span class="search-group">${esc(h.group)}</span><span>${esc(h.label)}</span></button>`).join("")
    || `<p class="search-empty">No matches for "${esc(q)}".</p>`;
  res.hidden = false;
});
$("#search-results").addEventListener("click", (e) => {
  const hit = e.target.closest(".search-hit");
  if (!hit || !searchRuns[+hit.dataset.run]) return;
  closeAppMenu();
  const run = searchRuns[+hit.dataset.run];
  searchRuns = [];
  run();
});
/* ---------- spaced repetition (SM-2 style schedule, localStorage) ---------- */
const SRS_KEY = "etcp-arena-srs-v1";
const DAY = 86400000, MIN = 60000;
let srs = {};
try { srs = JSON.parse(localStorage.getItem(SRS_KEY) || "{}") || {}; } catch { srs = {}; }
function saveSrs() {
  try { localStorage.setItem(SRS_KEY, JSON.stringify(srs)); } catch { /* private mode */ }
}
function srsGet(id) { return srs[id] || null; }
function ensureSrs(card) {
  // Seed a schedule entry: unmarked or "learning" cards are due now; a card whose
  // standard was marked known gets a 7 day head start.
  if (srs[card.id]) return srs[card.id];
  const known = progress[card.standard_id || card.id] === "known";
  srs[card.id] = known
    ? { e: 2.5, ivl: 7, reps: 1, due: Date.now() + 7 * DAY }
    : { e: 2.5, ivl: 0, reps: 0, due: Date.now() };
  saveSrs();
  return srs[card.id];
}
// Rate a card. g: 0 again, 1 hard, 2 good, 3 easy. Returns the new due timestamp.
function srsRate(card, g) {
  const c = ensureSrs(card);
  if (g === 0) {
    c.e = Math.max(1.3, c.e - 0.2);
    c.ivl = 0; c.reps = 0;
    c.due = Date.now() + 10 * MIN;
  } else if (g === 1) {
    c.e = Math.max(1.3, c.e - 0.15);
    c.ivl = c.reps === 0 ? 1 : Math.max(1, Math.round(c.ivl * 1.2));
    c.reps += 1;
    c.due = Date.now() + c.ivl * DAY;
  } else if (g === 2) {
    c.ivl = c.reps === 0 ? 1 : c.reps === 1 ? 6 : Math.round(c.ivl * c.e);
    c.reps += 1;
    c.due = Date.now() + c.ivl * DAY;
  } else {
    c.ivl = c.reps === 0 ? 4 : Math.round(c.ivl * c.e * 1.3);
    c.e = c.e + 0.15;
    c.reps += 1;
    c.due = Date.now() + c.ivl * DAY;
  }
  c.last = Date.now();
  c.r = 1;
  saveSrs();
  return c.due;
}
// Preview a rating without committing (shows "next review" on the buttons).
function srsPreview(card, g) {
  const backup = JSON.stringify(srs[card.id] || null);
  const due = srsRate(card, g);
  if (backup === "null") { delete srs[card.id]; saveSrs(); }
  else { srs[card.id] = JSON.parse(backup); saveSrs(); }
  return due - Date.now();
}
function srsLabel(card) {
  const c = srsGet(card.id);
  if (!c) return "not scheduled";
  if (c.due <= Date.now()) return c.reps === 0 ? "due now" : `due now, last interval ${c.ivl}d`;
  const left = Math.ceil((c.due - Date.now()) / DAY);
  return `scheduled in ${left}d`;
}
function countDue() {
  const dueNow = { total: 0, new_: 0 };
  let changed = false;
  for (const card of allReviewCards()) {
    if (!srs[card.id]) { ensureSrs(card); changed = true; }
    const c = srs[card.id];
    if (c.due <= Date.now()) { dueNow.total++; if (c.reps === 0) dueNow.new_++; }
  }
  if (changed) saveSrs();
  return dueNow;
}
function renderDueStrip() {
  const el = $("#srs-due");
  if (!el) return;
  const d = countDue();
  let text = d.total === 0
    ? "Nothing due. You are caught up."
    : `${d.total} card${d.total === 1 ? "" : "s"} due now (${d.new_} new`;
  if (d.total !== 0) {
    const missDue = mistakeCards().length;
    text += missDue ? `, includes quiz misses` : "";
    text += ")";
  }
  el.textContent = text;
  $("#srs-start").disabled = d.total === 0;
}

/* ---------- missed-question cards and quiz history (localStorage) ---------- */
const MISTAKES_KEY = "etcp-arena-mistakes-v1";
const HISTORY_KEY = "etcp-arena-history-v1";
let mistakes = {};
try { mistakes = JSON.parse(localStorage.getItem(MISTAKES_KEY) || "{}") || {}; } catch { mistakes = {}; }
let quizHistory = [];
try { quizHistory = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]") || []; } catch { quizHistory = []; }
function saveMistakes() { try { localStorage.setItem(MISTAKES_KEY, JSON.stringify(mistakes)); } catch { /* private mode */ } }
function saveQuizHistory() { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(quizHistory)); } catch { /* private mode */ } }
// Misses on questions that have since been removed no longer come up in review.
function mistakeCards() { return Object.values(mistakes).filter((m) => data.mcq.some((q) => q.id === m.mcqId)).map((m) => m.card); }
function allReviewCards() { return data.flashcards.concat(mistakeCards()); }
// Wrong on an MCQ (drill or quiz) upserts a review card seeded as due now. A repeat
// miss drags the ease down and re-due's immediately so the question comes back soon.
function captureMistake(mcq) {
  if (!mcq) return;
  const id = "mistake-" + mcq.id;
  const known = mistakes[id];
  const wrongCount = (known ? known.wrongCount : 0) + 1;
  const letter = String.fromCharCode(65 + mcq.answerIndex);
  const card = {
    id,
    mistake: true,
    wrongCount,
    designation: "Quiz miss: " + mcq.domain + ", " + mcq.topic,
    front: mcq.question + (mcq.figure ? (mcq.figure.startsWith("knot|") ? "\n(See the drawings in the Knots section of the Rigging Attachments lesson.)" : "\n(Uses the practice plot in the Drawing and Schedules lesson.)") : ""),
    back: "**Correct answer: " + letter + ". " + mcq.options[mcq.answerIndex] + "**\n"
      + "**Explanation:** " + mcq.explanation + "\n"
      + "Missed " + wrongCount + (wrongCount === 1 ? " time." : " times.")
      + (known ? " Scheduled reset; it returns in review." : " Added to review sessions."),
    tags: ["quiz-miss", mcq.domain],
  };
  mistakes[id] = { mcqId: mcq.id, wrongCount, card, addedAt: known ? known.addedAt : Date.now() };
  const prevEase = srs[id] ? srs[id].e : 2.5;
  srs[id] = { e: Math.max(1.3, prevEase - 0.1), ivl: 0, reps: 0, due: Date.now(), last: Date.now() };
  saveSrs();
  saveMistakes();
}

/* ---------- view switching ---------- */
const VIEW_GROUPS = {
  lessons: "learn", study: "learn",
  flashcards: "drill", mcq: "drill",
  quiz: "test", analytics: "test",
  library: "reference", formulas: "reference", conflicts: "reference", icoper: "reference",
  signoff: "reference",
};
const GROUP_CHILDREN = {
  learn: ["lessons", "strack", "assignments", "study"],
  drill: ["flashcards", "mcq"],
  test: ["quiz", "analytics"],
  reference: ["library", "formulas", "charts", "conflicts", "icoper", "syllabus", "signoff", "about"],
};
const GROUP_LABELS = { study: "Modules", lessons: "Lessons", strack: "Standards", assignments: "Assignments", flashcards: "Flashcards", mcq: "Multiple Choice", quiz: "Exam and practice", analytics: "Item analytics", library: "Library", formulas: "Formulas", charts: "Charts", conflicts: "Conflicts", icoper: "ICOPER", syllabus: "Syllabus", signoff: "Rigger sign-off", about: "About" };
/* group tabs open a small dropdown of their sections; the header never reflows */
function closeGroupMenu() {
  const gm = $("#group-menu");
  if (!gm || gm.hidden) return;
  gm.hidden = true;
  $$("nav [data-group]").forEach((b) => b.setAttribute("aria-expanded", "false"));
}
function openGroupMenu(tab) {
  const gm = $("#group-menu");
  if (!gm) return;
  // file menu (from the icon) may be open; close it first
  const fileMenu = $("#app-menu");
  if (fileMenu && !fileMenu.hidden) {
    fileMenu.hidden = true;
    $("#app-menu-btn").setAttribute("aria-expanded", "false");
  }
  const group = tab.dataset.group;
  gm.innerHTML = GROUP_CHILDREN[group].map((v) =>
    `<button type="button" data-view="${v}">${esc(GROUP_LABELS[v])}</button>`).join("");
  gm.dataset.group = group;
  gm.style.left = tab.offsetLeft + "px";
  gm.hidden = false;
  tab.setAttribute("aria-expanded", "true");
}
$("#group-menu").addEventListener("click", (e) => {
  const item = e.target.closest("button[data-view]");
  if (!item) return;
  showView(item.dataset.view);
});
function setHeroVisible(show) {
  const hero = $(".hero");
  if (hero) hero.hidden = !show;
}
function showView(name) {
  $$("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== name; });
  // The welcome banner belongs to the home (lessons list) only; elsewhere it pushes
  // the content you came for below the fold on a phone.
  setHeroVisible(name === "lessons" && !openLessonId);
  closeGroupMenu();
  if (location.hash !== `#${name}`) history.pushState(null, "", `#${name}`);
  window.scrollTo({ top: 0 });
  // Coming back to the drill (Back button, menu) keeps your place; it is only built fresh the first time.
  if (name === "mcq" && !mcqQueue.length) buildMCQQueue();
  if (name === "flashcards") renderDueStrip();
  if (name === "quiz") renderQuizHistory();
  if (name === "about") renderAbout();
  if (name === "signoff") renderSignoff();
  if (name === "strack") renderStandardsTrack();
  if (name === "syllabus") renderSyllabus();
  if (name === "assignments") renderAssignments();
  if (name === "analytics") renderAnalytics();
  if (name === "lessons") { if (openLessonId) openLesson(openLessonId); else { $("#lesson-reader").hidden = true; $("#lessons-head").hidden = false; $("#lessons-list").hidden = false; renderLessons(); } }
}
function renderSignoff() {
  const el = $("#signoff-body");
  if (!el) return;
  const so = window.SIGNOFF || {};
  const reviewed = !!(so.reviewer_name && so.date);
  const row = (label, value, id) => `<div class="signoff-row"><dt>${esc(label)}</dt><dd data-testid="${id}">${esc(value || "—")}</dd></div>`;
  el.innerHTML = `
    <p class="signoff-status ${reviewed ? "is-reviewed" : "is-pending"}" data-testid="signoff-status">${reviewed
      ? `Reviewed by an ETCP Certified Rigger on ${esc(so.date)}`
      : "Not yet reviewed by an independent certified rigger"}</p>
    ${reviewed ? `<dl class="signoff-details">
      ${row("Reviewer", so.reviewer_name, "signoff-reviewer")}
      ${row("Certification", so.certification, "signoff-certification")}
      ${row("Certificate number", so.certificate_number, "signoff-certificate-number")}
      ${row("Date signed", so.date, "signoff-date")}
      ${row("App version reviewed", so.version_reviewed, "signoff-version")}
      ${row("Scope of review", so.scope, "signoff-scope")}
    </dl>
    ${so.notes ? `<div class="signoff-notes" data-testid="signoff-notes"><h3>Reviewer notes</h3>${readableList(so.notes)}</div>` : ""}`
      : `<p data-testid="signoff-pending-note">Content has been checked against published sources and the ETCP Candidate Handbook by the course author. An independent review by an ETCP Certified Rigger (Arena) has not been recorded yet. Until then, treat this app as a study aid, not as an authority.</p>`}`;
}
function renderAbout() {
  const el = $("#about-body");
  if (!el || !data.metadata) return;
  const lc = data.metadata.library_check || {};
  if (data.metadata.handbook_verification && !$("#about-body .about-handbook")) {
    el.insertAdjacentHTML("afterbegin", `<p class="about-handbook"><strong>Verified against the ETCP Candidate Handbook:</strong> the Arena outline weights (P 50 / I 60 / M&E 40 = 150 scored), the 165/150+15 pretest structure, and the Angoff pass-point method match this app's exam simulation; deep-dive lessons carry the outline items they serve. Verified December 2026.</p>`);
  }
  const counts = {
    standards: data.standards.length,
    flashcards: data.flashcards.length,
    mcq: data.mcq.length,
    lessons: data.lessons ? data.lessons.lessons.length : 0,
  };
  $("#about-counts").innerHTML = [
    ["Standards", counts.standards],
    ["Flashcards", counts.flashcards],
    ["Multiple choice questions", counts.mcq],
    ["Lessons", counts.lessons],
  ].map(([label, n]) => `<div class="about-count"><span>${esc(label)}</span><strong>${n}</strong></div>`).join("");
  $("#about-stamp").textContent = "Standards checked: " + (lc.checked || "in data")
    + " · next review: " + (lc.next_review || "tracked");
}
$$("nav [data-group]").forEach((b) => b.addEventListener("click", () => {
  const gm = $("#group-menu");
  const wasThisGroupOpen = gm && !gm.hidden && gm.dataset.group === b.dataset.group;
  if (wasThisGroupOpen) { closeGroupMenu(); return; }
  openGroupMenu(b);
}));
$$("[data-go]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.go)));
$("[data-start-session]").addEventListener("click", () => {
  showView("lessons");
});

/* ---------- modules ---------- */
const moduleById = new Map(data.modules.map((m) => [m.id, m]));
function renderModules() {
  $("#module-grid").innerHTML = data.modules.map((m) => `
    <article class="module-card">
      <h3>${esc(m.title)}</h3>
      <p class="module-meta">${esc(m.exam_weight)} · ${m.standard_count} standards</p>
      <p class="deck-type">${esc(m.deck_type)}</p>
      <button type="button" class="button-primary" data-study="${esc(m.id)}">Study this module</button>
    </article>`).join("");
  $$("[data-study]").forEach((b) => b.addEventListener("click", () => {
    setSessionModule(b.dataset.study);
    showView("flashcards");
  }));
}

/* ---------- flashcard session ---------- */
let queue = [];
let index = 0;
let flipped = false;
let reviewMode = false;
let reviewStats = { rated: 0, again: 0, started: null };

function buildQueue() {
  const moduleId = $("#session-module").value;
  const hideUnverified = $("#session-hide-unverified").checked;
  const learningOnly = $("#session-learning-only").checked;
  const deckStd = $("#deck-std") ? $("#deck-std").value : "all";
  queue = (reviewMode ? allReviewCards() : data.flashcards).filter((c) => {
    if (reviewMode && c.mistake) return true; // miscued questions review regardless of module filter
    if (deckStd !== "all" && c.standard_id !== deckStd) return false;
    if (moduleId !== "all") {
      // Use card's own module_ids if available (detailed cards), else fall back to standard's
      const cardModules = c.module_ids || [];
      const std = data.standards.find((s) => s.id === c.standard_id);
      const stdModules = std ? std.module_ids : [];
      const applicableModules = cardModules.length > 0 ? cardModules : stdModules;
      if (!applicableModules.includes(moduleId)) return false;
    }
    if (hideUnverified && c.needs_reverification) return false;
    if (learningOnly && progress[c.standard_id || c.id] !== "learning") return false;
    if (reviewMode && (!srs[c.id] || srs[c.id].due > Date.now())) return false;
    return true;
  });
  if (reviewMode) queue.sort((a, b) => srs[a.id].due - srs[b.id].due);
  index = 0;
  flipped = false;
  renderCard();
}

function renderCard() {
  const card = queue[index];
  const back = $("#card-back");
  if (!card) {
    $("#card-tags").textContent = "";
    $("#card-front").textContent = reviewMode
      ? (reviewStats.rated > 0
        ? `Review complete. ${reviewStats.rated} graded (${reviewStats.again} to see again${reviewStats.retired ? ", " + reviewStats.retired + " mastered and retired" : ""}).`
        : "Nothing is due right now. Come back later.")
      : "No cards match these filters.";
    back.hidden = true;
    $("#card-flag").hidden = true;
    $("#card-source").textContent = reviewMode ? "Use Exit review to browse all cards." : "Change the module or clear a filter above.";
    $("#session-progress-text").textContent = reviewMode && reviewStats.rated > 0
      ? "All caught up."
      : "0 cards";
    $("#card-flip").textContent = "Show answer";
    $("#card-flip").disabled = true;
    $("#progress-fill").style.transform = "scaleX(1)";
    $("#srs-rating-row").hidden = true;
    updateKnownStat();
    renderDueStrip();
    return;
  }
  $("#card-flip").disabled = false;
  $("#card-tags").textContent = card.tags.join(", ");
  $("#card-front").textContent = flipped ? card.designation : card.front;
  back.innerHTML = (card.back || "").split(/\n+/).map((line) => readableList(line)).join("");
  back.hidden = !flipped;
  $("#card-flag").hidden = !card.needs_reverification;
  $("#card-source").innerHTML = card.source_url
    ? `Source: <a href="${esc(card.source_url)}" target="_blank" rel="noreferrer">${esc(card.source_url)}</a>`
    : "";
  $("#card-flip").textContent = flipped ? "Back to question" : "Show answer";
  $("#session-progress-text").textContent = reviewMode
    ? `${queue.length} card${queue.length === 1 ? "" : "s"} left, ${reviewStats.rated} graded this session, ${progressLabel(card)}`
    : `Card ${index + 1} of ${queue.length} — ${progressLabel(card)}`;
  $("#progress-fill").style.transform = reviewMode
    ? `scaleX(${queue.length ? reviewStats.rated / (reviewStats.rated + queue.length) : 1})`
    : `scaleX(${(index + 1) / queue.length})`;
  $("#card-prev").hidden = reviewMode;
  $("#card-next").hidden = reviewMode;
  $("#browse-mark-row").hidden = reviewMode;
  $("#srs-rating-row").hidden = !reviewMode || !flipped;
  if (reviewMode && flipped) renderRatingPreviews(card);
  $("#card-prev").disabled = index === 0;
  $("#card-next").disabled = index >= queue.length - 1;
}
function progressLabel(card) {
  if (card.mistake) {
    return "quiz miss (missed " + card.wrongCount + (card.wrongCount === 1 ? " time" : " times") + "), " + srsLabel(card);
  }
  const v = progress[card.standard_id || card.id];
  const legacy = v === "known" ? "marked known" : v === "learning" ? "still learning" : "not marked yet";
  return `${legacy}, ${srsLabel(card)}`;
}
function renderRatingPreviews(card) {
  const names = ["again", "hard", "good", "easy"];
  names.forEach((name, g) => {
    const el = $(`#srs-when-${name}`);
    if (!el) return;
    el.textContent = fmtIn(srsPreview(card, g));
  });
}
function fmtIn(ms) {
  if (ms < 3600000) return "10m";
  if (ms < DAY) return `${Math.max(1, Math.round(ms / 3600000))}h`;
  return `${Math.round(ms / DAY)}d`;
}
function flip() { if (queue[index]) { flipped = !flipped; renderCard(); } }
function move(delta) {
  const next = Math.min(queue.length - 1, Math.max(0, index + delta));
  if (next !== index) { index = next; flipped = false; renderCard(); }
}
function mark(state) {
  const card = queue[index];
  if (!card) return;
  progress[card.standard_id || card.id] = state;
  saveProgress();
  // Seed or reset the schedule alongside the binary mark so both views agree.
  srs[card.id] = state === "known"
    ? { e: 2.5, ivl: 7, reps: 1, due: Date.now() + 7 * DAY, last: Date.now() }
    : { e: 2.5, ivl: 0, reps: 0, due: Date.now(), last: Date.now() };
  saveSrs();
  if ($("#session-learning-only").checked) buildQueue(); else renderCard();
}
function gradeCard(g) {
  const card = queue[index];
  if (!card || !reviewMode || !flipped) return;
  srsRate(card, g);
  markStudyDay();
  const c = srs[card.id];
  reviewStats.rated += 1;
  if (g === 0) reviewStats.again += 1;
  // Missed-question cards retire once a Good/Easy grade stretches the interval to a
  // week or more. Miss the same question again later and the drill re-captures it.
  if (card.mistake && g >= 2 && c.ivl >= 7) {
    delete mistakes[card.id];
    delete srs[card.id];
    saveMistakes();
    saveSrs();
    reviewStats.retired = (reviewStats.retired || 0) + 1;
  }
  buildQueue();
  renderDueStrip();
}
function startReview() {
  reviewMode = true;
  reviewStats = { rated: 0, again: 0, started: Date.now() };
  $("#srs-start").hidden = true;
  $("#srs-exit").hidden = false;
  buildQueue();
}
function exitReview() {
  reviewMode = false;
  $("#srs-start").hidden = false;
  $("#srs-exit").hidden = true;
  buildQueue();
  renderDueStrip();
}
function setSessionModule(id) {
  $("#session-module").value = id;
  buildQueue();
  const m = moduleById.get(id);
  if (m) $("#session-module").selectedIndex = [...$("#session-module").options]
    .findIndex((o) => o.value === id);
}
function fillModuleSelect(el, { includeAll = false } = {}) {
  el.innerHTML =
    (includeAll ? `<option value="all">All modules</option>` : "") +
    data.modules.map((m) => `<option value="${esc(m.id)}">${esc(m.title)}</option>`).join("");
}
$("#card-flip").addEventListener("click", flip);
$("#card-next").addEventListener("click", () => move(1));
$("#card-prev").addEventListener("click", () => move(-1));
$("#card-known").addEventListener("click", () => mark("known"));
$("#card-learning").addEventListener("click", () => mark("learning"));
$("#srs-start").addEventListener("click", startReview);
$("#srs-exit").addEventListener("click", exitReview);
$("#srs-rate-again").addEventListener("click", () => gradeCard(0));
$("#srs-rate-hard").addEventListener("click", () => gradeCard(1));
$("#srs-rate-good").addEventListener("click", () => gradeCard(2));
$("#srs-rate-easy").addEventListener("click", () => gradeCard(3));
$("#session-shuffle").addEventListener("click", () => {
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  index = 0; flipped = false; renderCard();
});
["session-module", "session-hide-unverified", "session-learning-only"].forEach((id) =>
  document.getElementById(id).addEventListener("change", buildQueue));
document.addEventListener("keydown", (e) => {
  if ($("#flashcards")?.hidden) return;
  const panel = $("[data-panel='flashcards']");
  if (!panel || panel.hidden) return;
  if (e.target?.matches?.("input, select, textarea")) return;
  if (e.key === "Escape" && reviewMode) { e.preventDefault(); exitReview(); return; }
  const grades = { "1": 0, "2": 1, "3": 2, "4": 3 };
  if (grades[e.key] !== undefined && reviewMode && flipped) { e.preventDefault(); gradeCard(grades[e.key]); return; }
  if (e.code === "Space") { e.preventDefault(); flip(); }
  if (e.key === "ArrowRight" && !reviewMode) move(1);
  if (e.key === "ArrowLeft" && !reviewMode) move(-1);
});


/* ---------- report a question (opens a pre-filled GitHub issue) ---------- */
const REPORT_REPO = "https://github.com/pbcardosi/arena-rigging-study";
function questionReportUrl(q) {
  if (!q) return REPORT_REPO + "/issues";
  const letters = "ABCD";
  const body = [
    "**What seems wrong?**",
    "(Describe the problem: wrong answer, unclear wording, outdated number, typo... and your source if you have one.)",
    "",
    "",
    "---",
    "Question ID: `" + q.id + "`" + (q.domain ? " · Sub-domain: " + q.domain : ""),
    "",
    "> " + q.question,
    "",
    ...q.options.map((o, i) => "- " + letters[i] + ". " + o + (i === q.answerIndex ? "  **(app's answer)**" : "")),
    "",
    "Reported from the app on " + new Date().toISOString().slice(0, 10) + ".",
  ].join("\n");
  const title = "Question report: " + q.id + " - " + q.question.slice(0, 60) + (q.question.length > 60 ? "..." : "");
  return REPORT_REPO + "/issues/new?labels=question-report&title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
}
/* Multiple choice controls */
$("#mcq-check").addEventListener("click", checkMCQAnswer);
$("#mcq-prev").addEventListener("click", () => moveMCQ(-1));
$("#mcq-next").addEventListener("click", () => moveMCQ(1));
$("#mcq-domain").addEventListener("change", () => { trackMcqCode = null; buildMCQQueue(); });
$("#mcq-flag").addEventListener("click", () => {
  const card = mcqQueue[mcqIndex];
  if (!card) return;
  if (flagged[card.id]) delete flagged[card.id]; else flagged[card.id] = { flaggedAt: new Date().toISOString() };
  saveFlagged();
  renderMCQ();
});
function renderAnalytics() {
  const el = $("#analytics-body");
  if (!el) return;
  const answered = data.mcq.filter((q) => itemStats[q.id]);
  const totalAttempts = answered.reduce((n, q) => n + (itemStats[q.id].a || 0), 0);
  const totalCorrect = answered.reduce((n, q) => n + (itemStats[q.id].c || 0), 0);
  const acc = totalAttempts ? Math.round((totalCorrect / totalAttempts) * 100) : null;

  const domains = {};
  const byIdx = new Map(data.mcq.map((q) => [q.id, q]));
  for (const q of answered) {
    const dom = byIdx.get(q.id).domain;
    const st = itemStats[q.id];
    const d = (domains[dom] = domains[dom] || { a: 0, c: 0 });
    d.a += st.a || 0; d.c += st.c || 0;
  }
  const weaknessFirst = () => {
    const ranked = Object.keys(domains)
      .filter((k) => domains[k].a >= 5)
      .sort((a, b) => (domains[a].c / domains[a].a) - (domains[b].c / domains[b].a));
    return ranked[0] || null;
  };

  const flaggedIds = Object.keys(flagged).sort();
  const byId = new Map(data.mcq.map((q) => [q.id, q]));
  const rows = answered
    .map((q) => ({ q, st: itemStats[q.id], flagged: !!flagged[q.id] }))
    .map((r) => ({ ...r, rate: r.st.a ? Math.round((r.st.c / r.st.a) * 100) : 0 }))
    .sort((a, b) => (b.flagged - a.flagged) || (a.rate - b.rate) || (b.st.a - a.st.a));

  const weakDom = weaknessFirst();
  el.innerHTML = `
    <div class="streak-card" data-streak data-testid="analytics-streak">${streakHtml()}</div>
    <p class="analytics-summary"><strong>${answered.length}</strong> questions attempted of ${data.mcq.length} ·
      <strong>${totalAttempts}</strong> total answers ·
      accuracy <strong>${acc === null ? "—" : acc + "%"}</strong>.</p>
    <div class="anx-domains">${Object.keys(domains).map((k) => {
      const d = domains[k];
      const pct = d.a ? Math.round((d.c / d.a) * 100) : 0;
      return `<div class="anx-domain-row"><span class="anx-dom">${esc(domainLabel(k))}</span>
        <span class="anx-bar"><span class="anx-fill${pct < 70 ? " weak" : ""}" style="width:${pct}%"></span></span>
        <span class="anx-pct">${pct}% (${d.c}/${d.a})</span></div>`;
    }).join("")}</div>
    ${weakDom ? `<button type="button" class="button-primary" id="anx-weak">Start weakness-first drill: ${esc(domainLabel(weakDom))}</button>` :
      `<p class="meta-line">Answer at least 5 questions in a domain to unlock the weakness-first drill.</p>`}
    <h3>Flagged for review (${flaggedIds.length})</h3>
    ${flaggedIds.length ? `<ul class="anx-flagged">${flaggedIds.map((id) => {
      const q = byId.get(id);
      return `<li><strong>${esc(q ? q.topic : id)}</strong> — ${esc(q ? q.question.slice(0, 110) : id)}${q ? ` <em>(flagged ${esc((flagged[id].flaggedAt || "").slice(0, 10))})</em>` : ""}</li>`;
    }).join("")}</ul>` : "<p class=\"meta-line\">No questions flagged. Use <em>Flag for review</em> during drills to build the reviewer's list.</p>"}
    <h3>Hardest questions first (${rows.length} attempted)</h3>
    ${rows.length ? `<div class="anx-scroll"><table class="anx-table"><thead><tr>
      <th>Question</th><th>Domain</th><th>Attempts</th><th>Correct</th><th>Rate</th><th>Flagged</th></tr></thead>
      <tbody>${rows.map((r) => `<tr${r.rate < 50 ? ' class="anx-weakrow"' : ""}>
        <td>${esc(r.q.topic)} — ${esc(r.q.question.slice(0, 90))}…</td>
        <td>${esc(r.q.domain)}</td><td>${r.st.a}</td><td>${r.st.c}</td>
        <td>${r.rate}%</td><td>${r.flagged ? "⚑" : ""}</td></tr>`).join("")}</tbody></table></div>` :
      "<p class=\"meta-line\">No question analytics yet — answer questions in the Multiple Choice drill and this table builds itself.</p>"}`;

  const weakBtn = $("#anx-weak");
  if (weakBtn) weakBtn.addEventListener("click", () => {
    $("#mcq-domain").value = weakDom;
    trackMcqCode = null;
    showView("mcq");
    buildMCQQueue();
  });
  const exBtn = $("#anx-export");
  if (exBtn) exBtn.removeEventListener("click", exportReviewerReport);
  if (exBtn) exBtn.addEventListener("click", exportReviewerReport);
  const stBtn = $("#anx-status");
  if (stBtn) stBtn.removeEventListener("click", exportStudentStatus);
  if (stBtn) stBtn.addEventListener("click", exportStudentStatus);
}
function renderSyllabus() {
  // Lesson lists come from the data, so the syllabus always matches the Lessons view.
  const lessonsEl = $("#syllabus-lessons");
  if (lessonsEl) {
    const all = data.lessons.lessons;
    const isDive = (l) => /^lesson-e\d/.test(l.id);
    const groups = [
      ["Core curriculum", all.filter((l) => !isDive(l))],
      ["Standard deep-dives", all.filter(isDive)],
    ];
    lessonsEl.innerHTML = groups.filter(([, ls]) => ls.length).map(([name, ls]) =>
      `<h4>${name} (${ls.length})</h4><ul>${ls.map((l) => `<li>${esc(l.title)} (${esc(l.domain)})</li>`).join("")}</ul>`).join("");
  }
  const counts = $("#syllabus-counts");
  if (counts) counts.textContent = `Current materials: ${data.standards.length} reference standards · ${data.lessons.lessons.length} lessons · ${data.flashcards.length} flashcards · ${data.mcq.length} practice questions. Content verified December 2026.`;
  const nameInput = $("#student-name");
  if (nameInput) {
    nameInput.value = studentName();
    if (!nameInput.dataset.wired) {
      nameInput.addEventListener("change", () => {
        try { localStorage.setItem(STUDENT_KEY, JSON.stringify({ name: nameInput.value.trim(), setAt: new Date().toISOString() })); } catch { /* private mode */ }
      });
      nameInput.dataset.wired = "1";
    }
  }
}
function studentName() {
  try { const s = JSON.parse(localStorage.getItem(STUDENT_KEY) || "null"); return (s && s.name) || ""; } catch { return ""; }
}
function domainLabel(code) {
  const map = {
    "P-A": "Formulas & Forces", "P-B": "General Principles", "P-C": "Drawing & Schedules",
    "I-A": "Layout & Electrical", "I-B": "Rigging Attachments", "I-C": "Operations",
    "M-A": "Personnel Access", "M-B": "Rigging Materials", "A-A": "Arena-specific",
  };
  return map[code] || code;
}
function exportReviewerReport() {
  const stamp = new Date().toISOString().slice(0, 10);
  const name = studentName();
  const lines = ["ETCP Arena Study — item review report" + (name ? " — " + name : ""), "Date: " + stamp, ""];
  const byId = new Map(data.mcq.map((q) => [q.id, q]));
  const flaggedIds = Object.keys(flagged).sort();
  lines.push("FLAGS (" + flaggedIds.length + "):");
  flaggedIds.forEach((id) => {
    const q = byId.get(id);
    lines.push("- [" + (q ? q.id : id) + "] " + (q ? q.topic + ": " + q.question : id) + (flagged[id] && flagged[id].flaggedAt ? " (flagged " + flagged[id].flaggedAt.slice(0, 10) + ")" : ""));
  });
  lines.push("", "ITEM STATS (attempted, hardest first):");
  const rows = data.mcq.filter((q) => itemStats[q.id])
    .map((q) => ({ q, st: itemStats[q.id], rate: itemStats[q.id].a ? Math.round((itemStats[q.id].c / itemStats[q.id].a) * 100) : 0 }))
    .sort((a, b) => a.rate - b.rate || b.st.a - a.st.a);
  rows.forEach((r) => lines.push("- " + r.rate + "% (" + r.st.c + "/" + r.st.a + ") [" + r.q.domain + "] " + r.q.id + ": " + r.q.question.slice(0, 110)));
  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "etcp-item-review-report-" + (name ? name.replace(/\s+/g, "-").toLowerCase() + "-" : "") + stamp + ".txt";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function exportStudentStatus() {
  const stamp = new Date().toISOString().slice(0, 10);
  const name = studentName();
  const readLessons = (data.lessons.lessons || []).filter((l) => lessonProgress[l.id]);
  const known = Object.keys(progress).filter((k) => progress[k] === "known").length;
  const done = Object.keys(assignDone).filter((k) => assignDone[k]);
  const hist = quizHistory.slice(-10);
  const lines = ["ETCP Arena Study — student status report", "Student: " + (name || "(name not set — set it on the Syllabus page)"), "Date: " + stamp, ""];
  lines.push("MODULES READ (" + readLessons.length + " of " + (data.lessons.lessons.length) + "):");
  readLessons.forEach((l) => lines.push("- " + l.title));
  lines.push("", "CARDS KNOWN: " + known, "", "QUIZ ATTEMPTS (last 10):");
  hist.forEach((h) => lines.push("- " + JSON.stringify(h)));
  lines.push("", "ASSIGNMENTS DONE (" + done.length + "):");
  done.forEach((w) => lines.push("- " + w));
  const flagIds = Object.keys(flagged).sort();
  lines.push("", "FLAGS (" + flagIds.length + "):");
  flagIds.forEach((id) => {
    const q = (typeof data !== "undefined" && data.mcq.find((x) => x.id === id)) || null;
    const label = "- [" + id + "] " + (q ? q.topic + ": " + q.question.slice(0, 100) : id) + (flagged[id] && flagged[id].flaggedAt ? " (flagged " + flagged[id].flaggedAt.slice(0, 10) + ")" : "");
    lines.push(label);
  });
  const st = data.mcq.filter((q) => itemStats[q.id]);
  const attempts = st.reduce((n, q) => n + (itemStats[q.id].a || 0), 0);
  const correct = st.reduce((n, q) => n + (itemStats[q.id].c || 0), 0);
  lines.push("", "QUESTION PRACTICE: " + attempts + " attempts, " + correct + " correct (" + (attempts ? Math.round((correct / attempts) * 100) : 0) + "%)", "");
  lines.push("ITEM STATS (hardest first):");
  st.map((q) => ({ q, s: itemStats[q.id], rate: itemStats[q.id].a ? Math.round((itemStats[q.id].c / itemStats[q.id].a) * 100) : 0 }))
    .sort((a, b) => a.rate - b.rate).slice(0, 30)
    .forEach((r) => lines.push("- " + r.rate + "% (" + r.s.c + "/" + r.s.a + ") " + r.q.id));
  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "etcp-student-status-" + (name ? name.replace(/\s+/g, "-").toLowerCase() + "-" : "") + stamp + ".txt";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* ---------- assignments ---------- */
let assignDone = {};
try { assignDone = JSON.parse(localStorage.getItem(ASTASK_KEY) || "{}") || {}; } catch { /* private mode */ }
function saveAssignDone() { try { localStorage.setItem(ASTASK_KEY, JSON.stringify(assignDone)); } catch { /* private mode */ } }
const ASSIGNMENTS = [
  { id: "w1", week: "Week 1", focus: "Core — Formulas and Forces", tasks: [
    { t: "lesson", id: "lesson-pa", label: "Formulas and Forces 1: The basics" },
    { t: "lesson", id: "lesson-pa2", label: "Formulas and Forces 2: Bridles" },
    { t: "lesson", id: "lesson-pa3", label: "Formulas and Forces 3: Loads and balance" },
    { t: "cards", mid: "module-1-formulas-and-forces", label: "Module flashcards" },
    { t: "mcq", dom: "P-A", label: "P-A questions" }] },
  { id: "w2", week: "Week 2", focus: "Core — General Principles of Rigging", tasks: [
    { t: "lesson", id: "lesson-pb", label: "General Principles lesson" },
    { t: "cards", mid: "module-2-principles-and-ratings", label: "Module flashcards" },
    { t: "mcq", dom: "P-B", label: "P-B questions" }] },
  { id: "w3", week: "Week 3", focus: "Core — Drawing, Schedules, and Controls", tasks: [
    { t: "lesson", id: "lesson-pc", label: "Drawing and Schedules lesson" },
    { t: "chart", label: "Study the WLL charts" },
    { t: "mcq", dom: "P-C", label: "P-C questions" }] },
  { id: "w4", week: "Week 4", focus: "Installation — Layout, Electrical, and Powered Hoists", tasks: [
    { t: "lesson", id: "lesson-ia", label: "Layout and Electrical lesson" },
    { t: "lesson", id: "lesson-e61", label: "Powered hoist systems (E1.6-1)" },
    { t: "lesson", id: "lesson-e64", label: "Hoist controls (E1.6-4)" },
    { t: "lesson", id: "lesson-e65", label: "Selecting and using controls (E1.6-5)" },
    { t: "mcq", dom: "I-A", label: "I-A questions" }] },
  { id: "w5", week: "Week 5", focus: "Rigging Attachments and Static Suspension", tasks: [
    { t: "lesson", id: "lesson-ib", label: "Rigging Attachments lesson" },
    { t: "lesson", id: "lesson-e42", label: "Static suspension (E1.4-2)" },
    { t: "lesson", id: "lesson-e56", label: "Rigging support points (E1.56)" },
    { t: "lesson", id: "lesson-e8", label: "Loudspeaker enclosures (E1.8)" },
    { t: "mcq", dom: "I-B", label: "I-B questions" }] },
  { id: "w6", week: "Week 6", focus: "Operations, Inspections, and Benchmark", tasks: [
    { t: "lesson", id: "lesson-ic", label: "Installation and Operations lesson" },
    { t: "lesson", id: "lesson-e47", label: "Rigging inspections (E1.47)" },
    { t: "mcq", dom: "I-C", label: "I-C questions" },
    { t: "quiz", mode: "practice1", label: "Benchmark: Practice Form 1" }] },
  { id: "w7", week: "Week 7", focus: "Personnel Access and PFAS", tasks: [
    { t: "lesson", id: "lesson-ma", label: "Access, PPE, and Fall Protection lesson" },
    { t: "lesson", id: "lesson-e39", label: "PFAS on portable structures (E1.39)" },
    { t: "lesson", id: "lesson-e11", label: "Wire rope ladders (E1.1)" },
    { t: "mcq", dom: "M-A", label: "M-A questions" }] },
  { id: "w8", week: "Week 8", focus: "Rigging Materials, Hoists, and Final Benchmark", tasks: [
    { t: "lesson", id: "lesson-mb", label: "Rigging Materials and Hoists lesson" },
    { t: "lesson", id: "lesson-e62", label: "Chain hoist design and maintenance (E1.6-2)" },
    { t: "lesson", id: "lesson-e67", label: "Hand and lever hoists (E1.67)" },
    { t: "mcq", dom: "M-B", label: "M-B questions" },
    { t: "quiz", mode: "practice2", label: "Benchmark: Practice Form 2" },
    { t: "quiz", mode: "exam", label: "Final: timed exam" }] },
];
function renderAssignments() {
  const el = $("#assignments-list");
  if (!el) return;
  el.innerHTML = ASSIGNMENTS.map((a) => {
    const done = !!assignDone[a.id];
    const tasks = a.tasks.map((t, idx) => {
      let btn = "";
      if (t.t === "lesson") btn = `<button type="button" class="button-link" data-al="${esc(t.id)}">${esc(t.label)}</button>`;
      else if (t.t === "cards") btn = `<button type="button" class="button-ghost" data-am="${esc(t.mid)}">${esc(t.label)}</button>`;
      else if (t.t === "mcq") btn = `<button type="button" class="button-ghost" data-ad="${esc(t.dom)}">${esc(t.label)}</button>`;
      else if (t.t === "chart") btn = `<button type="button" class="button-ghost" data-achart="1">${esc(t.label)}</button>`;
      else if (t.t === "quiz") btn = `<button type="button" class="button-ghost" data-aq="${esc(t.mode)}">${esc(t.label)}</button>`;
      return `<li>${btn}</li>`;
    }).join("<li>·</li>");
    return `
      <article class="assign-row${done ? " done" : ""}">
        <div class="assign-head">
          <h3>${esc(a.week)} — ${esc(a.focus)}</h3>
          <label class="check-label"><input type="checkbox" data-adone="${esc(a.id)}"${done ? " checked" : ""}> Done</label>
        </div>
        <ul class="assign-tasks">${tasks}</ul>
      </article>`;
  }).join("");
  el.querySelectorAll("[data-al]").forEach((b) => b.addEventListener("click", () => { showView("lessons"); openLesson(b.dataset.al); }));
  el.querySelectorAll("[data-am]").forEach((b) => b.addEventListener("click", () => {
    const sel = $("#session-module");
    if ([...sel.options].some((o) => o.value === b.dataset.am)) sel.value = b.dataset.am;
    showView("flashcards");
    buildQueue();
  }));
  el.querySelectorAll("[data-ad]").forEach((b) => b.addEventListener("click", () => {
    $("#mcq-domain").value = b.dataset.ad;
    showView("mcq");
    buildMCQQueue();
  }));
  el.querySelectorAll("[data-achart]").forEach((b) => b.addEventListener("click", () => showView("charts")));
  el.querySelectorAll("[data-aq]").forEach((b) => b.addEventListener("click", () => {
    if (loadQuizProgress() && !window.confirm("You have a test in progress. Starting a new one discards it. Continue?")) return;
    clearQuizProgress();
    showView("quiz");
    startQuiz(b.dataset.aq);
  }));
  el.querySelectorAll("[data-adone]").forEach((chk) => chk.addEventListener("change", () => {
    assignDone[chk.dataset.adone] = chk.checked ? new Date().toISOString() : undefined;
    if (!chk.checked) delete assignDone[chk.dataset.adone];
    saveAssignDone();
    renderAssignments();
  }));
}
$("#anx-export") ? null : null;

/* ---------- multiple choice questions ---------- */
let mcqQueue = [];
let mcqIndex = 0;
let mcqAnswered = false;
let mcqCheckedNow = false;
let drillResults = []; // { card, chosen, correct } per checked question
let trackMcqCode = null; // citation filter set from the Standards track

function buildMCQQueue() {
  const domain = $("#mcq-domain").value;
  const ci = trackMcqCode ? new RegExp("\\b" + trackMcqCode.replace(/\./g, "\\.") + "\\b") : null;
  mcqQueue = data.mcq.filter((q) => (domain === "all" || q.domain === domain) && (!ci || ci.test(((q.question || "") + " " + (q.explanation || "")).toUpperCase())));
  const note = $("#mcq-track-note");
  if (note) {
    note.hidden = !trackMcqCode;
    note.textContent = trackMcqCode ? `Citation filter: ${trackMcqCode} (${mcqQueue.length} questions) — change Domain to clear.` : "";
  }
  // Work through the whole deck across sessions: never-answered questions first (random
  // order), then answered ones oldest-first, so a restart never repeats recent questions
  // while others are still unseen. A-D option order is reshuffled every start too.
  const unseen = shuffled(mcqQueue.filter((q) => !itemStats[q.id]));
  const seen = shuffled(mcqQueue.filter((q) => itemStats[q.id]))
    .sort((a, b) => (itemStats[a.id].last || 0) - (itemStats[b.id].last || 0));
  mcqQueue = [...unseen, ...seen].map((q) => shuffleOptions(q, Math.random));
  drillResults = [];
  mcqIndex = 0;
  renderMCQ();
}

function renderMCQ() {
  $("#mcq-summary").hidden = true;
  $("#mcq-nav").hidden = false;
  const card = mcqQueue[mcqIndex];
  const flagBtn = $("#mcq-flag");
  if (flagBtn) {
    const isFlagged = card ? !!flagged[card.id] : false;
    flagBtn.hidden = !card;
    flagBtn.textContent = isFlagged ? "Flagged ✓ — tap to clear" : "Flag for review";
    flagBtn.classList.toggle("flagged-active", isFlagged);
  }
  const reportLink = $("#mcq-report");
  if (reportLink) { reportLink.hidden = !card; if (card) reportLink.href = questionReportUrl(card); }
  const flagNote = $("#mcq-flag-note");
  if (flagNote) {
    const nFlags = Object.keys(flagged).length;
    flagNote.hidden = !nFlags;
    flagNote.textContent = nFlags ? `Flagged for item review: ${nFlags} question${nFlags === 1 ? "" : "s"}.` : "";
  }
  const front = $("#mcq-question");
  const back = $("#mcq-options");
  const feedback = $("#mcq-feedback");
  const checkBtn = $("#mcq-check");

  if (!card) {
    front.textContent = "No questions match this domain.";
    back.innerHTML = "";
    feedback.innerHTML = "";
    $("#mcq-controls").hidden = true;
    $("#mcq-card").hidden = true;
    return;
  }

  $("#mcq-controls").hidden = false;
  $("#mcq-card").hidden = false;
  const left = mcqQueue.filter((q) => !itemStats[q.id]).length;
  $("#mcq-stats").textContent = `Question ${mcqIndex + 1} of ${mcqQueue.length} — ${card.topic}` + (left ? ` · ${left} not yet answered` : ` · all answered, oldest first`);

  showFigure($("#mcq-figure"), card);
  front.textContent = card.question;
  back.innerHTML = card.options.map((opt, i) => `
    <label class="mcq-option" data-opt="${i}">
      <input type="radio" name="mcq-answer" value="${i}">
      <span class="mcq-letter">${String.fromCharCode(65 + i)}</span>
      <span class="mcq-text">${esc(opt)}</span>
    </label>
  `).join("");

  feedback.innerHTML = "";
  feedback.className = "mcq-feedback";
  checkBtn.textContent = "Check answer";
  checkBtn.disabled = false;
  mcqCheckedNow = false;

  back.querySelectorAll(".mcq-option").forEach((optEl, i) => {
    optEl.onclick = () => selectMCQOption(i);
  });
}

function selectMCQOption(index) {
  const options = document.querySelectorAll("#mcq-options .mcq-option");
  options.forEach((opt, i) => {
    opt.classList.remove("selected");
    const inp = opt.querySelector("input");
    if (inp) { inp.checked = false; inp.disabled = false; }
  });
  const selected = document.querySelector(`#mcq-options .mcq-option[data-opt="${index}"]`);
  if (selected) {
    selected.classList.add("selected");
    const inp = selected.querySelector("input");
    if (inp) inp.checked = true;
  }
}

function checkMCQAnswer() {
  const card = mcqQueue[mcqIndex];
  const feedback = $("#mcq-feedback");
  const checkBtn = $("#mcq-check");
  const options = document.querySelectorAll("#mcq-options .mcq-option");
  const selectedIndex = parseInt(document.querySelector("#mcq-options input[name='mcq-answer']:checked")?.value ?? "-1");

  // Already graded on this question: the button advances (or shows the summary at the end).
  if (mcqCheckedNow) {
    if (mcqIndex === mcqQueue.length - 1) showDrillSummary();
    else moveMCQ(1);
    return;
  }

  if (selectedIndex < 0) {
    feedback.innerHTML = "Select an answer first.";
    return;
  }

  const isCorrect = selectedIndex === card.answerIndex;

  options.forEach((opt, i) => {
    opt.classList.remove("selected", "correct", "incorrect");
    if (i === card.answerIndex) opt.classList.add("correct");
    if (i === selectedIndex && i !== card.answerIndex) opt.classList.add("incorrect");
    const inp = opt.querySelector("input");
    if (inp) inp.disabled = true;
  });

  feedback.className = `mcq-feedback ${isCorrect ? "correct" : "incorrect"}`;
  const letter = (i) => String.fromCharCode(65 + i);
  feedback.innerHTML = isCorrect
    ? `<strong>Correct:</strong> ${esc(letter(card.answerIndex))}. ${esc(card.options[card.answerIndex])}<span class="mcq-exp">${esc(card.explanation || "")}</span>`
    : `<strong>Incorrect:</strong> You selected ${esc(letter(selectedIndex))}. The correct answer is ${esc(letter(card.answerIndex))}. ${esc(card.options[card.answerIndex])}<span class="mcq-exp">${esc(card.explanation || "")}</span>`;

  checkBtn.textContent = "Next";
  if (!isCorrect) captureMistake(card);
  recordItemResult(card, isCorrect);
  drillResults.push({ card, chosen: selectedIndex, correct: isCorrect });
  mcqCheckedNow = true;

  // The last question routes to the drill summary instead of advancing.
  if (mcqIndex === mcqQueue.length - 1) {
    checkBtn.textContent = "See results";
    checkBtn.disabled = false;
  }
}

function showDrillSummary() {
  const total = mcqQueue.length;
  const answered = drillResults.length;
  const correct = drillResults.filter((r) => r.correct).length;
  const missed = drillResults.filter((r) => !r.correct);
  const skipped = total - answered;
  const pct = answered ? Math.round((correct / answered) * 100) : 0;
  const passed = pct >= 69;

  $("#mcq-card").hidden = true;
  $("#mcq-nav").hidden = true;
  $("#mcq-summary").hidden = false;
  $("#mcq-score-big").innerHTML =
    '<span class="quiz-score-number ' + (passed ? "pass" : "fail") + '">' + pct + '%</span>'
    + '<span class="quiz-score-frac">' + correct + " / " + answered + '</span>'
    + '<span class="quiz-score-verdict ' + (passed ? "pass" : "fail") + '">'
    + (passed ? "At or above the demo pass mark" : "Below the demo pass mark") + '</span>';
  const note = [];
  if (skipped) note.push(skipped + " question" + (skipped === 1 ? "" : "s") + " skipped (not graded).");
  else note.push("All questions answered.");
  if (missed.length) note.push(missed.length + " miss" + (missed.length === 1 ? "" : "es") + " added to your review deck.");
  $("#mcq-summary-note").textContent = note.join(" ");
  $("#mcq-redrill-misses").hidden = missed.length === 0;
  $("#mcq-summary-list").innerHTML = drillResults.map((r, i) => {
    const ok = r.correct;
    return '<div class="quiz-review-item ' + (ok ? "ok" : "bad") + '">'
      + '<p class="quiz-review-q">Q' + (i + 1) + ". " + esc(r.card.question) + '</p>'
      + '<p class="quiz-review-ans ' + (ok ? "" : "bad") + '">Your answer: '
      + QUIZ_LABEL(r.chosen) + ". " + esc(r.card.options[r.chosen])
      + (ok ? " ✓" : " — Correct: " + QUIZ_LABEL(r.card.answerIndex) + ". " + esc(r.card.options[r.card.answerIndex]))
      + '</p></div>';
  }).join("") + (skipped
    ? '<p class="quiz-flag-note">' + skipped + " skipped question" + (skipped === 1 ? "" : "s") + " not shown here.</p>"
    : "");
}

function redrillMisses() {
  const missedIds = drillResults.filter((r) => !r.correct).map((r) => r.card.id);
  if (!missedIds.length) return;
  mcqQueue = mcqQueue.filter((q) => missedIds.includes(q.id));
  drillResults = [];
  mcqIndex = 0;
  renderMCQ();
}

// After moving to another question, bring its top back into view if it is off screen.
function showQuestionTop(el) {
  const top = el.getBoundingClientRect().top;
  if (top < 0 || top > window.innerHeight / 2) el.scrollIntoView({ block: "start" });
}
function moveMCQ(delta) {
  const next = Math.min(mcqQueue.length - 1, Math.max(0, mcqIndex + delta));
  if (next !== mcqIndex) {
    mcqIndex = next;
    renderMCQ();
  showQuestionTop($("#mcq-card"));
  } else if (delta > 0 && mcqIndex === mcqQueue.length - 1) {
    showDrillSummary(); // Next at the end also shows the summary
  }
}

$("#mcq-again").addEventListener("click", () => buildMCQQueue());
$("#mcq-redrill-misses").addEventListener("click", redrillMisses);


// ---------- timed quiz ----------
/* ---------- lessons (one per scored sub-domain) ---------- */
const LESSONS_KEY = "etcp-arena-lessons-v1";
let lessonProgress = {};
try { lessonProgress = JSON.parse(localStorage.getItem(LESSONS_KEY) || "{}") || {}; } catch { lessonProgress = {}; }
function saveLessonProgress() {
  try { localStorage.setItem(LESSONS_KEY, JSON.stringify(lessonProgress)); } catch { /* private mode */ }
}
let openLessonId = null;
const QUIZ_DOMAIN_NAMES = {
  "P-A": "Planning & Engineering — Formulas & Forces",
  "P-B": "Planning & Engineering — General Principles",
  "P-C": "Planning & Engineering — Drawing & Schedules",
  "I-A": "Installation — Layout & Electrical",
  "I-B": "Installation — Rigging Attachments",
  "I-C": "Installation — Operations",
  "M-A": "Materials & Equipment — Personnel Access",
  "M-B": "Materials & Equipment — Rigging Materials",
};
const QUIZ_WEIGHTS = {
  exam:     { "P-A": 25, "P-B": 15, "P-C": 10, "I-A": 10, "I-B": 25, "I-C": 25, "M-A": 10, "M-B": 30 },
  // 50-question forms: the exam weights scaled by 1/3 (largest remainder), keeping the
  // domain totals in proportion (P 17 / I 20 / M&E 13 of 50 vs 50 / 60 / 40 of 150).
  practice1:{ "P-A": 9,  "P-B": 5,  "P-C": 3,  "I-A": 3,  "I-B": 9,  "I-C": 8,  "M-A": 3,  "M-B": 10 },
  practice2:{ "P-A": 9,  "P-B": 5,  "P-C": 3,  "I-A": 3,  "I-B": 9,  "I-C": 8,  "M-A": 3,  "M-B": 10 },
  practice: { "P-A": 9,  "P-B": 5,  "P-C": 3,  "I-A": 3,  "I-B": 9,  "I-C": 8,  "M-A": 3,  "M-B": 10 },
  weak:     { "P-A": 9,  "P-B": 5,  "P-C": 3,  "I-A": 3,  "I-B": 9,  "I-C": 8,  "M-A": 3,  "M-B": 10 },
};
const QUIZ_CONFIG = {
  exam:     { durationMs: 3 * 60 * 60 * 1000, immediateFeedback: false },
  practice1:{ durationMs: null, immediateFeedback: true },
  practice2:{ durationMs: null, immediateFeedback: true },
  practice: { durationMs: null, immediateFeedback: true },
  weak:     { durationMs: null, immediateFeedback: true },
};
let quizState = null;
const QUIZ_SAVE_KEY = "etcp-arena-quiz-inprogress-v1";
function saveQuizProgress() {
  if (!quizState) return;
  const { mode, questions, answers, flags, index, startedAt, durationMs } = quizState;
  try { localStorage.setItem(QUIZ_SAVE_KEY, JSON.stringify({ mode, questions, answers, flags, index, startedAt, durationMs })); } catch { /* private mode */ }
}
function clearQuizProgress() { try { localStorage.removeItem(QUIZ_SAVE_KEY); } catch { /* private mode */ } }
function loadQuizProgress() {
  try {
    const s = JSON.parse(localStorage.getItem(QUIZ_SAVE_KEY) || "null");
    if (!s || !Array.isArray(s.questions) || !QUIZ_CONFIG[s.mode]) return null;
    return s;
  } catch { return null; }
}

function shuffled(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffleOptions(q, rnd) {
  const order = [0, 1, 2, 3];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...q, options: order.map((i) => q.options[i]), answerIndex: order.indexOf(q.answerIndex) };
}

// Weak-spot order: questions you've missed most (by miss rate), then ones you've never
// answered, then the rest. Shuffled within each group so the order still varies.
function weakSpotOrder(list, rnd) {
  const missed = [], unseen = [], rest = [];
  for (const q of shuffled(list, rnd)) {
    const st = itemStats[q.id];
    if (!st || !st.a) unseen.push(q);
    else if (st.c < st.a) missed.push(q);
    else rest.push(q);
  }
  const missRate = (q) => 1 - itemStats[q.id].c / itemStats[q.id].a;
  missed.sort((a, b) => missRate(b) - missRate(a));
  return [...missed, ...unseen, ...rest];
}
function pickQuizQuestions(mode) {
  const weights = QUIZ_WEIGHTS[mode];
  // Practice forms 1 and 2 stay fixed so study-plan benchmarks compare like with like.
  // Everything else is a fresh draw, so repeat attempts test knowledge, not memory.
  const rnd = mulberry32(mode === "practice1" ? 101 : mode === "practice2" ? 202 : Math.floor(Math.random() * 1e9));
  const order = mode === "weak" ? (list) => weakSpotOrder(list, rnd) : (list) => shuffled(list, rnd);
  const pools = {};
  // Questions marked unscored (trade practice, not from a standard) never fill a scored slot.
  for (const d of Object.keys(weights)) pools[d] = order(data.mcq.filter((q) => q.domain === d && !q.unscored));
  const picked = [];
  for (const [domain, n] of Object.entries(weights)) {
    const take = Math.min(n, pools[domain].length);
    picked.push(...pools[domain].slice(0, take));
    pools[domain] = pools[domain].slice(take);
  }
  const overflow = shuffled(Object.values(pools).flat(), rnd);
  const target = mode === "exam" ? 150 : 50;
  while (picked.length < target && overflow.length) picked.push(overflow.shift());
  // Like the real exam: 15 extra unscored pretest questions mixed in (165 presented, 150 scored).
  const all = picked.map((q) => ({ ...q }));
  if (mode === "exam") {
    const extra = shuffled([...overflow, ...data.mcq.filter((q) => q.unscored)], rnd);
    extra.slice(0, 15).forEach((q) => all.push({ ...q, pretest: true }));
  }
  // Weak-spot keeps the most-missed questions; every test is then shuffled so domains are mixed.
  return shuffled(all, rnd).map((q) => shuffleOptions(q, rnd));
}
function startQuiz(mode, resume) {
  if (!data.mcq || !data.mcq.length) return;
  if (quizState && quizState.timerId) clearInterval(quizState.timerId); // never leak a previous timer
  const cfg = QUIZ_CONFIG[mode];
  if (resume) {
    quizState = { ...resume, paletteOpen: false, cfg, timerId: null };
  } else {
    const questions = pickQuizQuestions(mode);
    quizState = {
      mode, questions,
      answers: questions.map(() => -1),
      flags: questions.map(() => false),
      paletteOpen: false,
      index: 0, startedAt: Date.now(),
      durationMs: cfg.durationMs, cfg, timerId: null,
    };
  }
  saveQuizProgress();
  document.querySelector("[data-panel='quiz'] #quiz-config").hidden = true;
  document.querySelector("[data-panel='quiz'] #quiz-results").hidden = true;
  document.querySelector("[data-panel='quiz'] #quiz-running").hidden = false;
  $("#quiz-flag").hidden = false;
  $("#quiz-palette-btn").hidden = false;
  $("#quiz-palette").hidden = true;
  $("#quiz-palette-btn").classList.remove("active");
  renderQuizQuestion();
  if (cfg.durationMs) {
    quizState.timerId = setInterval(() => {
      const left = quizState.durationMs - (Date.now() - quizState.startedAt);
      if (left <= 0) { finishQuiz(true); return; }
      renderQuizTimer(left);
    }, 1000);
    renderQuizTimer(quizState.durationMs - (Date.now() - quizState.startedAt));
  } else {
    $("#quiz-timer").textContent = "untimed";
  }
  const running = $("#quiz-running");
  if (running) running.scrollIntoView({ block: "start" }); else window.scrollTo(0, 0);
}
const QUIZ_LABEL = (i) => String.fromCharCode(65 + i);
function renderQuizTimer(msLeft) {
  const s = Math.max(0, Math.floor(msLeft / 1000));
  const h = String(Math.floor(s / 3600)).padStart(2, "0");
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  const el = $("#quiz-timer");
  el.textContent = h + ":" + m + ":" + sec;
  el.style.color = s < 300 ? "var(--flag-line)" : "";
}
function renderQuizQuestion() {
  const q = quizState.questions[quizState.index];
  if (!q) return;
  $("#quiz-progress").textContent = "Question " + (quizState.index + 1) + " of " + quizState.questions.length;
  $("#quiz-progress-bar").value = ((quizState.index + 1) / quizState.questions.length) * 100;
  showFigure($("#quiz-figure"), q);
  $("#quiz-question").textContent = q.question;
  const locked = quizState.cfg.immediateFeedback && quizState.answers[quizState.index] !== -1;
  const selIdx = quizState.answers[quizState.index];
  $("#quiz-options").innerHTML = q.options.map((opt, i) => {
    const cls = ["mcq-option"];
    if (locked) { if (i === q.answerIndex) cls.push("correct"); else if (i === selIdx) cls.push("incorrect"); }
    else if (i === selIdx) cls.push("selected");
    return '<label class="' + cls.join(" ") + '" data-opt="' + i + '">'
      + '<input type="radio" name="quiz-answer" value="' + i + '"' + (locked ? " disabled" : "") + '>'
      + '<span class="mcq-letter">' + QUIZ_LABEL(i) + '</span>'
      + '<span class="mcq-text">' + esc(opt) + '</span></label>';
  }).join("");
  const fb = $("#quiz-feedback"), checkBtn = $("#quiz-check");
  if (locked) {
    const ok = selIdx === q.answerIndex;
    fb.hidden = false;
    fb.className = "mcq-feedback " + (ok ? "correct" : "incorrect");
    fb.innerHTML = (ok ? "<strong>Correct.</strong>"
      : "<strong>Incorrect.</strong> Correct: " + QUIZ_LABEL(q.answerIndex) + ". " + esc(q.options[q.answerIndex]))
      + (q.explanation ? '<span class="mcq-exp">' + esc(q.explanation) + "</span>" : "");
    checkBtn.hidden = true;
  } else {
    fb.hidden = true;
    checkBtn.hidden = !quizState.cfg.immediateFeedback;
  }
  checkBtn.disabled = locked;
  document.querySelectorAll("#quiz-options .mcq-option").forEach((el, i) => {
    el.onclick = () => { if (!el.querySelector("input").disabled) selectQuizOption(i); };
  });
  $("#quiz-prev").disabled = quizState.index === 0;
  $("#quiz-next").disabled = quizState.index >= quizState.questions.length - 1;
  updateQuizFlagButton();
  updateQuizPalette();
  saveQuizProgress();
}
function selectQuizOption(index) {
  const firstAnswer = quizState.answers[quizState.index] === -1;
  quizState.answers[quizState.index] = index;
  markStudyDay();
  if (quizState.cfg.immediateFeedback) {
    const cur = quizState.questions[quizState.index];
    // Practice tests lock the answer with instant feedback: count it once, like a drill answer.
    if (cur && firstAnswer) recordItemResult(cur, index === cur.answerIndex);
    if (cur && index !== cur.answerIndex) captureMistake(cur);
    renderQuizQuestion();
    return;
  }
  document.querySelectorAll("#quiz-options .mcq-option").forEach((el, i) => {
    el.classList.toggle("selected", i === index);
    const inp = el.querySelector("input");
    if (inp) inp.checked = i === index;
  });
  saveQuizProgress();
}
function quizCheck() {
  if (quizState.answers[quizState.index] === -1) {
    const fb = $("#quiz-feedback");
    fb.hidden = false; fb.className = "mcq-feedback incorrect";
    fb.textContent = "Select an answer first.";
    return;
  }
  renderQuizQuestion();
}

/* ---------- exam-day flagging + question palette ---------- */
function toggleQuizFlag() {
  if (!quizState) return;
  quizState.flags[quizState.index] = !quizState.flags[quizState.index];
  updateQuizFlagButton();
  updateQuizPalette();
  saveQuizProgress();
}
function updateQuizFlagButton() {
  const btn = $("#quiz-flag");
  if (!btn || !quizState) return;
  const flagged = quizState.flags[quizState.index];
  btn.textContent = flagged ? "Flagged" : "Flag";
  btn.classList.toggle("active", flagged);
  btn.setAttribute("aria-pressed", String(flagged));
}
function paletteOpen() {
  const el = $("#quiz-palette");
  if (!el || !quizState) return false;
  return !el.hidden;
}
function toggleQuizPalette(force) {
  const el = $("#quiz-palette");
  if (!el || !quizState) return;
  const open = force === undefined ? el.hidden : force;
  el.hidden = !open;
  $("#quiz-palette-btn").classList.toggle("active", open);
  if (open) updateQuizPalette();
}
function updateQuizPalette() {
  const el = $("#quiz-palette");
  if (!el || !quizState || el.hidden) return;
  el.innerHTML = quizState.questions.map((q, i) => {
    const cls = ["quiz-palette-pill"];
    if (quizState.flags[i]) cls.push("flagged");
    else if (quizState.answers[i] !== -1) cls.push("answered");
    if (i === quizState.index) cls.push("current");
    return '<button type="button" class="' + cls.join(" ") + '" data-q="' + i + '" title="' + esc(q.topic) + '">' + (i + 1) + "</button>";
  }).join("");
}
function finishQuiz(timedOut) {
  if (!quizState) return;
  clearInterval(quizState.timerId);
  clearQuizProgress();
  const counts = {}, correctD = {};
  const scored = quizState.questions.filter((q) => !q.pretest);
  const pretestN = quizState.questions.length - scored.length;
  quizState.questions.forEach((q, i) => {
    if (q.pretest) return;
    if (counts[q.domain] === undefined) { counts[q.domain] = 0; correctD[q.domain] = 0; }
    counts[q.domain]++;
    if (quizState.answers[i] === q.answerIndex) correctD[q.domain]++;
  });
  const totalQ = scored.length;
  const totalOk = quizState.questions.reduce((n, q, i) => n + (!q.pretest && quizState.answers[i] === q.answerIndex ? 1 : 0), 0);
  const pct = Math.round((totalOk / totalQ) * 100);
  const passed = pct >= 69;
  // Exam mode grades at the end: capture every miss as a review card. Practice mode
  // already captured live at select time, so skip those (no double counting).
  if (!quizState.cfg.immediateFeedback) {
    quizState.questions.forEach((q, i) => {
      if (quizState.answers[i] !== q.answerIndex) captureMistake(q);
      // Exam answers count toward per-question stats when graded (unanswered ones are skipped).
      if (quizState.answers[i] !== -1) recordItemResult(q, quizState.answers[i] === q.answerIndex);
    });
  }
  const domains = {};
  for (const d of Object.keys(counts)) domains[d] = { c: correctD[d], t: counts[d] };
  markStudyDay();
  quizHistory.push({
    at: Date.now(),
    mode: quizState.mode,
    pct, correct: totalOk, total: totalQ, timedOut: Boolean(timedOut),
    domains,
  });
  if (quizHistory.length > 60) quizHistory = quizHistory.slice(-60);
  saveQuizHistory();
  $("#quiz-running").hidden = true;
  $("#quiz-results").hidden = false;
  $("#quiz-score-big").innerHTML =
    '<span class="quiz-score-number ' + (passed ? "pass" : "fail") + '">' + pct + '%</span>'
    + '<span class="quiz-score-frac">' + totalOk + " / " + totalQ + '</span>'
    + '<span class="quiz-score-verdict ' + (passed ? "pass" : "fail") + '">'
    + (passed ? "On pace to pass" : "Below passing pace") + (timedOut ? " — time expired" : "") + '</span>';
  const remaining = quizState.answers.filter((a) => a === -1).length;
  $("#quiz-score-note").textContent = (timedOut
    ? "Time expired — unanswered questions graded incorrect."
    : remaining
      ? remaining + " question(s) left unanswered and graded incorrect."
      : "All questions answered.")
    + (pretestN ? " Like the real exam, " + pretestN + " of the " + quizState.questions.length + " questions were unscored pretest items (marked in the review)." : "")
    + " ETCP sets the real pass point per exam form; 69% here is an estimate.";
  let rows = '<div class="quiz-domain-row quiz-domain-head"><span>Domain</span><span>Score</span><span>%</span></div>';
  for (const [d, name] of Object.entries(QUIZ_DOMAIN_NAMES)) {
    if (!counts[d]) continue;
    const dpct = Math.round((correctD[d] / counts[d]) * 100);
    rows += '<div class="quiz-domain-row' + (dpct < 69 ? " quiz-domain-low" : "") + '"><span>' + esc(name) + '</span><span>' + correctD[d] + " / " + counts[d] + '</span><span>' + dpct + '%</span></div>';
  }
  $("#quiz-domain-table").innerHTML = rows;
  $("#quiz-review").innerHTML = quizState.questions.map((q, i) => {
    const sel = quizState.answers[i], ok = sel === q.answerIndex;
    const flaggedNote = (quizState.flags && quizState.flags[i] ? ' <span class="quiz-flag-note">(flagged for review)</span>' : "")
      + (q.pretest ? ' <span class="quiz-flag-note">(unscored pretest)</span>' : "");
    return '<div class="quiz-review-item ' + (ok ? "ok" : "bad") + '">'
      + '<p class="quiz-review-q">Q' + (i + 1) + ". " + esc(q.question) + flaggedNote + '</p>'
      + '<p class="quiz-review-ans ' + (ok ? "" : "bad") + '">Your answer: '
      + (sel === -1 ? "none" : QUIZ_LABEL(sel) + ". " + esc(q.options[sel]))
      + (ok ? " ✓" : " — Correct: " + QUIZ_LABEL(q.answerIndex) + ". " + esc(q.options[q.answerIndex]))
      + '</p>' + (q.explanation ? '<p class="quiz-review-exp">' + esc(q.explanation) + '</p>' : "")
      + '<p class="quiz-review-report"><a href="' + esc(questionReportUrl(q)) + '" target="_blank" rel="noopener" data-testid="quiz-review-report-' + i + '">Report a problem with this question</a></p></div>';
  }).join("");
}
function exitQuiz() {
  if (quizState && quizState.timerId) clearInterval(quizState.timerId);
  if (quizState && document.querySelector("[data-panel='quiz'] #quiz-results").hidden) saveQuizProgress();
  quizState = null;
  document.querySelector("[data-panel='quiz'] #quiz-running").hidden = true;
  document.querySelector("[data-panel='quiz'] #quiz-results").hidden = true;
  document.querySelector("[data-panel='quiz'] #quiz-config").hidden = false;
  renderQuizHistory();
}

function renderQuizResume() {
  const box = $("#quiz-resume");
  if (!box) return;
  const s = loadQuizProgress();
  if (!s) { box.hidden = true; return; }
  const left = s.durationMs ? s.durationMs - (Date.now() - s.startedAt) : null;
  if (left !== null && left <= 0) {
    // Time ran out while away: grade it like the real exam would.
    startQuiz(s.mode, s); finishQuiz(true); return;
  }
  const answered = s.answers.filter((a) => a !== -1).length;
  const name = s.mode === "exam" ? "Full exam" : s.mode === "weak" ? "Weak-spot test" : "Practice test";
  $("#quiz-resume-text").textContent = name + " in progress: " + answered + " of " + s.questions.length + " answered"
    + (left !== null ? ", " + Math.floor(left / 60000) + " min left on the clock." : ".");
  box.hidden = false;
}
function renderReadiness() {
  const el = $("#quiz-readiness");
  if (!el) return;
  const runs = quizHistory.filter((r) => r.total >= 40);
  if (runs.length < 2) { el.hidden = true; return; }
  el.hidden = false;
  const avg = (list) => list.reduce((n, r) => n + r.pct, 0) / list.length;
  const recent = runs.slice(-3), before = runs.slice(-6, -3);
  const now = Math.round(avg(recent));
  const diff = before.length ? Math.round(now - avg(before)) : null;
  const pts = runs.slice(-10);
  const w = 260, h = 60, x = (i) => pts.length === 1 ? w / 2 : 6 + (i * (w - 12)) / (pts.length - 1), y = (p) => h - 6 - ((h - 12) * p) / 100;
  const line = pts.map((r, i) => x(i).toFixed(1) + "," + y(r.pct).toFixed(1)).join(" ");
  const svg = '<svg class="quiz-trend" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Recent test scores">'
    + '<line x1="0" x2="' + w + '" y1="' + y(69) + '" y2="' + y(69) + '" class="quiz-trend-pass"/>'
    + '<polyline points="' + line + '" class="quiz-trend-line"/>'
    + pts.map((r, i) => '<circle cx="' + x(i) + '" cy="' + y(r.pct) + '" r="3" class="quiz-trend-dot ' + (r.pct >= 69 ? "good" : "low") + '"/>').join("")
    + "</svg>";
  const verdict = now >= 75 ? "Ready range" : now >= 69 ? "Borderline: right around the estimated pass point" : "Not yet: below the estimated pass point";
  // Per-domain: recent 3 attempts vs the 3 before.
  const dom = (list) => { const a = {}; for (const r of list) for (const [d, s] of Object.entries(r.domains || {})) { a[d] = a[d] || { c: 0, t: 0 }; a[d].c += s.c; a[d].t += s.t; } return a; };
  const dn = dom(recent), db = dom(before);
  let rows = "";
  for (const [d, name] of Object.entries(QUIZ_DOMAIN_NAMES)) {
    if (!dn[d] || !dn[d].t) continue;
    const p = Math.round((dn[d].c / dn[d].t) * 100);
    const pb = db[d] && db[d].t ? Math.round((db[d].c / db[d].t) * 100) : null;
    const arrow = pb === null ? "" : p > pb ? " ▲" : p < pb ? " ▼" : " =";
    rows += '<div class="quiz-domain-row' + (p < 69 ? " quiz-domain-low" : "") + '"><span>' + esc(name) + '</span><span>' + p + "%" + arrow + "</span></div>";
  }
  el.innerHTML = "<h3>Pass readiness</h3>"
    + '<p class="quiz-ready-score"><strong>' + now + "%</strong> average of your last " + recent.length + " tests"
    + (diff === null ? "" : " (" + (diff >= 0 ? "up " : "down ") + Math.abs(diff) + " from the 3 before)") + "</p>"
    + '<p class="quiz-ready-verdict">' + esc(verdict) + "</p>" + svg
    + '<p class="quiz-hist-note">Dashed line is the 69% estimate. Arrows compare each area with your previous 3 tests.</p>'
    + '<div class="quiz-domain-table">' + rows + "</div>";
}
function renderQuizHistory() {
  renderQuizResume();
  renderReadiness();
  const wrap = $("#quiz-history");
  if (!wrap) return;
  if (!quizHistory.length) { wrap.hidden = true; return; }
  wrap.hidden = false;
  $("#quiz-hist-list").innerHTML = quizHistory.slice(-8).reverse().map((r) => {
    const d = new Date(r.at);
    const when = d.toLocaleDateString() + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const label = r.mode === "exam" ? "Full exam" : r.mode === "practice1" ? "Practice 1" : r.mode === "practice2" ? "Practice 2" : r.mode === "practice" ? "Practice (random)" : r.mode === "weak" ? "Weak-spot test" : r.mode;
    const cls = r.pct >= 69 ? "good" : "low";
    return '<div class="quiz-hist-row">'
      + '<span class="quiz-hist-date">' + esc(label) + ", " + esc(when) + (r.timedOut ? ", time expired" : "") + '</span>'
      + '<span class="quiz-hist-score ' + cls + '">' + r.pct + '%</span>'
      + '<span class="quiz-hist-date">' + r.correct + " / " + r.total + '</span></div>';
  }).join("");
  // Weakest domains over the last ten attempts, by aggregate percent correct.
  const agg = {};
  for (const r of quizHistory.slice(-10)) {
    for (const [d, s] of Object.entries(r.domains || {})) {
      agg[d] = agg[d] || { c: 0, t: 0 };
      agg[d].c += s.c;
      agg[d].t += s.t;
    }
  }
  const ranked = Object.entries(agg)
    .map(([d, s]) => ({ d, pct: s.t ? s.c / s.t : 0 }))
    .sort((a, b) => a.pct - b.pct);
  const weakest = ranked[0];
  const note = $("#quiz-hist-note");
  const drillBtn = $("#quiz-drill-weak");
  if (weakest && weakest.pct < 0.9) {
    note.textContent = "Over your recent attempts, the weakest domain is "
      + (QUIZ_DOMAIN_NAMES[weakest.d] || weakest.d) + " at " + Math.round(weakest.pct * 100) + "%.";
    drillBtn.hidden = false;
    drillBtn.dataset.domain = weakest.d;
  } else {
    note.textContent = ranked.length
      ? "No weak domains across recent attempts (" + ranked.length + " domains tracked). Keep running practice tests."
      : "Not enough history yet.";
      drillBtn.hidden = true;
  }
}
document.querySelectorAll("[data-quiz-start]").forEach((b) =>
  b.addEventListener("click", () => {
    if (loadQuizProgress() && !window.confirm("You have a test in progress. Starting a new one discards it. Continue?")) return;
    clearQuizProgress();
    startQuiz(b.dataset.quizStart);
  }));
$("#quiz-resume-btn").addEventListener("click", () => { const s = loadQuizProgress(); if (s) startQuiz(s.mode, s); });
$("#quiz-discard-btn").addEventListener("click", () => {
  if (window.confirm("Discard the test in progress?")) { clearQuizProgress(); renderQuizResume(); }
});
$("#quiz-prev").addEventListener("click", () => { if (quizState && quizState.index > 0) { quizState.index--; renderQuizQuestion(); showQuestionTop($("#quiz-running")); } });
$("#quiz-next").addEventListener("click", () => { if (quizState && quizState.index < quizState.questions.length - 1) { quizState.index++; renderQuizQuestion(); showQuestionTop($("#quiz-running")); } });
$("#quiz-check").addEventListener("click", quizCheck);
$("#quiz-finish").addEventListener("click", () => {
  if (!quizState) return;
  const unanswered = quizState.answers.filter((a) => a === -1).length;
  const flagged = quizState.flags ? quizState.flags.filter(Boolean).length : 0;
  const parts = [];
  if (unanswered) parts.push(unanswered + " unanswered question(s) (graded incorrect)");
  if (flagged) parts.push(flagged + " question(s) flagged for review");
  const ok = parts.length === 0 || window.confirm(parts.join("; ") + ". Finish and grade now?");
  if (ok) finishQuiz(false);
});
$("#quiz-review-btn").addEventListener("click", () => { const el = $("#quiz-review"); el.hidden = !el.hidden; });
$("#quiz-exit-btn").addEventListener("click", exitQuiz);
$("#quiz-flag").addEventListener("click", toggleQuizFlag);
$("#quiz-palette-btn").addEventListener("click", () => toggleQuizPalette());
$("#quiz-palette").addEventListener("click", (e) => {
  const b = e.target.closest(".quiz-palette-pill");
  if (!b || !quizState) return;
  quizState.index = Math.min(quizState.questions.length - 1, Math.max(0, parseInt(b.dataset.q, 10)));
  renderQuizQuestion();
});
document.addEventListener("keydown", (e) => {
  if (!document.querySelector("[data-panel='quiz']") || document.querySelector("[data-panel='quiz']").hidden) return;
  if (!quizState || !document.querySelector("#quiz-running") || document.querySelector("#quiz-running").hidden) return;
  if (e.target && e.target.matches && e.target.matches("input, select, textarea")) return;
  if (e.key === "f" || e.key === "F") { e.preventDefault(); toggleQuizFlag(); }
});
$("#quiz-drill-weak").addEventListener("click", () => {
  const d = $("#quiz-drill-weak").dataset.domain;
  if (!d) return;
  $("#mcq-domain").value = d;
  buildMCQQueue();
  showView("mcq");
});

/* ---------- library ---------- */
// Turns the dense researched strings into readably structured HTML: bullet
// lists where the text is semicolon-delimited, paragraphs elsewhere.
function readableList(text) {
  // Never split inside a **bold** phrase, or its markers show up as plain asterisks.
  // Same for (parenthetical asides) and abbreviations like "incl." or "e.g." that are not sentence ends.
  const hold = (b) => b.replace(/([.;,])[^\S\n]+/g, "$1\u0001");
  const held = (text || "")
    .replace(/\*\*[^*]+\*\*/g, hold)
    .replace(/\([^()]*\)/g, hold)
    .replace(/\b(incl|e\.g|i\.e|etc|approx|vs|no|nos|min|max|ft|in|lb|lbs|fig|sec|para|rev|ch|vol|pp|cf|al|art|std|inc|co|ltd|st|U\.S)\.[^\S\n]+/gi, "$1.\u0001")
    // A numbered list item ("1. Risk assessment") is not a sentence end.
    .replace(/^(\s*\d{1,2})\.[^\S\n]+/gm, "$1.\u0001");
  const free = (s) => formatCard(s.replace(/\u0001/g, " "));
  return held.split(/(?<=\.)\s+/).map((para) => {
    const segs = para.split(/;\s+/).filter((s) => s.trim());
    if (segs.length >= 3) {
      return `<ul>${segs.map((s) => `<li>${free(s.replace(/;\s*$/, ""))}</li>`).join("")}</ul>`;
    }
    return `<p>${free(para)}</p>`;
  }).join("");
}
function filteredStandards() {
  const q = $("#library-search").value.trim().toLowerCase();
  const tier = $("#library-tier").value;
  const moduleId = $("#library-module").value;
  const officialOnly = $("#library-official-only").checked;
  const unverifiedOnly = $("#library-unverified-only").checked;
  return data.standards.filter((s) => {
    if (tier && s.tier !== tier) return false;
    if (moduleId && moduleId !== "all" && !s.module_ids.includes(moduleId)) return false;
    if (officialOnly && !s.etcp_official) return false;
    if (unverifiedOnly && !s.needs_reverification) return false;
    if (q && !`${s.designation} ${s.title} ${s.edition_status} ${s.app_use}`.toLowerCase().includes(q)) return false;
    return true;
  });
}
function renderLibrary() {
  const rows = filteredStandards();
  const lessonByStd = new Map(TRACK_MAP.map((tk) => [tk.stdId, (data.lessons.lessons || []).find((l) => l.id === tk.lessonId)]));
  $("#library-count").textContent = `${rows.length} of ${data.standards.length} standards`;
  $("#library-list").innerHTML = rows.map((s) => `
    <article class="library-item">
      <h3>${esc(s.designation)}</h3>
      <p><span class="badge ${s.tier === "Core" ? "badge-core" : ""}">${esc(s.tier)}</span>${
        s.etcp_official ? `<span class="badge">ETCP-official</span>` : ""}${
        s.needs_reverification ? `<span class="badge badge-draft">Needs re-verification</span>` : ""}</p>
      <p>${esc(s.title)}</p>
      <div class="meta-line">Edition/status: ${readableList(s.edition_status)}</div>
      <div class="meta-line">Domains: ${formatCard(s.domains_raw)}</div>
      ${readableList(s.app_use)}
      ${s.source_url ? `<p class="meta-line">Source: ${s.source_url.includes("tsp.esta.org/tsp/documents")
        ? `<a href="${esc(s.source_url)}" target="_blank" rel="noreferrer">Official PDF — free download from ESTA TSP (EULA applies)</a>`
        : `<a href="${esc(s.source_url)}" target="_blank" rel="noreferrer">${esc(s.source_url)}</a>`}</p>` : ""}
      ${(lessonByStd.get(s.id) ? `<div class="outline-refs">${outlineChipsFor(lessonByStd.get(s.id))}</div>` : "")}
    </article>`).join("") || `<p>No standards match these filters.</p>`;
}
["library-search", "library-tier", "library-module", "library-official-only", "library-unverified-only"]
  .forEach((id) => document.getElementById(id).addEventListener("input", renderLibrary));

/* ---------- conflicts ---------- */
function renderConflicts() {
  $("#conflict-list").innerHTML = data.conflicts_and_gaps.map((c) => `
    <article class="conflict-card" data-conflict="${esc(c.id)}">
      <h3>${esc(c.title)}</h3>
      <dl>
        <dt>Conflict</dt><dd>${readableList(c.conflict)}</dd>
        <dt>Teach this</dt><dd>${readableList(c.teach_rule)}</dd>
        <dt>In the app</dt><dd>${readableList(c.app_handling)}</dd>
      </dl>
    </article>`).join("");
}

/* ---------- formula table ---------- */
function renderFormulas() {
  const f = data.formulas;
  const list = $("#formulas-list");
  if (!f || !list) return;
  list.innerHTML = `
    <p class="formulas-note">${formatCard(f.metadata.edition_status)}</p>
    <div class="formula-legend">
      <h3>Variable legend (typical notation, confirm per question)</h3>
      <ul>${f.metadata.legend.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
    </div>
    ${f.groups.map((g) => `
      <div class="formula-group">
        <h3 class="formula-group-title">${esc(g.title)}</h3>
        <div class="formula-grid">
          ${g.formulas.map((x) => `
            <div class="formula-tile">
              <div class="formula-math">${x.formula}</div>
              ${x.desc ? `<p class="formula-desc">${esc(x.desc)}</p>` : ""}
            </div>`).join("")}
        </div>
      </div>`).join("")}
    <p class="formulas-note"><strong>${esc(f.metadata.note)}</strong> Revised 01/2010. Copyright ETCP 2010.</p>`;
}
$("#formulas-print").addEventListener("click", () => window.print());

/* ---------- icoper ---------- */
function paragraphsOf(text, perPara) {
  const sentences = (text || "").split(/(?<=\.)\s+/);
  const chunks = [];
  for (let i = 0; i < sentences.length; i += perPara) chunks.push(sentences.slice(i, i + perPara).join(" "));
  return chunks.filter((c) => c.trim()).map((c) => `<p>${formatCard(c)}</p>`).join("");
}
function renderIcoper() {
  const ic = data.icoper;
  const meta = $("#icoper-meta");
  const list = $("#icoper-list");
  if (!ic) { meta.innerHTML = "<p>ICOPER data not loaded.</p>"; list.innerHTML = ""; return; }
  meta.innerHTML = `
    <p><strong>${esc(ic.metadata.title)}</strong> · ${esc(ic.metadata.issuers.join(", "))}</p>
    <div class="icoper-meta-block">${readableList(ic.metadata.edition_status)}</div>
    <div class="icoper-meta-block">${readableList(ic.metadata.status_note)}</div>
    <div class="icoper-meta-block">${readableList(ic.exam_mapping_summary)}</div>
    <p class="meta-line">${formatCard(ic.metadata.copyright_note)}</p>`;
  list.innerHTML = ic.sections.map((s) => `
    <article class="icoper-card" data-icoper="${esc(s.number)}">
      <h3>${esc(s.number)} ${esc(s.title)}</h3>
      <p><span class="badge">ETCP: ${esc((s.etcp_domains || []).join(", "))}</span></p>
      ${paragraphsOf(s.summary, 2)}
      <p class="study-prompt"><strong>Study prompt:</strong> ${formatCard(s.study_prompt)}</p>
    </article>`).join("");
}

/* ---------- lessons ---------- */
function renderLessons() {
  const f = data.lessons;
  const list = $("#lessons-list");
  if (!f || !list) return;
  const CORE = new Set(["lesson-pa", "lesson-pa2", "lesson-pa3", "lesson-pb", "lesson-pc", "lesson-ia", "lesson-ib", "lesson-ic", "lesson-ma", "lesson-mb"]);
  const cardFor = (l) => {
    const read = Boolean(lessonProgress[l.id]);
    const mins = l.minutes ? l.minutes + " min" : "";
    const chips = CORE.has(l.id) ? "" : `<div class="outline-refs">${outlineChipsFor(l)}</div>`;
    return `
      <article class="lesson-card${read ? " read" : ""}">
        <div class="lesson-card-head">
          <h3><button type="button" class="button-link" data-lesson="${esc(l.id)}">${esc(l.title)}</button></h3>
          <span class="module-meta">${esc(l.domain)}${mins ? " · " + esc(mins) : ""}</span>
          <span class="badge${read ? " badge-core" : " badge-draft"}">${read ? "Read" : "Unread"}</span>
        </div>
        <p>${esc(l.intro)}</p>
        ${chips}
      </article>`;
  };
  const coreLessons = f.lessons.filter((l) => CORE.has(l.id));
  const stdLessons = f.lessons.filter((l) => !CORE.has(l.id));
  list.innerHTML =
    `<h3 class="lesson-group-head">Core curriculum (${coreLessons.length})</h3>` + coreLessons.map(cardFor).join("") +
    (stdLessons.length ? `<h3 class="lesson-group-head">Standard deep-dives (${stdLessons.length})</h3>` + stdLessons.map(cardFor).join("") : "");
  list.querySelectorAll("[data-lesson]").forEach((b) =>
    b.addEventListener("click", () => openLesson(b.dataset.lesson)));
}
/* ---------- standards study track ---------- */
const TRACK_MAP = [
  { lessonId: "lesson-e11", stdId: "ansi-e1-1", code: "E1.1" },
  { lessonId: "lesson-e12", stdId: "ansi-e1-2", code: "E1.2" },
  { lessonId: "lesson-e8", stdId: "ansi-e1-8", code: "E1.8" },
  { lessonId: "lesson-e15", stdId: "ansi-e1-15", code: "E1.15" },
  { lessonId: "lesson-e21", stdId: "ansi-e1-21", code: "E1.21" },
  { lessonId: "lesson-e39", stdId: "ansi-e1-39", code: "E1.39" },
  { lessonId: "lesson-e42", stdId: "ansi-e1-4-2", code: "E1.4-2" },
  { lessonId: "lesson-e43", stdId: "ansi-e1-4-3", code: "E1.4-3" },
  { lessonId: "lesson-e47", stdId: "ansi-e1-47", code: "E1.47" },
  { lessonId: "lesson-e56", stdId: "ansi-e1-56", code: "E1.56" },
  { lessonId: "lesson-e61", stdId: "ansi-e1-6-1", code: "E1.6-1" },
  { lessonId: "lesson-e62", stdId: "ansi-e1-6-2", code: "E1.6-2" },
  { lessonId: "lesson-e63", stdId: "ansi-e1-6-3", code: "E1.6-3" },
  { lessonId: "lesson-e64", stdId: "ansi-e1-6-4", code: "E1.6-4" },
  { lessonId: "lesson-e65", stdId: "ansi-e1-6-5", code: "E1.6-5" },
  { lessonId: "lesson-e67", stdId: "ansi-e1-67", code: "E1.67" },
];
function outlineChipsFor(lesson) {
  if (!lesson) return "";
  if (lesson.beyond_outline) return `<span class="outline-chip beyond">Beyond the published outline — enrichment</span>`;
  return (lesson.outline_refs || []).map((r) => `<span class="outline-chip">${esc(r)}</span>`).join("");
}
function renderStandardsTrack() {
  const el = $("#strack-list");
  if (!el) return;
  const cardCount = (stdId) => data.flashcards.filter((c) => c.standard_id === stdId).length;
  const mcqCount = (code) => {
    const ci = new RegExp("\\b" + code.replace(/\./g, "\\.") + "\\b");
    return data.mcq.filter((q) => ci.test(((q.question || "") + " " + (q.explanation || "")).toUpperCase())).length;
  };
  el.innerHTML = TRACK_MAP.map((tk) => {
    const lesson = data.lessons.lessons.find((l) => l.id === tk.lessonId) || { title: "Standard deep-dive", domain: "", minutes: "" };
    const nCards = cardCount(tk.stdId);
    const nMcq = mcqCount(tk.code);
    return `
      <article class="track-row">
        <div class="track-info">
          <h3>${esc(lesson.title)}</h3>
          <p class="module-meta">${esc(lesson.domain)}${lesson.minutes ? " · " + esc(lesson.minutes) + " min" : ""} · ${nCards} cards · ${nMcq} citing questions</p>
          <div class="outline-refs">${outlineChipsFor(lesson)}</div>
        </div>
        <div class="track-actions">
          <button type="button" class="button-primary" data-tl="${esc(tk.lessonId)}">Lesson</button>
          ${nCards ? `<button type="button" class="button-ghost" data-tc="${esc(tk.stdId)}">Cards (${nCards})</button>` : ""}
          <button type="button" class="button-ghost" data-tq="${esc(tk.code)}">Questions (${nMcq})</button>
        </div>
      </article>`;
  }).join("");
  el.querySelectorAll("[data-tl]").forEach((b) => b.addEventListener("click", () => { showView("lessons"); openLesson(b.dataset.tl); }));
  el.querySelectorAll("[data-tc]").forEach((b) => b.addEventListener("click", () => {
    const sel = $("#deck-std");
    if (sel && [...sel.options].some((o) => o.value === b.dataset.tc)) sel.value = b.dataset.tc;
    showView("flashcards");
    buildQueue();
  }));
  el.querySelectorAll("[data-tq]").forEach((b) => b.addEventListener("click", () => {
    trackMcqCode = b.dataset.tq.toUpperCase();
    showView("mcq");
    buildMCQQueue();
  }));
}
function populateDeckSelect() {
  const sel = $("#deck-std");
  if (!sel) return;
  const prev = sel.value;
  const counts = new Map();
  data.flashcards.forEach((c) => { if (c.standard_id) counts.set(c.standard_id, (counts.get(c.standard_id) || 0) + 1); });
  const stds = [...counts.keys()].sort();
  sel.innerHTML = `<option value="all">All cards</option>` + stds.map((sid) => {
    const std = data.standards.find((s) => s.id === sid);
    return `<option value="${esc(sid)}">${esc((std && std.designation) || sid)} (${counts.get(sid)})</option>`;
  }).join("");
  if (prev && (prev === "all" || stds.includes(prev))) sel.value = prev;
}
// Drawings live in diagrams.js; a section without one just shows its text.
function diagramFor(lessonId, heading) {
  const d = (window.DIAGRAMS || {})[lessonId + "|" + heading];
  if (d && d.images) return d.images.map((m) => `<figure class="diagram"><img src="${esc(m.src)}" width="1000" height="${m.h}" loading="lazy" alt="${esc(m.alt || "Steps for tying a " + m.name.toLowerCase())}"><figcaption><strong>${esc(m.name)}.</strong> ${esc(m.caption)}<br><small>${esc(m.source)}</small></figcaption></figure>`).join("");
  return d ? `<figure class="diagram${d.wide ? " wide" : ""}"><div class="diagram-scroll"${d.wide ? ' tabindex="0"' : ""}>${d.svg}</div><figcaption>${esc(d.caption)}</figcaption></figure>` : "";
}
// Some questions are answered from a drawing. Left alone when it is already showing, so it keeps its scroll position.
function showFigure(el, q) {
  const key = q.figure || "";
  if (!el || el.dataset.figure === key) return;
  el.dataset.figure = key;
  el.innerHTML = key ? diagramFor(...key.split("|")) : "";
}
function openLesson(id) {
  const f = data.lessons;
  const l = f && f.lessons.find((x) => x.id === id);
  if (!l) return;
  openLessonId = id;
  setHeroVisible(false);
  $("#lessons-head").hidden = true;
  $("#lessons-list").hidden = true;
  $("#lesson-reader").hidden = false;
  $("#lesson-title").textContent = l.title;
  $("#lesson-intro").textContent = l.intro || "";
  $("#lesson-reader-meta").textContent =
    l.domain + (l.minutes ? " · " + l.minutes + " min" : "") + (lessonProgress[l.id] ? " · read" : " · unread");
  const chipsEl = $("#lesson-outline");
  if (chipsEl) chipsEl.innerHTML = outlineChipsFor(l) || "";
  $("#lesson-sections").innerHTML = l.sections.map((s) =>
    `<h3>${esc(s.heading)}</h3>${diagramFor(l.id, s.heading)}<p>${formatCard(s.body)}</p>`).join("");
  $("#lesson-keys").innerHTML = l.key_points.map((k) => `<li>${formatCard(k)}</li>`).join("");
  const read = Boolean(lessonProgress[l.id]);
  const btn = $("#lesson-mark-read");
  btn.textContent = read ? "Marked read" : "Mark lesson read";
  btn.disabled = read;
}
function closeLesson() {
  openLessonId = null;
  setHeroVisible(true);
  $("#lesson-reader").hidden = true;
  $("#lessons-head").hidden = false;
  $("#lessons-list").hidden = false;
  renderLessons();
}
$("#lesson-back").addEventListener("click", closeLesson);
// The wordmark goes home: if a lesson is open the address is already #lessons, so close it here.
document.querySelector(".wordmark").addEventListener("click", (e) => {
  if (!openLessonId || location.hash !== "#lessons") return;
  e.preventDefault();
  closeLesson();
  setHeroVisible(true);
  window.scrollTo({ top: 0 });
});
$("#lesson-mark-read").addEventListener("click", () => {
  if (!openLessonId || !data.lessons) return;
  lessonProgress[openLessonId] = Date.now();
  saveLessonProgress();
  markStudyDay();
  openLesson(openLessonId);
});
$("#lesson-drill").addEventListener("click", () => {
  const l = data.lessons && data.lessons.lessons.find((x) => x.id === openLessonId);
  if (!l) return;
  $("#mcq-domain").value = l.domain;
  buildMCQQueue();
  showView("mcq");
});
$("#lesson-flashcards").addEventListener("click", () => {
  const l = data.lessons && data.lessons.lessons.find((x) => x.id === openLessonId);
  if (!l) return;
  setSessionModule(l.module_id);
  showView("flashcards");
});

/* ---------- init ---------- */
$("[data-stat='standards']").textContent = String(data.standards.length);
$("[data-stat='lessons']").textContent = String(data.lessons.lessons.length);
const statMcq = $("[data-stat='mcq']");
if (statMcq) statMcq.textContent = String(data.mcq.length);
const stampEl = $("#library-stamp");
if (stampEl && data.metadata && data.metadata.library_check) {
  const c = data.metadata.library_check;
  stampEl.innerHTML = "Standards checked: <strong>" + esc(c.checked)
    + "</strong> · next library review: " + esc(c.next_review)
    + " · " + esc(c.note);
} else if (stampEl) {
  stampEl.textContent = "Standards library dated in app data.";
}
fillModuleSelect($("#session-module"), { includeAll: true });
fillModuleSelect($("#library-module"), { includeAll: true });
renderModules();
renderIcoper();
renderConflicts();
renderFormulas();
renderLessons();
renderLibrary();
populateDeckSelect();
$("#deck-std").addEventListener("change", buildQueue);
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
buildQueue();
updateKnownStat();
seedStudyDays();
renderStreak();
const ROUTED_VIEWS = ["study", "lessons", "strack", "assignments", "flashcards", "library", "conflicts", "icoper", "mcq", "quiz", "analytics", "formulas", "charts", "syllabus", "signoff", "about"];
const start = location.hash.replace("#", "");
const startView = ROUTED_VIEWS.includes(start) ? start : "lessons";
// First view replaces the entry so Back from here leaves the app only once.
if (location.hash !== `#${startView}`) history.replaceState(null, "", `#${startView}`);
showView(startView);
// The back button, bookmarks, and in-page links route through hash changes.
addEventListener("hashchange", () => {
  const name = location.hash.replace("#", "");
  if (ROUTED_VIEWS.includes(name)) showView(name);
});
