# ETCP Arena Rigging Study Aid

A zero-dependency, vanilla-JS study app for the **ETCP Arena Rigging certification** exam. All study content is grounded in verified source material: ANSI standards texts supplied by the owner, US federal regulation text (eCFR), and the official ETCP Certified Rigger Formula Table. Copyright-restricted standards are paraphrased with the source cited; public-domain US regulation text is quoted with paragraph numbers.

## Run it

Double-click `index.html`. No build step, no install, no network needed. Progress (marks, spaced-repetition schedule, missed-question cards, quiz history, lesson progress) is saved in the browser's localStorage; use **Export backup / Import backup** in the header to move it between devices or protect it.

## Commands

```
node scripts/build-data.mjs   # regenerate data.js + data/standards.json from ../etcp-arena-app-data/
node scripts/smoke.mjs        # data integrity + wiring assertions
npm test                      # smoke test only (works without the upstream data folder)
node scripts/apply-mcq-fixes.mjs  # apply data/mcq-fixes.json to the built data.js without a full rebuild
python -m http.server 8000    # optional: serve locally (needed later for PWA/service worker)
```

## What's inside

| View (grouped under 4 top tabs: Learn, Drill, Test, Reference) | Purpose |
|------|---------|
| *Learn: Lessons* | One lesson per scored sub-domain (P-A..M-B), grounded in verified sources |
| *Learn: Modules* | Module dashboard linking to flashcard decks |
| *Drill: Flashcards* | SM-2 spaced repetition with due queue, "Review due cards", grading keys 1-4 |
| *Drill: Multiple Choice* | 621-question drill with per-domain summary at the end; misses auto-enter SRS |
| *Test: Exam and practice* | Full 165-question/3-hour exam simulation (150 scored + 15 unscored pretest, new draw each time, resumable, pass-readiness trend), a random 50-question practice test, and a weak-spot test that starts with your most-missed questions; fixed practice forms 1 and 2 remain as study-plan benchmarks; flagging + question palette |
| *Reference: Library* | All 68 standards with tier, edition status, and verification claims |
| *Reference: Formulas* | The official ETCP Certified Rigger Formula Table, printable |
| *Reference: Conflicts* | Teaching rules where sources disagree or data is held |
| *Reference: ICOPER* | ICOPER rigging standard sections mapped to exam domains |

## Data pipeline

```
etcp-arena-app-data/            # hand-maintained upstream data
  standards.json                # 83 standards upstream; 68 after data/scope-removals.json (master library + conflicts + icoper + modules)
  flashcards.json, detailed_flashcards.json
  mcq.json (200 base)  +  mcq-extra.json (appended)

mcq-fixes.json (in this repo, data/)  # duplicates removed, giveaway wrong answers rewritten,
                                      # bridle-angle answer corrected, 39 computed rigging-math items added,
                                      # "what does standard X cover" recall removed; 33 "which standard covers ...?" added
  lessons.json, formulas.json
        |
        v
scripts/build-data.mjs          # merges + validates + applies data/mcq-fixes.json + derives data.js, data/standards.json
        |
        v
app.js + index.html + styles.css   # the app; data.js is generated, never hand-edit
```

The build applies a deterministic per-question option rotation (seeded by question id) so the correct answer is not parked in the same letter across the deck; the quiz layer reshuffles option order per attempt. MCQ records that fail the 4-option schema are dropped with a console note.

Regeneration for the appended MCQ pool lives in `scripts/gen-mcq-extra*.mjs` (they write `etcp-arena-app-data/mcq-extra.json`).

## Verification trail

- A monthly automation ("ESTA standards watch: E1.70 + E1.81", id `aut_25450635c001BqOmmPbTrA88dX`) checks the TSP published-standards pages and news feed on the 7th; it flags here when E1.70 or E1.81 are officially published and deactivates once both are found.
- Licensed standard texts (ANSI E1.x, ES1.7) and ETCP Candidate Handbook extracts are the owner's private copies. They are used locally for verification and are **not** included in this repository; the app paraphrases them and cites the clause.
- `research_notes/OSHA/` (local, not committed) - public-domain eCFR federal regulation text fetched via `scripts/fetch-osha-ecfr.ps1` (1910.28/.132/.140/.147/.184, 1926.501/.502/.251/.1413).
- Every data update ran a one-shot script in `scripts/archive/` that **asserted anchor claims against the source text before writing anything**. These scripts are the auditable record of how each data change was made; re-running them is safe (idempotent) but unnecessary.
- `etcp-arena-app-data/re-verification-checklist.md` - the verification ledger: 10 of 11 items closed; open items are blocked on external sources (BSR E1.70/E1.81 drafts awaiting publication; NFPA 101 code text).
- 2026-12-11: the question bank was checked against the owner's copies of 20 ANSI E1 standards and the ETCP Candidate Handbook. Verified questions carry a "Source:" section reference in their explanation; corrections and citations live in `data/mcq-fixes.json`.
- The footer shows the library check date and the next scheduled review.

## Install as an app (PWA)

Service workers do not run from `file://`. The PWA pieces are already in place (`manifest.webmanifest`, `sw.js` precaching the app shell, `theme-color`, and SVG icons; registration auto-guards so `file://` browsing stays clean). To install on a phone or tablet:

1. Publish this folder to any static HTTPS host - zero build needed. Options:
   - **GitHub Pages**: create a repository, copy the folder contents, enable Pages.
   - **Netlify / Cloudflare Pages**: drag-and-drop the folder.
   - **Local server**: `npm start` (python http.server on port 8000), installable on your LAN while running.
2. Open the site once in a browser; the service worker caches the shell (index/app/data/styles + the data payload), so every view and all 621 questions work offline afterward.
3. Use the browser's "Install app" (Chrome/Edge/Safari share sheet) to add it to the home screen.
4. Data note: offline install still uses per-browser localStorage - export your backup before moving devices.

## Content rules

1. Copyright-restricted standards (ANSI): paraphrase only, cite the instrument and paragraph.
2. US federal regulation (OSHA): public domain; short verbatim quotes with paragraph numbers are allowed.
3. Every numeric claim in scored content must trace to a verified source extract or anchor-claim check; anything unverified stays flagged (`needs_reverification: true`) and out of scored content.
