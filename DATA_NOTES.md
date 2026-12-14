# Export notes

What has been seen in real Gen Con exports. Counts only; the spreadsheets themselves are not in git.

## 2026 exports, checked 2026-12-13 against v0.1.9

Method: the app's own column map and parser, taken from `index.html`, run in Node with the library
versions the page loads. The page itself was not opened in a browser.

| Export | Rows | Events imported | Rejected rows | Parser warnings |
|---|---|---|---|---|
| 2026-05-17 | 25,782 | 25,782 | 0 | 0 |
| 2026-06-09 | 25,848 | 25,848 | 0 | 0 |
| 2026-07-09 | 26,426 | 26,426 | 0 | 0 |

- All three run from Wednesday 2026-07-29 09:00 to Sunday 2026-08-02 16:00, Indianapolis time (UTC-4).
- Every imported start and end, printed back in Indianapolis time, matches the spreadsheet text.
- No duplicate or blank Game IDs. 19 event types.
- Events that run past midnight: 203, 206, 211.

### Format

The header row is identical in all three: 32 columns, in the order listed in `README.md` and in
`CLAUDE.md`. Start and end are text, `MM/DD/YYYY hh:mm AM/PM`, in every row. Duration, cost, ticket
count, player counts, round numbers and Last Modified are numeric cells (Last Modified is an Excel
serial date). Rules Edition, Minimum Play Time, Room Name and Table Number mix numbers and text.
No format change between the three.

### Oddities in Gen Con's data

The planner uses End Date & Time, not Duration, to place events and find clashes.

| End minus Start compared with Duration | 05-17 | 06-09 | 07-09 |
|---|---|---|---|
| 30 minutes shorter | 60 | 60 | 63 |
| 10 minutes shorter | 0 | 0 | 6 |
| 1 hour longer | 4 | 3 | 3 |
| 70 hours longer (`ZED26ND325609`: Thu 08:00 to Sun 16:00, Duration 10 h) | 1 | 1 | 1 |

### Venues

`HIlton` (a typo in the export) is folded into `Hilton`, and `Le Meridien` into `Le Méridien`.
Rows with no Location: 3,235, 3,167, then 396 in July.

### What changes between exports

| | 05-17 to 06-09 | 06-09 to 07-09 |
|---|---|---|
| Events added | 250 | 730 |
| Events removed | 184 | 152 |
| Start time changed | 9 | 4 |
| End time changed | 9 | 12 |
| Venue changed | 66 | 2,781 |
| Room changed | 150 | 2,988 |

### Storage

The events, compressed the way the app saves them, take about 3.2 to 3.35 million characters. Browser
storage usually allows about 5 million per site, so they should fit; not tried in a browser here.
