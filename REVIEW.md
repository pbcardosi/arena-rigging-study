# Independent Review: ETCP Arena Rigging Study Aid

Reviewed: the `main` branch of github.com/pbcardosi/arena-rigging-study and the live site at pbcardosi.github.io/arena-rigging-study.
Audience: the author and the candidates or classes he shares the app with.

## Overall score: 9 / 10 (was 8 / 10 at first review)

**Update after the fix rounds:** issues 1-10 are fixed (including removing the author-only notes and the Exit item, and correcting the practice-test weighting), a printable reviewer checklist was added, the Back button now stays inside the app, `#about` links work, and a Rigger sign-off page was added (Reference > Rigger sign-off, filled in from `signoff.js`). What stands between this and a 10 is mainly the independent certified-rigger sign-off itself, plus the remaining items marked *open* below.

Original assessment:


A careful, well-sourced study aid that is clearly better than most free exam-prep tools. It matches the real exam format, its rigging numbers check out, and it is honest about what it has not verified. What keeps it from a 9 is a group of small but visible bugs, some author-only notes left on learner screens, and the missing sign-off from an independent certified rigger.

| Area | Score | Summary |
|---|---|---|
| Exam accuracy | 9 / 10 | Format, timing and domain weights match the ETCP Candidate Handbook. Chart and formula values check out. |
| Study content | 8 / 10 | Lessons for every scored sub-domain, 149 flashcards and 621 questions with cited sources. One flashcard still has a stale "needs re-verification" flag. |
| Features | 9 / 10 | Spaced repetition, missed-question review, weak-spot test, resumable exam, readiness trend, backup and offline install. |
| Code quality | 7 / 10 | No dependencies, a smoke test and an audit trail of scripts. The import handler is registered twice, and the build depends on a data folder outside the repo. |
| Polish | 7 / 10 | Clean layout, but there are duplicate titles, broken text, hard-coded counts and a debug banner. |
| Legal / licensing | 8 / 10 | Paraphrase-only policy, citations and clear disclaimers. The leftover "decrypted locally" wording was removed in this review (see below). |

## Strengths (checked against official sources)

- **The exam format is correct.** There are 165 questions (150 scored plus 15 unscored pretest) in 3 hours. The domain weights are Planning 50, Installation 60 and Maintenance & Evaluation 40, with sub-domain counts that match the ETCP Candidate Handbook outline.
- **The rigging numbers are correct.**
  - The bridle chart values agree with the leg-angle math (load ÷ number of legs ÷ sin of the angle).
  - The shackle and hook working load limits match the published Crosby charts.
  - The Formula Table and its notes are correct.
- **The study tools are strong.**
  - Flashcards use SM-2 spaced repetition.
  - Missed questions come back automatically for review.
  - There is a weak-spot test that starts with your most-missed questions.
  - A full exam can be paused and resumed, and the readiness trend tracks your progress.
  - Backup and import are safe, and the app installs to work offline.
- **It is honest.**
  - The 69% pass mark is clearly labelled as a demo value.
  - Sources are cited throughout, and the Conflicts page shows both numbers wherever sources disagree.
- **It has an audit trail.** Every data change ran a one-shot script that first checked its key claims against the source text. The smoke test (`npm test`) passes.

## Issues found

Each issue lists where it is and a suggested fix.

1. *(Fixed)* **Importing a backup runs twice.** `app.js` registers the `#backup-import` change handler twice (around lines 205 and 303). The user sees two confirm prompts and two imports.
   *Fix:* delete the second copy.
2. *(Fixed)* **Each Library entry shows the standard's title twice.**
   *Fix:* render the title once, either in the card heading or in the body, not both.
3. *(Fixed)* **Edition-status text breaks apart mid-phrase.** The status string is split on `;` and `,` into bullets, which gives fragments like "(licensed user copy" and "OSHA cross-refs incl." / "CPL 03-00-025".
   *Fix:* split only on `; ` outside parentheses, or store the status as an array.
4. *(Fixed)* **Hard-coded question counts.** The analytics page says "attempted of 500" (`app.js` around line 802), but the bank has 621 questions. The home page says "500+".
   *Fix:* use `APP_DATA.mcq.length` in both places.
