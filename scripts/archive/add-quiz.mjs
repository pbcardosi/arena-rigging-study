// One-shot: appends the timed-quiz engine into app.js. Run: node scripts/add-quiz.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const appJs = join(appDir, "app.js");
let c = readFileSync(appJs, "utf8");

if (c.includes("QUIZ_DOMAIN_NAMES")) { console.log("Quiz code already present"); process.exit(0); }
if (!c.includes("/* ---------- library ---------- */")) {
  console.error("library marker not found"); process.exit(1);
}

const quizCode = String.raw`
// ---------- timed quiz ----------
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
  practice1:{ "P-A": 8,  "P-B": 5,  "P-C": 3,  "I-A": 3,  "I-B": 8,  "I-C": 8,  "M-A": 3,  "M-B": 12 },
  practice2:{ "P-A": 8,  "P-B": 5,  "P-C": 3,  "I-A": 3,  "I-B": 8,  "I-C": 8,  "M-A": 3,  "M-B": 12 },
};
const QUIZ_CONFIG = {
  exam:     { durationMs: 3 * 60 * 60 * 1000, immediateFeedback: false },
  practice1:{ durationMs: null, immediateFeedback: true },
  practice2:{ durationMs: null, immediateFeedback: true },
};
let quizState = null;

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
function pickQuizQuestions(mode) {
  const weights = QUIZ_WEIGHTS[mode];
  const rnd = mulberry32(mode === "practice1" ? 101 : mode === "practice2" ? 202 : Math.floor(Math.random() * 1e9));
  const pools = {};
  for (const d of Object.keys(weights)) pools[d] = shuffled(data.mcq.filter((q) => q.domain === d), rnd);
  const picked = [];
  for (const [domain, n] of Object.entries(weights)) {
    const take = Math.min(n, pools[domain].length);
    picked.push(...pools[domain].slice(0, take));
    pools[domain] = pools[domain].slice(take);
  }
  const overflow = shuffled(Object.values(pools).flat(), rnd);
  const target = mode === "exam" ? 150 : 50;
  while (picked.length < target && overflow.length) picked.push(overflow.shift());
  return picked;
}
function startQuiz(mode) {
  if (!data.mcq || !data.mcq.length) return;
  const questions = pickQuizQuestions(mode);
  const cfg = QUIZ_CONFIG[mode];
  quizState = {
    mode, questions,
    answers: questions.map(() => -1),
    index: 0, startedAt: Date.now(),
    durationMs: cfg.durationMs, cfg, timerId: null,
  };
  document.querySelector("[data-panel='quiz'] #quiz-config").hidden = true;
  document.querySelector("[data-panel='quiz'] #quiz-results").hidden = true;
  document.querySelector("[data-panel='quiz'] #quiz-running").hidden = false;
  renderQuizQuestion();
  if (cfg.durationMs) {
    quizState.timerId = setInterval(() => {
      const left = quizState.durationMs - (Date.now() - quizState.startedAt);
      if (left <= 0) { finishQuiz(true); return; }
      renderQuizTimer(left);
    }, 1000);
    renderQuizTimer(quizState.durationMs);
  } else {
    $("#quiz-timer").textContent = "untimed";
  }
  window.scrollTo(0, 0);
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
    fb.innerHTML = ok ? "<strong>Correct.</strong>"
      : "<strong>Incorrect.</strong> Correct: " + QUIZ_LABEL(q.answerIndex) + ". " + esc(q.options[q.answerIndex]);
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
}
function selectQuizOption(index) {
  quizState.answers[quizState.index] = index;
  if (quizState.cfg.immediateFeedback) { renderQuizQuestion(); return; }
  document.querySelectorAll("#quiz-options .mcq-option").forEach((el, i) => {
    el.classList.toggle("selected", i === index);
    const inp = el.querySelector("input");
    if (inp) inp.checked = i === index;
  });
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
function finishQuiz(timedOut) {
  if (!quizState) return;
  clearInterval(quizState.timerId);
  const counts = {}, correctD = {};
  quizState.questions.forEach((q, i) => {
    if (counts[q.domain] === undefined) { counts[q.domain] = 0; correctD[q.domain] = 0; }
    counts[q.domain]++;
    if (quizState.answers[i] === q.answerIndex) correctD[q.domain]++;
  });
  const totalQ = quizState.questions.length;
  const totalOk = quizState.questions.reduce((n, q, i) => n + (quizState.answers[i] === q.answerIndex ? 1 : 0), 0);
  const pct = Math.round((totalOk / totalQ) * 100);
  const passed = pct >= 69;
  $("#quiz-running").hidden = true;
  $("#quiz-results").hidden = false;
  $("#quiz-score-big").innerHTML =
    '<span class="quiz-score-number ' + (passed ? "pass" : "fail") + '">' + pct + '%</span>'
    + '<span class="quiz-score-frac">' + totalOk + " / " + totalQ + '</span>'
    + '<span class="quiz-score-verdict ' + (passed ? "pass" : "fail") + '">'
    + (passed ? "Pass (demo)" : "Below demo threshold") + (timedOut ? " — time expired" : "") + '</span>';
  const remaining = quizState.answers.filter((a) => a === -1).length;
  $("#quiz-score-note").textContent = timedOut
    ? "Time expired — unanswered questions graded incorrect."
    : remaining
      ? remaining + " question(s) left unanswered and graded incorrect."
      : "All questions answered.";
  let rows = '<div class="quiz-domain-row quiz-domain-head"><span>Domain</span><span>Score</span><span>%</span></div>';
  for (const [d, name] of Object.entries(QUIZ_DOMAIN_NAMES)) {
    if (!counts[d]) continue;
    const dpct = Math.round((correctD[d] / counts[d]) * 100);
    rows += '<div class="quiz-domain-row"><span>' + esc(name) + '</span><span>' + correctD[d] + " / " + counts[d] + '</span><span>' + dpct + '%</span></div>';
  }
  $("#quiz-domain-table").innerHTML = rows;
  $("#quiz-review").innerHTML = quizState.questions.map((q, i) => {
    const sel = quizState.answers[i], ok = sel === q.answerIndex;
    return '<div class="quiz-review-item ' + (ok ? "ok" : "bad") + '">'
      + '<p class="quiz-review-q">Q' + (i + 1) + ". " + esc(q.question) + '</p>'
      + '<p class="quiz-review-ans ' + (ok ? "" : "bad") + '">Your answer: '
      + (sel === -1 ? "none" : QUIZ_LABEL(sel) + ". " + esc(q.options[sel]))
      + (ok ? " ✓" : " — Correct: " + QUIZ_LABEL(q.answerIndex) + ". " + esc(q.options[q.answerIndex]))
      + '</p></div>';
  }).join("");
}
function exitQuiz() {
  if (quizState && quizState.timerId) clearInterval(quizState.timerId);
  quizState = null;
  document.querySelector("[data-panel='quiz'] #quiz-running").hidden = true;
  document.querySelector("[data-panel='quiz'] #quiz-results").hidden = true;
  document.querySelector("[data-panel='quiz'] #quiz-config").hidden = false;
}
document.querySelectorAll("[data-quiz-start]").forEach((b) =>
  b.addEventListener("click", () => startQuiz(b.dataset.quizStart)));
$("#quiz-prev").addEventListener("click", () => { if (quizState && quizState.index > 0) { quizState.index--; renderQuizQuestion(); } });
$("#quiz-next").addEventListener("click", () => { if (quizState && quizState.index < quizState.questions.length - 1) { quizState.index++; renderQuizQuestion(); } });
$("#quiz-check").addEventListener("click", quizCheck);
$("#quiz-finish").addEventListener("click", () => {
  if (!quizState) return;
  if (quizState.cfg.durationMs) { finishQuiz(false); return; }
  const unanswered = quizState.answers.filter((a) => a === -1).length;
  if (unanswered === 0 || confirm(unanswered + " unanswered question(s) will be graded incorrect. Finish anyway?")) finishQuiz(false);
});
$("#quiz-review-btn").addEventListener("click", () => { const el = $("#quiz-review"); el.hidden = !el.hidden; });
$("#quiz-exit-btn").addEventListener("click", exitQuiz);

`;

c = c.replace("/* ---------- library ---------- */", quizCode + "/* ---------- library ---------- */");
writeFileSync(appJs, c, "utf8");
console.log("Quiz engine injected into app.js");
