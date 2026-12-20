# Technical debt: Gen Con Event Planner

Known shortcuts and loose ends in the planner, kept here so they get fixed on purpose rather than
rediscovered. Items are never removed: a fixed one moves to Done with the date and the evidence.

Last reviewed: 2026-12-18

Each item is one bold line, `- **#N [area] Title** (priority)`, followed by a short note on the problem,
why it matters and what fixed looks like.

Priorities: **P1** could lose someone's schedule or hurt them, so fix it next. **P2** will cause bugs
or slow work down. **P3** is untidy but harmless.

---

## Open: security and privacy

_(none)_

---

## Open: everything else

- **#5 [backup] Restore Backup is hidden when the schedule is empty** (P2)
  `buildDefaultRight` in `index.html` returns early when nothing is scheduled, before the backup
  buttons are added. So in a new browser, or after clearing data, a backup can't be restored until
  some event is added first. Found 2026-12-17 by `UAT.md` U1 step 5 (board BUG-7). Done: Restore Backup
  shows with an empty schedule, U1 passes as written, and an automated test covers it if one can.
  2026-12-20 (v0.1.11 on branch `dev/bug-7`): fixed and covered by `tests/backup.test.mjs` (after review,
  save `833ab9a`: 30 tests, 29 passed, 0 failed, 1 todo; every deliberate break failed for its own reason). The success message after a restore also
  stays now. QA v1's browser checks passed in Chrome (87e04e9). Stays open until v0.1.11 is merged and live.
- **#6 [schedule] One click on Remove from Schedule removes the event three times** (P2)
  In the event details panel, one click shows three messages, and Undo then needs three presses. The
  likely cause is the panel's buttons being wired again on each redraw. Found 2026-12-17 during the
  same checks (board BUG-6). Done: one click does one thing for every button in the panel, one Undo
  reverses it, and an automated test covers it if one can.
- **#3 [docs] Spec in CLAUDE.md disagrees with the app** (P3)
  The spec gives FullCalendar setup (the app uses its own CalRender), says Last Modified is an ISO
  timestamp (README: Excel serial date), names SheetJS `xlsx-latest` (the app has 0.20.3 built in), still says to load libraries from CDNs, resets and stores data under `gencon_scheduler_v1` (the app uses `gencon_v1_user`, `gencon_v1_events` and `gencon_v1_meta`) and says
  "Initial Build Specification". It also says never to use `fetch()`, though the app deliberately
  tries an automatic download (see `DECISIONS.md`). The README also lists a separate "Google Sheets CSV" export that the app does not have,
  and says conflict detection "prevents" overlaps, while the app warns and still allows the add. Claude
  may follow the wrong one. Done: the spec and README match the app.

---

## Done

- **#4 [repo] .claude/settings.local.json is saved in git** (P3)
  A per-computer permissions file, tracked since v0.0.2. Fixed 2026-12-13 in pull request #1: removed
  from git with `git rm --cached`, listed in `.gitignore`; `git check-ignore` confirms it and the file
  is still on disk.
- **#2 [testing] No automated tests for clash and travel-buffer logic** (P2)
  A bug in the Scheduler gives someone an impossible schedule without warning. Fixed 2026-12-16 (board
  TD-1): `tests/scheduler.test.mjs`, run with `node --test tests/*.test.mjs`, covers the spec's
  example, overnight events and a same-venue move against the code in `index.html`. 13 passed, 0
  failed, 1 todo (board BUG-3); nine deliberate breaks each made it fail.
- **#1 [security] Three CDN libraries load with no tamper check** (P2)
  A compromised CDN would have run code inside users' planners, and the first open needed internet.
  Fixed 2026-12-18 (board TD-2, v0.1.10): the three libraries are built into `index.html`. Proof:
  `node --test tests/*.test.mjs` gave 18 passed, 0 failed, 1 todo, and the deliberate breaks each
  made it fail; merged as `73143e9` (pull request #6); the live file's SHA-256 is
  `d50d257123744ceae5b47e1f0203ca78072ae93f5b02168740e7c9258b3a6d15`; the owner opened v0.1.10 with
  `events.xlsx` in Brave, Edge, Chrome and Firefox, everything they checked worked, and they confirmed
  it works with no networking or Wi-Fi. The owner also ran the Network-tab check in DevTools (`UAT.md`
  U6, which the original "done" line asked for) and reported it passed on 2026-12-18 (browser not
  recorded): nothing was requested from cdn.sheetjs.com or cdn.jsdelivr.net. A v0.1.9 schedule carrying over
  was later run by QA v1 with a test schedule on `http://127.0.0.1` and passed (board OPS-6, `UAT.md` log).
