# Architecture

Last updated: 2026-12-20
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
| 2 | A schedule never leaves the browser except as a file the attendee saves. | habit | No upload code. The libraries are built into the page (v0.1.10), so it loads no outside code; the only request is the event-list download from gencon.com. |
| 3 | One file, no build step. | habit | The shipped app is `index.html`. |
| 4 | Each person sees only their own data. | doesn't apply yet | Becomes required with a sign-in (board DEC-2). |

## Building blocks

All in `index.html`; line numbers are approximate (2026-12-13; from v0.1.10 add about 29).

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
| Libraries (SheetJS, Luxon, LZ-String) | Built in between the `libraries:start` and `libraries:end` comments, lines ~7-35; listed with their hashes in `vendor/libraries.json`; written only by `scripts/inline-libraries.mjs` | Checked by `tests/libraries.test.mjs` |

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
   comparing three imported events with gencon.com (`UAT.md` U3 step 4, blocked 2026-12-17 by a sign-in).
2. The two P2 debts: ~~library tamper check~~ (done 2026-12-18); ~~Scheduler tests~~ (done 2026-12-16).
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

### TD-2: protect the planner from tampered outside code (built 2026-12-17 as v0.1.10)

**Where it fits.** TECH_DEBT #1. Before this change, `index.html` lines 7-9 loaded SheetJS 0.20.3 (cdn.sheetjs.com),
Luxon 3.4.4 and LZ-String 1.5.0 (jsDelivr) with no check. A changed copy would run inside the planner,
where it can read the saved schedule. It touches Parser (`XLSX`), Storage (`LZString`) and everything
that uses dates (`luxon`), but none of the app's own code changes.

**The two ways, compared.** Checked 2026-12-17 by downloading each file twice with `curl`.

| | Built into `index.html` (inline) | Integrity hash + `crossorigin` on the CDN tags |
|---|---|---|
| First open with no internet | Works: nothing is fetched | Fails as today: no libraries, blank planner |
| File size | 162 KB becomes about 1.2 MB (SheetJS alone is 952 KB) | Unchanged |
| A changed outside copy | Cannot reach the planner: nothing outside is loaded | Browser refuses it, and the planner does not start at all, with no message |
| Updating a library | Run one script that downloads the new version, checks its hash and replaces the block; tests show it still works | Change the address and the hash by hand |
| `file://` | No issue | Needs CORS from a page with no origin. All three servers send `Access-Control-Allow-Origin: *`, so it should work, but only a browser can prove it |
| Other risks | The page has to stay UTF-8 (SheetJS has non-ASCII text; the page already says UTF-8), and a library must never contain `<script` or `</script` (none does today) | cdn.sheetjs.com serves its file with `max-age=0, must-revalidate`, not as a fixed file. If SheetJS ever rebuilds 0.20.3, the hash stops matching and the planner breaks for everyone |
| Fits the spec and `DISCOVERY.md` | Yes: "no external file references", and it works with no internet at the convention | Only partly: outside references remain |

**Recommendation: build them in.** Cost: the file is about seven times bigger (about 1.2 MB), so
GitHub may show "view raw" instead of the code, and the change is a one-time 1 MB diff. Risk: an
update is a deliberate step rather than automatic, which is the point. It needs nothing from the owner
beyond the browser checks below.

**Reused, by name.** The `PLANNER_HTML` way of testing a broken copy from `tests/scheduler.test.mjs`.
Its file-reading moves to `tests/helpers.mjs` so that both tests share it. The library globals stay
`XLSX`, `luxon` and `LZString`, so `Parser`, `Storage` and the rest are untouched.

**New, each in one place.**
- `vendor/libraries.json`: for each library, the name, version, official address, and the SHA-384
  hash of the file as published. That is the hash I took on 2026-12-17; before recording it I will
  check it against a second source (the npm package for Luxon and LZ-String, SheetJS's own `.tgz`
  for SheetJS).
- `scripts/inline-libraries.mjs`: downloads each file and stops if the hash differs from
  `libraries.json`. It then writes the file into `index.html` as
  `<script data-library="NAME" data-version="X">...</script>`, with a one-line licence note above it.
  It is used once now and again at each library update. It is the only tool that touches those blocks.
- `tests/libraries.test.mjs`, run by the same command, `node --test tests/*.test.mjs`.
- App version v0.1.10 (from `parallel/registers/IDS.md`).

