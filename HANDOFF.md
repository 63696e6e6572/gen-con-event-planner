# Handoff

Updated: 2026-12-21
Live version: v0.1.11, merged as pull request #9 (`5fde04a`, 2026-12-21).
Where it is live: `index.html` on the `main` branch of the public GitHub repo,
https://github.com/63696e6e6572/gen-con-event-planner/blob/main/index.html. People asking for the
planner are pointed there; they download the file and open it in a browser. There is no GitHub Pages
site. Checked 2026-12-21 against GitHub's `main`: 1,199,055 bytes, SHA-256
`e425e6c9661391239bfd625707d1c3e433addfe9004e86f39ff4403ded3be361`. The page itself shows no version
number.

## Where things stand

The app is a single `index.html` with the features the README lists. Since v0.1.10 the three libraries
(SheetJS, Luxon, LZ-String) are built into that file, so it loads no outside code and works with no
internet from the first open. v0.1.11 shows Restore Backup even when the schedule is empty, and keeps
the message after a restore on screen. Automated tests cover the clash and travel-time rules, the
built-in libraries and the backup buttons: `node --test tests/*.test.mjs` (30 tests: 29 passed,
0 failed, 1 todo, the known BUG-3).

## Finished since 2026-12-16

- Automated tests for the clash and travel-time rules (board TD-1, pull request #5).
- Libraries built into the planner, v0.1.10 (board TD-2, pull request #6).
- Browser checks for v0.1.10 by QA v1 (board OPS-6, pull requests #7 and #8).
- Restore Backup shown when the schedule is empty, v0.1.11 (board BUG-7, pull request #9).

## Kit pieces added on 2026-12-16

Details in `ADOPTION-LOG.md`:

- **Save points:** `.gitignore` (secret files, dated exports, local backups).
- **Project manual:** `CLAUDE.local.md` says Size 2 and how we work.
- **Session notes:** this file, plus the `startup` and `handoff` routines.
- **Work board:** private board in the owner's Claude account, 8 cards; rules in `CLAUDE.local.md`.
- **Technical debt:** `TECH_DEBT.md` (started with 4 items; #4 fixed in pull request #1) and `tools/debt-status.mjs`. It now has 6: #3 and #6 open, #1, #2, #4 and #5 done.
- **Plan before building:** `ARCHITECTURE.md`, `DECISIONS.md`, `DISCOVERY.md`; feature assessments are
  shown to the owner before building.
- **Quality plan:** `QA_PLAN.md` and `UAT.md` (human checks).
- **Thread rotation:** `COORDINATOR.md`, `DEV.md`, `DATA.md`, the `rotate` and `take-over` routines.
  A QA role (`QA.md`) was added on 2026-12-17 to run the browser checks.
- **Parallel workstreams:** thread rules in `CLAUDE.local.md`, `parallel/registers/`, `coordinator-manual.md`.
- Not added: **security** (doesn't fit yet: no keys, paid services or other people's details; offer it
  when sign-in arrives) and **second opinions from other AI platforms** (declined: the owner uses
  automatic GitHub Copilot reviews).

## Saved but not live yet

- Nothing in the app.
- The kit's own files (rules in `CLAUDE.local.md`, charters, routines, scripts, board files, registers)
  stay on this computer only: the kit's licence forbids publishing them and the repo is public. Their
  full history is on the local branch `kit-history`, which must never be pushed.

## Shipped but not checked by a person yet

- v0.1.11's last review fixes (the message clears when a backup button is clicked; test-only
  changes) are covered by automated tests, not re-run in a browser. QA's run was on `87e04e9`.
- v0.1.11 was checked in Chrome only, not Edge or Firefox, and not opened from `file://`.
- `UAT.md` U4 (the calendar export) has not been run since the libraries were built in.
- `UAT.md` U3 step 1 (a fresh download: there is no newer export in December) and step 4 (comparing
  with gencon.com: blocked by a sign-in).

## Next, in order

1. The owner picks the next card from the backlog. Known bugs waiting there: a travel buffer of 0 is
   treated as 5 or 15 (BUG-3), free time can ignore an event before 8 AM (BUG-4), an offline open says
   "blocked by Gencon.com policy" (BUG-5), Remove from Schedule fires three times (BUG-6, likely the
   same cause BUG-7 fixed for the backup buttons), and a restore replaces the schedule without warning
   (BUG-8).
2. The owner updates `CLAUDE.md`, which still says to load the libraries from CDNs (`TECH_DEBT.md` #3).

## Blocked, and what on

- Nothing blocked.

## Unknown to this handoff

- Whether the other three people who used it at Gen Con 2026 hit problems they did not mention.
- Whether imported events match gencon.com's own pages: `UAT.md` U3 step 4 is blocked by a sign-in. The
  import itself was run in Chrome on 2026-12-17 (26,426 of 26,426 events from the 2026-07-09 export).

## Prompt for the next session

> Let's get started on the Gen Con planner: read HANDOFF.md and tell me where things stand.
