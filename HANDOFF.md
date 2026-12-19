# Handoff

Updated: 2026-12-18
Live version: v0.1.10, merged as pull request #6 (`73143e9`, 2026-12-18 00:06 UTC, the evening of
2026-12-17 in the owner's time zone).
Where it is live: `index.html` on the `main` branch of the public GitHub repo,
https://github.com/63696e6e6572/gen-con-event-planner/blob/main/index.html. People asking for the
planner are pointed there; they download the file and open it in a browser. There is no GitHub Pages
site. Checked 2026-12-18 against `origin/main`: 1,197,302 bytes, SHA-256
`d50d257123744ceae5b47e1f0203ca78072ae93f5b02168740e7c9258b3a6d15`. The page itself shows no version
number.

## Where things stand

The app is a single `index.html` with the features the README lists. v0.1.10 builds the three
libraries (SheetJS, Luxon, LZ-String) into that file, so it loads no outside code and works with no
internet from the first open. The app's own code is as it was in v0.1.9, used at Gen Con 2026.
Automated tests cover the clash and travel-time rules and the built-in libraries:
`node --test tests/*.test.mjs` (18 passed, 0 failed, 1 todo).

## Finished since 2026-12-16

- Automated tests for the clash and travel-time rules (board TD-1, pull request #5).
- Libraries built into the planner, v0.1.10 (board TD-2, pull request #6).

## Kit pieces added on 2026-12-16

Details in `ADOPTION-LOG.md`:

- **Save points:** `.gitignore` (secret files, dated exports, local backups).
- **Project manual:** `CLAUDE.local.md` says Size 2 and how we work.
- **Session notes:** this file, plus the `startup` and `handoff` routines.
- **Work board:** private board in the owner's Claude account, 8 cards; rules in `CLAUDE.local.md`.
- **Technical debt:** `TECH_DEBT.md` with 4 items (2 P2, 2 P3; #4 fixed in this pull request) and `tools/debt-status.mjs`.
- **Plan before building:** `ARCHITECTURE.md`, `DECISIONS.md`, `DISCOVERY.md`; feature assessments are
  shown to the owner before building.
- **Quality plan:** `QA_PLAN.md` and `UAT.md` (human checks).
- **Thread rotation:** `COORDINATOR.md`, `DEV.md`, `DATA.md`, the `rotate` and `take-over` routines.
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

The owner opened v0.1.10 with `events.xlsx` in Brave, Edge, Chrome and Firefox, and everything they
checked worked; they also confirmed it works with no networking or Wi-Fi, and that the Network-tab check
(`UAT.md` U6) passed (`UAT.md` log).

QA v1 then ran the browser checks on `http://127.0.0.1` (board OPS-6, `UAT.md` log): B3 (a v0.1.9
schedule carrying over, with a test schedule), U6 and U2 passed; U3 imported 26,426 of 26,426 events,
with its comparison against gencon.com blocked by a sign-in; U1 failed at step 5, because Restore
Backup is hidden when the schedule is empty (board BUG-7). It also found that Remove from Schedule
fires three times (board BUG-6).

Still outstanding for v0.1.10: U3 step 1 (a fresh download; there was no newer export) and step 4
(blocked), U4 (the calendar export), and U1 step 5 once BUG-7 is fixed.

## Next, in order

1. The owner picks the next card from the backlog. Known bugs waiting there: a travel buffer of 0 is
   treated as 5 or 15 (BUG-3), free time can ignore an event before 8 AM (BUG-4), Remove from Schedule
   fires three times (BUG-6), and Restore Backup is hidden when the schedule is empty (BUG-7).
2. The owner updates `CLAUDE.md`, which still says to load the libraries from CDNs.

## Blocked, and what on

- Nothing blocked.

## Unknown to this handoff

- Whether the other three people who used it at Gen Con 2026 hit problems they did not mention.
- Whether imported events match gencon.com's own pages: `UAT.md` U3 step 4 is blocked by a sign-in. The
  import itself was run in Chrome on 2026-12-17 (26,426 of 26,426 events from the 2026-07-09 export).

## Prompt for the next session

> Let's get started on the Gen Con planner: read HANDOFF.md and tell me where things stand.
