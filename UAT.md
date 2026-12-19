# Human checks

Some things only a person can judge: how a real calendar app shows the exported file, or whether a
new Gen Con spreadsheet looks right once imported. These checks cover them.

**Running a check:** test in a separate browser profile, or save a backup first, so your real schedule
is never touched. Follow the steps, then add a line to the log: the date, who checked (by role), the
browser, and pass or fail. A failure becomes an item in `TECH_DEBT.md`, and an automated test where one
is possible.

## Checks

| # | Check | Steps | When | Who (role) | Needed before |
|---|---|---|---|---|---|
| U1 | A schedule survives a reload and a backup restore | 1. Import a spreadsheet. 2. Add three events and favorite one. 3. Reload the page: the three events and the favorite are still marked. 4. Save a backup. 5. Clear the schedule (or use a fresh profile), import the same spreadsheet, restore the backup: the same events and favorite come back. | each release | owner | release |
| U2 | A travel clash is caught | 1. Set the cross-venue buffer to 15 minutes. 2. Add an event that ends at, say, 2:00 PM. 3. Try to add one at another venue starting within 15 minutes of that end: the planner warns of a clash. 4. Try one in the same venue starting 10 minutes later: no warning. | each release | owner | release |
| U3 | The newest spreadsheet imports correctly | 1. Download the latest export from gencon.com. 2. Import it. 3. The event count is roughly what Gen Con lists, with no error message. 4. Pick three events and compare day, start time and venue with the Gen Con site. | each new export | owner | using a new year's data |
| U5 | The planner works with no internet from the first open | 1. Use a fresh browser profile. 2. Turn Wi-Fi off. 3. Open `index.html`: the automatic download fails and shows "Auto-download blocked by Gencon.com policy." (expected with no internet), then offers the manual import. 4. Import a Gen Con spreadsheet from disk: the events load, with no other error message. | each release | owner | release |
| U6 | Nothing is loaded from outside | 1. With Wi-Fi on, open `index.html`. 2. Press F12, open the Network tab, reload. 3. Nothing is requested from cdn.sheetjs.com or cdn.jsdelivr.net (a request to gencon.com for the event list is expected). | each release | owner | release |
| U4 | The calendar export lands at the right times | 1. Export your schedule as iCal. 2. Import it into Google Calendar. 3. Three events show on the right day at the right Indianapolis time, including one after midnight. | each release | owner | release |

## Log

| Date | Who | Browser | Check | Result |
|---|---|---|---|---|
| 2026-12-18 | owner | Brave, Edge, Chrome, Firefox | Opened v0.1.10 with `events.xlsx` | Passed: everything they checked worked |
| 2026-12-18 | owner | not recorded | No networking or Wi-Fi (the subject of U5; its steps were not reported one by one) | Passed: it works |
| 2026-12-18 | owner | not recorded | U6: Network tab with Wi-Fi on | Passed: nothing from cdn.sheetjs.com or cdn.jsdelivr.net |

A v0.1.9 schedule carrying over (B3) was later run by QA v1 with a test schedule on `http://127.0.0.1` (below); it has not been tried with the owner's own v0.1.9 data.

2026-12-17, QA v1, Chrome (driven by the Claude extension), v0.1.10 (`index.html` SHA-256 `d50d2571...6d15`), export 2026-07-09.
**Method:** run on `http://127.0.0.1` from a scratch copy, not opened from disk. The extension
cannot open `file://` pages. This gives the planner its own storage, so the owner's saved schedule
was never opened. Data used: test data created for these checks only, cleared afterwards.

- **B3, pass.** A v0.1.9 schedule I made at the same address (3 events, 1 favorite, cross-venue
  buffer 30), opened in v0.1.10: the same 3 events, the favorite star, and buffers 5 and 30. No re-import
  needed. Not tested with the owner's own v0.1.9 data.
- **U6, pass.** Checked with the extension's request log and the page's resource list (not DevTools).
  Only outside request: `www.gencon.com/downloads/events.xlsx`, refused by the browser (CORS). Nothing
  from cdn.sheetjs.com or cdn.jsdelivr.net. On `file://` the gencon.com request may behave differently.
- **U2, pass.** Buffer 15. Anchor: Bank Heist (ESC26ND318643), Fri 9:20-10:20, The Escape Room USA.
  Dungeon Crawl (LRP26ND322731), Fri 10:30, Marriott: "Would conflict with" shown before adding, then
  "Conflict with 1 event(s)" and "2 conflicts" in the header (it warns, and still adds). Jail Break
  (ESC26ND318674), Fri 10:30, same venue: no warning.
- **U1, fail at step 5 as written.** Steps 1-3 pass: after a reload, 5 events and 2 favorites still
  marked. Step 4 pass: Save Backup gave a 346-byte file with the 5 events, 2 favorites and buffers.
  Step 5: after clearing storage and re-importing, the schedule is empty, and with an empty schedule the
  right panel shows no Save Backup or Restore Backup buttons, so the backup cannot be restored. Extra
  check, outside the written steps: after adding one event the buttons appear, and restoring the file
  brought back exactly the 5 events, 2 favorites and buffers (replacing the added one). The browser's
  file picker was skipped and the file handed to the planner's own restore input. No success message
  was visible afterwards.
- **U3, partly blocked.** Steps 2-3 pass: the 2026-07-09 export (newest on disk; Gen Con has no newer
  one in December) imported with "Showing 26,426 of 26,426 events" and no error in the page or
  console. Step 1 not run (no new download). Step 4 blocked: gencon.com event pages now redirect to
  sign-in.
- **Found on the way:** one click on Remove from Schedule in the event details panel removes the
  event three times ("Removed from schedule" shown three times), and Undo then needs three presses to
  bring it back. Seen twice.
