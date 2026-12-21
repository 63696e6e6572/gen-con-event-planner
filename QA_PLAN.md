# QA plan

Last updated: 2026-12-18
Project size: 2

## The worst things that could go wrong, in order

1. **A schedule is lost.** Browser storage is wiped or overwritten, or a backup won't restore, right
   before or during the convention.
2. **A clash goes unflagged.** The planner says two events fit when they overlap or there isn't time
   to walk between venues, so someone misses an event they paid for.
3. **A new year's spreadsheet won't import, or imports wrong.** Times off by an hour, events missing,
   or a crash, and the planner is useless for that year.
4. **An export is wrong.** The calendar file puts events at the wrong time in Google, Apple or
   Outlook, or the printout leaves events out.

## The check command

From the project folder:

```bash
node --test tests/*.test.mjs
```

It needs Node (run with 22.23.3) and no installed packages; the app itself still needs no Node. Node
lists each test as passed or failed and ends with the totals. A test marked "todo" records a known
bug: it is listed but does not fail the run.

It covers the clash and travel-time rules in `Scheduler`, that the built-in libraries are unchanged and load nothing from outside (`tests/libraries.test.mjs`), and Save and Restore Backup (`tests/backup.test.mjs`, which runs the app's own code with a stand-in page). For everything else the human checks in
`UAT.md` are still the only proof, and every "done" says which ones ran.

## Checks, and where each stands

| Check | Status | Required before a release? | Notes |
|---|---|---|---|
| Logic tests for the core rules | partly: clash, buffer and overnight rules | yes | `tests/scheduler.test.mjs` covers worst failure 2. Date parsing in `Parser` and iCal times in `Exports` (worst failures 3-4) have no tests yet. |
| Duplicate-code scan | not yet | no | One file of about 3,400 lines; the buffer defaults already appear in 4 places. Worth adding now that the first tests exist. |
| Automated browser run of import, add, clash, export | not yet | no | Done by hand in `UAT.md` for now. Automating it needs a browser test tool, which is the owner's call. |
| Other browsers | partly | Chrome and Edge: yes | Chrome and Edge by hand (UAT). v0.1.10 also opened in Brave and Firefox (2026-12-18). Full Firefox and Safari checks are on the backlog (OPS-4). |
| Narrow screens | skipped on purpose | no | Desktop-first; a phone layout is a later choice (FEAT-2, `DISCOVERY.md`). |
| Keyboard use and contrast | not yet | no | The spec asks for keyboard navigation and readable contrast; nothing checks it yet. |
| Look at the live copy after a release | defined, run | yes | The live copy is `index.html` on GitHub's `main` branch (board OPS-2). After a release, compare its SHA-256 with the released save; checked 2026-12-18: identical to v0.1.10. |
| Human checks in `UAT.md` | partly run (v0.1.10) | U1-U4 | Logged in `UAT.md`: U2 and U6 passed, and the owner confirmed it works offline (U5, steps not reported one by one). U1 passed in Chrome on v0.1.11 (127.0.0.1), with Edge, Firefox and file:// not covered. U3 imported every event, but step 1 was not run and step 4 is blocked by a gencon.com sign-in. U4 has not been run. |
| Sign-in and data-access checks | doesn't apply yet | | Needed once there is a sign-in (DEC-2). |

## What each kind of change needs before release

| Change | Checks |
|---|---|
| Wording or docs | Read it back. |
| One view or panel | That view by hand in Chrome and Edge. |
| Scheduler, Parser, Storage, Exports | All of `UAT.md` U1-U4, and the check command above. |
| Anything touching saved data (storage keys, backup format) | U1 with a backup from the previous version restored first. |

## Test environment rules

Test with the real public Gen Con spreadsheets (they hold no private data beyond GM names already
published by Gen Con). Use a made-up schedule, not a real person's. Test in a separate browser
profile, or back up first, so testing never wipes the owner's real schedule.

## Known gaps

- No automated tests for `Parser`, `Storage`, `Exports` (apart from the backup file), alternative sessions, free windows or the screens (apart from the backup buttons).
- A travel buffer of 0 is treated as 5 or 15 (board BUG-3); its test is marked "todo".
- A v0.1.9 schedule carrying over has been run only with a test schedule on `http://127.0.0.1` (QA v1, OPS-6), not with real v0.1.9 data.
- Restore Backup was hidden when the schedule was empty, so `UAT.md` U1 failed at step 5 (TECH_DEBT #5, board BUG-7). Fixed in v0.1.11 (live since 2026-12-21, pull request #9) and covered by `tests/backup.test.mjs`; U1 then passed in Chrome (see the table above).
- Not run for v0.1.10: `UAT.md` U4 (calendar export) and U3 step 1 (a fresh download). U3 step 4 is blocked by a gencon.com sign-in.
- Firefox has only had the v0.1.10 opening check, and Safari none (board OPS-4).