5. *(Fixed)* **The Bridle chart header is wrong.** In `index.html` (around line 450), the first column is the rope size, not "Legs". The first group should also be labelled 2-leg, to match the 3-leg and 4-leg groups.
   *Fix:* change the header row to `Rope | 2-leg 60° | 45° | 30° | 3-leg …`.
6. *(Resolved: no card in the current data carries the flag)* **A flashcard is flagged but its standard is verified.** The wire rope ladder flashcard is still flagged "needs re-verification", but the Library says E1.1 was verified clause by clause.
   *Fix:* re-check the card against E1.1-2024 and clear the flag.
7. *(Fixed)* **Learner screens show author-only notes.** "Read these before writing scored questions" (Conflicts page) and "before publishing scored items" (Library) are notes for the author.
   *Fix:* move them to `instructor.html` or remove them.
8. *(Fixed: banner now only shows with `?debug=1`)* **Learners can see a red JavaScript error banner.** `index.html` line 4 installs a debug error trap that shows a red monospace banner to every user.
   *Fix:* show it only with `?debug=1`, or log to the console instead.
9. *(Fixed: removed)* **The "Exit" menu item does nothing useful in a browser.** Browsers block `window.close()`, so users only get an alert.
   *Fix:* remove the item, or hide it unless the app is running as an installed app.
10. *(Fixed)* **Smaller items** (`#about` links, the Back button and the practice-test weighting, now P 17 / I 20 / M&E 13 with Rigging Materials at 10):
    - Links to `#about` do not open the About page, because "about" is missing from the view list in the startup and `hashchange` code.
    - The back button leaves the app instead of going to the previous view, because `showView` uses `history.replaceState`. Use `pushState` (or set `location.hash`) for user navigation.
    - The 50-question practice tests over-weight Rigging Materials: 12 questions instead of about 10 for its share of the exam. Allocate the questions by sub-domain weight and round using largest remainders.
11. *(Fixed)* **README problems.**
    - `build-data.mjs` needs `../etcp-arena-app-data/`, which is not in the repo, so nobody else can rebuild the data.
    - The README exposes an internal automation ID.
    - The PWA section tells readers to "create a repository", but this repository already exists.
    *Fix:* explain that the upstream folder is private, remove the ID, and say that this repo is already published on GitHub Pages.
12. *(Resolved: the dates are correct; every commit and check was made in December 2026)* **Verification dates read December 2026.** Please confirm these dates are intended. If they should be 2025, correct them, because a future date undermines trust in the verification record.
13. *(Open: the sign-off page and a printable `reviewer-checklist.html` now exist; the review itself still needs a rigger)* **The independent review sign-off is blank.** The "Independent review sign-off" is still empty. A review by an ETCP Certified Rigger (Arena) is the biggest single step toward trust for candidates.

## Prioritised to-do list

**Must fix**
- Remove the duplicate import handler (issue 1).
- Fix the Bridle chart header (issue 5).
- Hide the debug error banner (issue 8).
- Confirm or correct the December 2026 dates (issue 12).

**Should fix**
- Replace the hard-coded question counts (issue 4).
- Fix the duplicate Library titles and broken edition-status text (issues 2 and 3).
- Clear or re-verify the wire rope ladder flashcard (issue 6).
- Move the author-only notes off learner screens (issue 7).
- Get the independent sign-off from a certified rigger (issue 13).

**Nice to have**
- Make the Exit menu item useful or remove it (issue 9).
- Fix the `#about` links, the back button and the practice-test weighting (issue 10).
- Tidy the README (issue 11).

## Copyright clean-up done in this review

- **No licensed standard texts or handbook extracts were found anywhere in the repository or its git history.** The `research_notes/` folder was never committed, so **no history purge is needed**.
- Removed the wording "decrypted locally" and the pointers "extract in research_notes" from:
  - the app data (`data.js`, `data/standards.json`), which is the text learners see in the Library;
  - the update scripts that write that text.
- Updated the README so it no longer says the extracts are in the repo. It now says they are the owner's private copies, used locally and not published.
- Bumped the service-worker cache (v48 → v49) so installed copies pick up the corrected text.
- The public-domain OSHA/eCFR references, the paraphrased lessons, the flashcards and the questions are unchanged.
- **Note:** `build-data.mjs` regenerates the data from the private upstream folder. Make the same wording change there, or a future rebuild will bring the old text back.
