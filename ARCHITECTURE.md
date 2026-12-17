# Architecture

Last updated: 2026-12-16
Project size: 2

## What it is, in two sentences

A single offline web page (`index.html`) where a Gen Con attendee imports the official event
spreadsheet, filters about 24,000 events and builds a schedule that flags clashes, including travel time between
venues. The schedule stays in that browser and leaves only as files the attendee exports (CSV, iCal,
print, backup).

## Principles

| # | Principle | Status | Held by / why not yet |
|---|---|---|---|
| 1 | Each rule has one home; nothing is copied. | habit | Clash math lives only in `Scheduler`. The default buffers (5 and 15 minutes) are written in 4 places. |
| 2 | A schedule never leaves the browser except as a file the attendee saves. | habit | No upload code. At startup the page loads three libraries (SheetJS, Luxon, LZ-String) from CDNs, which sends no user data; the only data request is the event-list download from gencon.com. |
| 3 | One file, no build step. | habit | The shipped app is `index.html`. |
| 4 | Each person sees only their own data. | doesn't apply yet | Becomes required with a sign-in (board DEC-2). |

## Building blocks

All in `index.html`; line numbers are approximate (2026-12-13).

| Area | Its one home | What's still open |
|---|---|---|
| Settings: time zone, storage keys, column map | Section 1, line ~683 | |
| Parser: spreadsheet to events, venue names | `Parser`, ~763 | Checking the 2026 exports (board OPS-3) |
| Storage: browser storage, compression, quota fallback | `Storage`, ~895 | |
| Scheduler: buffers, clash rules, free windows, alternative sessions | `Scheduler`, ~974. A clash shows a warning, but the event can still be added (`App.addToSchedule`, ~2376) | Clash and buffer rules tested in `tests/scheduler.test.mjs`; alternative sessions and free windows are not |
| Recommendations: scoring | `Recs`, ~1038 | |
| Exports: CSV, iCal, print, backup file | `Exports`, ~1094; `exportCSV` and `exportICS` are attached at ~3421 | No separate Google Sheets CSV, although the README lists one (TECH_DEBT #3) |
| Calendar drawing | `CalRender`, ~1193 | |
| App: state, auto-update, import, filters, views, backup | `App`, ~1398 | |
| Styles | lines 10-485 | |
| Libraries (SheetJS, Luxon, LZ-String) | CDN, lines 7-9 | No tamper check (TECH_DEBT #1) |

## The data

- **Events:** public data from Gen Con's spreadsheet. Stored compressed under `gencon_v1_events`,
  with `gencon_v1_meta` noting when they were last updated and checked. Updated by a re-import or the
  automatic download.
- **The attendee's own data** (`gencon_v1_user`, version 1): scheduled event IDs, favorites, a
  friend's schedule and buffer settings. Only in that browser. Friend's-schedule entries are added and
  removed one event at a time from the event details panel (`App.toggleFriendsSchedule`, ~2426), and
  also come back with a restored backup. The data leaves the browser as a backup file
  (`App.backupUserData`) and comes back by restoring one (`App.restoreUserData`), which drops IDs that
  are not in the current event list; a normal page load keeps every saved ID.

## What we will not build (yet)

- Sign-in, accounts or server storage, until decision DEC-2 (this makes the project size 3).
- Payments.
- A phone layout (backlog FEAT-2).

## Phased plan

1. ~~Make sure what's live is known and works (board OPS-1 to OPS-3, DEC-1).~~ Done 2026-12-16, apart from
   the import check in a real browser (`UAT.md` U3).
2. The two P2 debts: library tamper check; ~~Scheduler tests~~ (done 2026-12-16).
3. Backlog features in the order the owner chooses.

## Feature assessments

### TD-1: automated tests for the clash and travel-time rules (built 2026-12-16)

**Where it fits.** TECH_DEBT #2 and the first row of `QA_PLAN.md`. It adds tests only: `index.html`
and the rules do not change.

**Reused, by name.** `Scheduler.bufferMs`, `Scheduler.conflicts`, `Scheduler.getConflicts` and
`Scheduler.canAdd`, read out of `index.html` itself. The 5 and 15 minute defaults are those of
`Storage.defaultUser`. `UAT.md` U2 stays as the check of what the attendee sees on screen.

**New.** One tracked file, `tests/scheduler.test.mjs`, run from the project folder with
`node --test tests/*.test.mjs`. It uses Node's built-in test runner and `node:vm`, with no
`package.json` and no installed packages (this computer has Node 22.23.3). The app is still built and
used without Node.

- A small loader in that file takes the text from `const Scheduler = {` up to the "SECTION 5" comment
  and runs it. It fails with a clear message if either marker is gone. It reads `../index.html` unless
  `PLANNER_HTML` names another file, which lets us test a broken copy.
- Times are written as Indianapolis convention times (UTC-4), so no date library is needed.

**Test cases.** Buffers are 5 (same venue) and 15 (different venues) unless stated. ICC and JW are
two venues.

| # | Case | Expected |
|---|---|---|
| 1 | Spec example: A ends 2:00 PM at ICC, B starts 2:10 PM at JW. Tried in both orders | clash |
| 2 | Different venues, gap of 14 minutes, then exactly 15 | clash, then no clash |
| 3 | Same venue, other room: B starts 2:10, 2:05, then 2:04 | no clash, no clash, clash |
| 4 | Times overlap in one venue; one event wholly inside another | clash |
| 5 | Buffer set to 30, different venues, gap of 20 | clash (no clash at 15) |
| 6 | A runs 11 PM to 3 AM; B runs 1 to 2 AM that night | clash |
| 7 | Same A; B at another venue starts 3:14 AM, then 3:15 AM | clash, then no clash |
| 8 | Same A; B before it at another venue ends 10:46 PM, then 10:45 PM | clash, then no clash |
| 9 | Same A; B at 1 AM on the following night | no clash |
| 10 | Venue blank on both events, gap of 10 | clash (treated as different venues) |
| 11 | An event against itself | no clash |
| 12 | `getConflicts` and `canAdd` with a mixed list, then an empty one | only the clashing events, in list order, and false; then none and true |
| 13 | No buffer settings saved (`{}`) | 5 and 15 are used |
| 14 | Same venue buffer set to 0; different venue buffer set to 0 (back-to-back events) | no clash. **Marked "todo": fails today** |

**The buffer of 0.** The settings screen accepts 0 to 60 (`min="0"`), but `App.saveSettings` and
`Scheduler.bufferMs` both use `|| 5` and `|| 15`, so 0 becomes 5 or 15. Checked by running `bufferMs`
with 0: it returned 5 and 15. The error is on the cautious side (an extra warning, never a missed
clash). Case 14 states what should happen and is marked "todo", so the run lists it without failing.
Fixing it is separate work; the tests cover `bufferMs` only, not the settings screen.

**Breaking the code on purpose.** Each break is made in a temporary copy of `index.html`, never the
real one, and tested with `PLANNER_HTML`. It counts only if the named cases fail on their expected
result, not on a load error.

| Break | Cases that must fail |
|---|---|
| Buffer always 0 | 1, 2 |
| Same-venue and different-venue buffers swapped | 1, 3 |
| `<` and `>` become `<=` and `>=` | 2, 3, 7, 8 |
| Only the first half of the overlap test is kept | 9 |
| Only the time of day is compared, ignoring the date | 6 or 9 |
| Blank venues count as the same venue | 10 |
| Self-check removed | 11 |
| `canAdd` always true | 12 |
| `Scheduler` renamed | the loader's "not found" message |

**Docs changed with the build.** The command is in `QA_PLAN.md` (it is not in `CLAUDE.md`); "No tests" came
out of the building-blocks table; the choices above are in `DECISIONS.md`; TECH_DEBT #2 moved to Done
with the results. `QA_PLAN.md` asked for a table of results: Node's own pass/fail list and totals
serve, and the wording there says so.

**Results (2026-12-16, Node 22.23.3).** 14 tests: 13 passed, 0 failed, 1 todo (case 14, board BUG-3).
Each of the nine breaks made the run fail, with every case listed for it among the failures: buffer
always 0 (1, 2, 3, 5, 7, 8, 10, 12, 13); buffers swapped (1, 2, 3, 5, 7, 8, 10, 12, 13); `<=` and
`>=` (2, 3, 7, 8, 13); first half only (2, 3, 5, 7, 8, 9, 12, 13); time of day only (6, 7, 8); blank
venues the same (10); no self-check (11); `canAdd` always true (12); `Scheduler` renamed (the "not
found" message).

**We will not build.** Tests for `Parser`, `Exports`, `Storage`, alternative sessions or free
windows; browser or screen tests; automation to run tests on GitHub; any change to the rules.
