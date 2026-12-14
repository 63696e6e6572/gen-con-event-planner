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
| U4 | The calendar export lands at the right times | 1. Export your schedule as iCal. 2. Import it into Google Calendar. 3. Three events show on the right day at the right Indianapolis time, including one after midnight. | each release | owner | release |

## Log

_(nothing yet)_