**Test cases.** All automatic, with Node only.

| # | Case | Expected |
|---|---|---|
| L1 | No outside code: no `<script src=`, no outside stylesheet, no `import(` | none found |
| L2 | Each library block appears exactly once, and its SHA-384 hash equals `libraries.json` | 3 of 3 match |
| L3 | No `<script` or `</script` text inside a block; every block between the markers (added after review) | none; all inside |
| L4 | All three blocks come before the app's own `<script>` | true |
| L5 | They work. LZ-String: compress and decompress a sample. Luxon: "07/30/2026 02:00 PM" in Indianapolis time is 18:00 UTC. SheetJS: write a small workbook and read it back | same values back |
| — | The 14 TD-1 tests still pass on the new file | 13 passed, 1 todo |

**Breaking it on purpose.** Each break is made in a temporary copy, tested with `PLANNER_HTML`.

| Break | Must fail |
|---|---|
| Change one character inside the Luxon block | L2 (hash), for Luxon only |
| Put the CDN `<script src=...>` line back | L1 |
| Put `</script>` text inside the LZ-String block | L3 |
| Remove the LZ-String block | L2 ("missing") and L5 |
| Move the SheetJS block below the app's script | L4 |
| Change a hash in a copy of `libraries.json` | L2 |
| Have the script download a changed copy (a local file in place of the address) | the script stops and `index.html` is unchanged |

**How "a tampered copy is blocked" is proven.** With the libraries built in, the browser never
fetches outside code, which L1 proves. A tampered library could only arrive through an update, and
there the script and L2 refuse any file whose hash differs from the recorded one, which the breaks
above prove.

