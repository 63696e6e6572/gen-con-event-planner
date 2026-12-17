# Technical debt: Gen Con Event Planner

Known shortcuts and loose ends in the planner, kept here so they get fixed on purpose rather than
rediscovered. Items are never removed: a fixed one moves to Done with the date and the evidence.

Last reviewed: 2026-12-13

Each item is one bold line, `- **#N [area] Title** (priority)`, followed by a short note on the problem,
why it matters and what fixed looks like.

Priorities: **P1** could lose someone's schedule or hurt them, so fix it next. **P2** will cause bugs
or slow work down. **P3** is untidy but harmless.

---

## Open: security and privacy

- **#1 [security] Three CDN libraries load with no tamper check** (P2)
  `index.html` lines 7-9 load SheetJS 0.20.3, Luxon 3.4.4 and LZ-String 1.5.0 from CDNs with no
  `integrity` attribute. A compromised CDN would run code inside users' planners, and the first open
  needs internet although the spec asks for no outside references. Done: libraries inlined into the
  file, or each tag carries an integrity hash and `crossorigin`, checked in Chrome DevTools.
  2026-12-17 (board TD-2, v0.1.10 on branch dev/td-2): built in and covered by `tests/libraries.test.mjs`
  (18 passed, 0 failed, 1 todo; seven deliberate breaks each failed). Stays open until the Chrome check
  (`UAT.md` U5, U6) is logged, as "done" above requires.

---

## Open: everything else

- **#3 [docs] Spec in CLAUDE.md disagrees with the app** (P3)
  The spec gives FullCalendar setup (the app uses its own CalRender), says Last Modified is an ISO
  timestamp (README: Excel serial date), names SheetJS `xlsx-latest` (app pins 0.20.3) and says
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
