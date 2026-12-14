# QA plan

Last updated: 2026-12-13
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

**None yet.** The project has no automated checks today (TECH_DEBT #2). When the first logic tests
exist, one command will run them all and end with a table of results, and its exact form goes here
and in `CLAUDE.md`. No test tool is added without the owner's yes; the project has no package
manager, so the likely shape is a plain Node script, which needs nothing installed.

Until then, the human checks in `UAT.md` are the only proof, and every "done" says which ones ran.

## Checks, and where each stands

| Check | Status | Required before a release? | Notes |
|---|---|---|---|
| Logic tests for the core rules | not yet | yes, once they exist | Clash, buffer and overnight rules in `Scheduler`, date parsing in `Parser`, iCal times in `Exports`: worst failures 2-4. TECH_DEBT #2. |
| Duplicate-code scan | not yet | no | One file of about 3,400 lines; the buffer defaults already appear in 4 places. Worth adding once tests exist. |
| Automated browser run of import, add, clash, export | not yet | no | Done by hand in `UAT.md` for now. Automating it needs a browser test tool, which is the owner's call. |
| Other browsers | partly | Chrome and Edge: yes | Chrome and Edge by hand (UAT). Firefox and Safari are on the backlog (OPS-4). |
| Narrow screens | skipped on purpose | no | Desktop-first; a phone layout is a later choice (FEAT-2, `DISCOVERY.md`). |
| Keyboard use and contrast | not yet | no | The spec asks for keyboard navigation and readable contrast; nothing checks it yet. |
| Look at the live copy after a release | defined, run once | yes | The live copy is `index.html` on GitHub's `main` branch (board OPS-2). After a release, compare its SHA-256 with the released save; checked 2026-12-13: identical to v0.1.9. |
| Human checks in `UAT.md` | defined, not run yet | U1-U4 | The only proof today; a check counts as run once it has a line in the `UAT.md` log. |
| Sign-in and data-access checks | doesn't apply yet | | Needed once there is a sign-in (DEC-2). |

## What each kind of change needs before release

| Change | Checks |
|---|---|
| Wording or docs | Read it back. |
| One view or panel | That view by hand in Chrome and Edge. |
| Scheduler, Parser, Storage, Exports | All of `UAT.md` U1-U4, and the logic tests once they exist. |
| Anything touching saved data (storage keys, backup format) | U1 with a backup from the previous version restored first. |

## Test environment rules

Test with the real public Gen Con spreadsheets (they hold no private data beyond GM names already
published by Gen Con). Use a made-up schedule, not a real person's. Test in a separate browser
profile, or back up first, so testing never wipes the owner's real schedule.

## Known gaps

- No automated tests at all (TECH_DEBT #2).
- Libraries load from CDNs with no tamper check (TECH_DEBT #1).
- Firefox and Safari untested (board OPS-4).
