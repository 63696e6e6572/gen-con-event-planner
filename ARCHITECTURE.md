# Architecture

Last updated: 2026-12-13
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
| Scheduler: buffers, clash rules, free windows, alternative sessions | `Scheduler`, ~974. A clash shows a warning, but the event can still be added (`App.addToSchedule`, ~2376) | No tests (TECH_DEBT #2) |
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
2. The two P2 debts: library tamper check, Scheduler tests.
3. Backlog features in the order the owner chooses.

## Feature assessments

_(none yet)_