**Results (2026-12-17, Node 22.23.3).** The three files' hashes matched a second source: SheetJS's own
`xlsx-0.20.3.tgz`, and the npm packages for Luxon (whose download matched the registry's own hash) and
LZ-String. `node --test tests/*.test.mjs`: 19 tests, 18 passed, 0 failed, 1 todo (BUG-3). On the
v0.1.9 file the new tests failed as they should (L1, L2 and L5). `index.html` grew from 162,073 to
1,197,302 bytes. Running the script a second time gave the same file (SHA-256 `d50d2571...3a6d15`).
Each break failed for its own reason:
1. One character changed in Luxon: L2 "luxon: hash differs", and L5 (Luxon no longer loads).
2. CDN tag put back: L1 "a <script src=...> tag".
3. `</script>` inside LZ-String: L2 (hash), L3 "stray text between the markers", L5.
4. LZ-String removed: L2 (not the libraries in `libraries.json`), L5 "lz-string missing".
5. SheetJS moved below the app's script: L4 "xlsx comes after the app's script".
6. A hash changed in `libraries.json`: L2 "lz-string: hash differs".
7. The script given a changed Luxon: it stopped ("hash ... does not match") and the file was unchanged.
8. (Added after review, 2026-12-17.) L3 now also checks that every block lies between the markers,
   because the script rewrites only that region. Moving the LZ-String block above the start marker
   made only L3 fail, with "lz-string is outside the library markers". Run again: 18 passed, 0 failed,
   1 todo, and `index.html` unchanged.

**Differs from the plan.**
- L3 can't see a `</script` inside a block, because the block ends there, for the browser too. It now
  checks that nothing stray is left between the markers, which catches exactly that.
- `.gitattributes` now keeps `index.html` at LF line endings, so a Windows checkout can't change the
  libraries' bytes and their hashes.
- L1's `import(` check looks only for a quoted address, because the app has the word "import (" in a
  comment.

**Browser checks for the owner** (Chrome, then Edge; test browser profile lease):
- B1 (`UAT.md` U5). With Wi-Fi off, open the new `index.html` in a fresh profile. It first shows "Auto-download blocked by
  Gencon.com policy." (the automatic download failing, expected offline). Then import a Gen Con spreadsheet from disk:
  the events load, with no other error message.
- B2 (U6). With Wi-Fi on, open it with DevTools (F12) on the Network tab and reload: nothing is requested
  from cdn.sheetjs.com or cdn.jsdelivr.net.
- B3 (U1 covers the same ground with a backup). Open it in a profile that has a v0.1.9 schedule: the same events, favorites and settings are
  still there.
- Then `UAT.md` U1 to U4, as `QA_PLAN.md` requires for changes that affect Parser and Storage.

**Browser results (2026-12-18, owner; live in pull request #6, `73143e9`).** The owner opened v0.1.10
with `events.xlsx` in Brave, Edge, Chrome and Firefox, and everything they checked worked. They also
confirmed it works with no networking or Wi-Fi. They also ran B2 (the Network tab, `UAT.md` U6) and
reported it passed, with no browser recorded: nothing was requested from cdn.sheetjs.com or
cdn.jsdelivr.net. B3 was later run by QA v1 on `http://127.0.0.1` with a test v0.1.9 schedule and
passed (board OPS-6, `UAT.md` log).

**Docs in the same change.** README "Dependencies (CDN)" and Architecture parts; `ARCHITECTURE.md`
principle 2 and the Libraries row; `QA_PLAN.md` known gaps; `DECISIONS.md` (below); TECH_DEBT #1 to
Done with the results. `CLAUDE.md` still tells you to load libraries from CDNs (TECH_DEBT #3). Dev
will propose that wording, and the owner changes it.

**DECISIONS.md entry.** "[2026-12-17] The libraries are built into `index.html`, over loading them
from CDNs with integrity hashes. Why: it works with no internet on the first open, nothing outside can
change the code, and the spec asks for no outside references. Cost: the file is about 1.2 MB. Revisit
if: the file size causes problems, or a library needs frequent security updates."

**We will not build.** A Content-Security-Policy (worth a later card; it behaves oddly on `file://`),
automatic library updates, a check of the gencon.com spreadsheet download (that is data, not code),
newer library versions (same versions, only moved), or any change to the app's own code.

### BUG-7: Restore Backup is hidden when the schedule is empty (built 2026-12-20 as v0.1.11)

**Where it fits.** TECH_DEBT #5, found by `UAT.md` U1 step 5 (QA v1, 2026-12-17). It touches the
attendee's own data, so it is planned on Opus 5.5. Version v0.1.11.

**The real code path, traced 2026-12-20 on `main` (28ef6cb).**
- `App.renderRightPanel` (~line 2970) puts `App.buildDefaultRight` (~3118) in the right panel
  whenever no event is selected. When nothing is scheduled, `buildDefaultRight` returns after the
  "Your schedule is empty" note (~3125), before the Save Backup and Restore Backup buttons (~3147).
- The right panel is empty until an event list is loaded (`<div id="right-panel">` starts empty, and
  only `App.loadData` leads to a render). So a restore can never run before an import. That matters,
  because `App.restoreUserData` drops every ID that is not in the loaded event list.
- **Why no success message stays.** `restoreUserData` (~2518) writes its message into
  `#backup-restore-msg`, then calls `App.scheduleRender`. On the next frame, `App.render` calls
  `renderRightPanel`, which rebuilds the panel and an empty `#backup-restore-msg`. So the message is
  gone almost at once. Error messages ("Invalid backup file.") stay, because that path doesn't redraw.
- `restoreUserData` replaces the schedule, favorites and friend's schedule, merges the saved settings
  into the current ones, and saves to `gencon_v1_user` through `App.persistUser`.
- Reproduced in Node on today's file (the test setup below). With 3 events loaded and an empty
  schedule, the panel had no Restore Backup. A restore of 2 scheduled, 1 favorite, 1 friend's event
  and buffers 5/30 set exactly those, in memory and in storage. After the redraw, the message was
  empty.

**Reused, by name.** `App.backupUserData` and the backup file format, unchanged. `App.triggerRestorePicker`
and `App.restoreUserData`. `App.buildDefaultRight` and `App.renderRightPanel`. The
`.backup-restore-msg` styles. The tests reuse `tests/helpers.mjs`, `PLANNER_HTML` and the built-in
libraries (so Luxon is real in the tests).

**New, each in one place.**
- `App.buildBackupSection()`, next to `buildDefaultRight`. It holds the backup buttons, their click
  wiring and the last message, and is used by both the empty and non-empty branches. Restore Backup
  always shows. Save Backup shows when there is anything to save (see below).
- `App.state.backupMsg`, holding `{ text, type }`. `restoreUserData` writes its message there, as
  well as into the page, so the redraw shows it again. It stays until the next Save or Restore click,
  or a reload.
- `loadApp()` in `tests/helpers.mjs`. It runs the app's own `<script>` from `index.html` (or
  `PLANNER_HTML`) in Node, with the built-in libraries, a small stand-in page (elements that accept
  any property; HTML kept as text), a stand-in `localStorage`, a `FileReader` that reads a test
  string, and a `setTimeout` stand-in that queues callbacks instead of running them. A test runs the
  queue when it chooses, with `runTimers()` (R9 relies on this to make two redraws before any timer
  runs). To reach `App`, it swaps the start-up line
  `document.addEventListener('DOMContentLoaded', () => App.init());` for one that hands back `App` and
  `Storage`. If that line is missing, it stops with a clear message. Nothing in `index.html` changes
  for the tests.
- `tests/backup.test.mjs`, run by the same command.

**Should Save Backup show with an empty schedule? Recommendation: only when there is something to
save** (at least one scheduled, favorited or friend's event). Risk if it always showed: an attendee
in a fresh browser could save a backup with nothing in it. Browsers usually add "(1)" to a repeated
download name rather than overwrite, but that empty file is then the newest one. Restoring it later
would clear their schedule with no warning. Cost of hiding it: settings alone (the two buffer
numbers) can't be backed up while nothing is scheduled or favorited.

**Test cases** (3 test events loaded on a convention day; a backup of 2 scheduled, 1 favorite, 1
friend's event, buffers 5 and 30):

| # | Case | Expected | Today |
|---|---|---|---|
| R1 | Empty schedule: the right panel offers Restore Backup | yes | fails |
| R2 | Empty schedule, nothing favorited: no Save Backup; then with one favorite: Save Backup | no, then yes | fails (second half) |
| R3 | One scheduled event: both buttons | yes | passes (keeps today's behaviour) |
| R4 | Restore with an empty schedule: schedule, favorites, friend's schedule and settings in memory and in `gencon_v1_user` are exactly the backup's | equal | passes (guards the restore itself) |
| R5 | After a restore and the redraw, the panel says "Restored 2 scheduled, 1 favorited, and 1 friend's events." | shown | fails |
| R6 | An invalid file: nothing changes in memory or storage, and "Invalid backup file." still shows after a redraw | unchanged, shown | fails (the message part) |
| R7 | `backupUserData` writes exactly `version, exportedAt, schedule, favorites, friendsSchedule, prefs` | same keys | passes (format unchanged) |
| R8 | Save a backup, clear the schedule, favorites and storage, restore the file: everything returns (U1 in Node) | equal | passes in memory; the button half is R1 |
| R9 | (Added after review.) Two redraws in a row, then one click on Save Backup and one on Restore Backup | each runs once | fails on `2f92a20` (2 and 2) |
| R10 | (Added after Copilot's review of PR #9.) Restore, redraw, then one click on Save Backup | the message on screen is empty | fails on `4ba092d` ("message still on screen after Save") |
| R11 | (Added after Copilot's second review of PR #9.) Two calls to `triggerRestorePicker()` | one `#backup-restore-input`, one change listener | a break that always makes a new input fails only R11 |

**Breaking it on purpose**, on copies, with `PLANNER_HTML`:

| Break | Must fail |
|---|---|
| Put the early return back in `buildDefaultRight` | R1 |
| Save Backup shown always | R2 |
| Message no longer kept in `state.backupMsg` | R5, R6 |
| `restoreUserData` no longer restores the friend's schedule | R4, R8 |
| Settings not restored | R4, R8 |
| A backup key renamed (`friendsSchedule` to `friends`) | R7 |
| Start-up line changed | the loader's "not found" message |

**Results (2026-12-20, Node 22.23.3).** On the v0.1.10 file the new tests failed where they should:
R1 "no Restore Backup button", R2 "no Save Backup with a favorite", R5 "message gone after the
redraw", R6 "error message gone after the redraw". R8 also failed, at "no Restore Backup after
clearing". After the fix, `node --test tests/*.test.mjs` gave 27 tests: 26 passed, 0 failed, 1 todo
(BUG-3), the 18 earlier ones included (save `2f92a20`). Each break failed for its own reason:
1. Early return put back: R1, R8 ("no Restore Backup"), and R2.
2. Save Backup shown always: R2 "Save Backup shown with nothing to save".
3. Message not kept in state: R5, R6 ("gone after the redraw").
4. Friend's schedule not restored: R4 "in memory", R8.
5. Settings not restored: R4 "in memory", R8.
6. Backup key renamed: R7 (the keys differ), R8.
7. Start-up line changed: all eight R tests, with "App start-up line not found"; the 18 others passed.

**After review (2026-12-20).** `buildBackupSection` first wired its buttons in a `setTimeout`, through
`document.getElementById`. Two redraws before the timer ran would add two listeners to the same
button. R9 showed it on `2f92a20`: one click ran Save Backup twice and opened the picker twice. The
buttons are now made with `document.createElement`, with their listener added straight on, with no
timer and no lookup. Result: 28 tests, 27 passed, 0 failed, 1 todo. Putting the timer back made only R9
fail (2 and 2 calls). `index.html` is now 1,198,864 bytes, SHA-256
`452557b694a898a9387d04522a46ef4ad71f9f511266c365299723e6c78ed5d2`. The stand-in page in
`tests/helpers.mjs` now runs timers on request, keeps listeners and finds built elements by id.

**Current totals (2026-12-20, save `833ab9a`).** After R10 (`ba5edcd`) and R11 (`833ab9a`), with the stand-in
page also searching `document.body`: `node --test tests/*.test.mjs` gives 30 tests (14 scheduler, 5
library, 11 backup): 29 passed, 0 failed, 1 todo (BUG-3). `index.html` is 1,199,055 bytes, SHA-256
`e425e6c9661391239bfd625707d1c3e433addfe9004e86f39ff4403ded3be361`. The earlier totals above are
kept as the record of each step.

**BUG-6 likely has the same cause.** `buildEventDetail` wires its buttons, Remove from Schedule (`#btn-remove`)
included, in a `setTimeout` through `document.getElementById` (~line 3410). The event details panel
is redrawn more than once after a click, so the same button can collect several listeners, which
would match "removed three times". Not changed here: BUG-6 is its own card.

**Differs from the plan.** R8 also fails on the old file, at the Restore Backup check it makes after
clearing; the plan said only its in-memory part would pass there. The message is set as text, never as
HTML, because an error message can quote part of the chosen file.

**Browser checks for QA v1** (planned as Chrome, then Edge; the run was Chrome only, and `UAT.md` says Edge and Firefox were not covered; test browser profile lease; QA's own test data on
`http://127.0.0.1`, as in its 2026-12-17 run). One step can't be done by QA's browser extension, which
skipped the file picker on 2026-12-17: choosing the file in the picker. QA hands the file to the
planner's restore input as before, and the owner does one real picker click (Q1, step 5).
QA's browser run was on `87e04e9`. The later fix that blanks the on-screen message when either backup
button is clicked (Copilot's review of PR #9) is covered by R10, not re-run in a browser.

- Q1 (`UAT.md` U1 as written). Import the spreadsheet, add three events, favorite one, reload, then
  Save Backup. Clear storage, reload, import the same spreadsheet. The right panel says "Your schedule
  is empty" and shows Restore Backup. Click it, choose the backup file: the three events and the
  favorite come back. Under the buttons, "Restored 3 scheduled, 1 favorited, and 0 friend's events."
  stays visible.
- Q2. Reload after Q1: the three events and the favorite are still there, and Settings shows the
  backup's buffers.
- Q3. Fresh storage, after an import: no Save Backup until one event is favorited or added.

**Docs in the same change.** `UAT.md` U1 (only if its wording no longer matches), `README.md` (where
backups are), `ARCHITECTURE.md` (this entry's results), `QA_PLAN.md` (the check command covers
backups), `DECISIONS.md` (below), TECH_DEBT #5 to Done once Q1 passes in a browser, `HANDOFF.md`.

**DECISIONS.md entry.** "[2026-12-20] Save Backup shows only when there is something to save, while
Restore Backup always shows. Why: an empty backup could later be restored by mistake and clear a
schedule. Revisit if: attendees want to back up settings alone."

**We will not build.** Any change to the backup file format (not needed: the bug is in where the
buttons appear, and in the message being redrawn away). A restore before an event list is loaded (not
reachable, see above). A warning before a restore replaces a non-empty schedule: worth its own card,
because today a restore silently replaces what is there. BUG-6 (Remove from Schedule fires three
times). A pop-up message (toast) for the restore.
