# Decisions

Why the planner is built the way it is. One line per real choice, dated, with what it was chosen over,
the reason, and what would make us look again. A replaced decision is struck through (`~~...~~`) and the
new one goes below it, so the history stays readable.

- [by 2026-05-17] We drew our own calendar (CalRender) over FullCalendar. Why: the spec allows it when FullCalendar is too heavy for 20,000+ events. Revisit if: the calendar gets hard to maintain.
- [by 2026-05-17] We use Luxon over Day.js. Why: better time zone handling for overnight events in Indianapolis time. Revisit if: file size matters more.
- [by 2026-05-17] We keep everything in the browser, with no server. Why: offline-first, no accounts, nothing uploaded. Revisit if: sign-in (DEC-2) is chosen.
- [by 2026-05-17] We compress events with LZ-String, and keep only the main fields if storage runs out. Why: the full list nears the browser's ~5 MB limit. Revisit if: storage fails for real users.
- [by 2026-05-17] When the app starts, it tries to download the event list from gencon.com if at least 6 hours have passed since its last check (`AUTO_UPDATE_MS`, checked in `App.init`; an open tab does not re-check on its own; download at index.html ~line 1473), although the spec says not to use fetch(). Why: it keeps the event list fresh without effort when it works; gencon.com usually blocks automated downloads, so the fallback is that the attendee clicks the download link on gencon.com and imports the file by hand. Revisit if: Gen Con offers an official feed, or the automatic try causes trouble (confusing messages, slow start).
- [2026-12-16] We test with Node's built-in test runner over an installed test framework. Why: the project has no package manager or build step, and nothing has to be installed. Revisit if: we need screen or browser tests.
- [2026-12-16] The tests read `Scheduler` out of `index.html` between two text markers, over changing the app to expose it or keeping a copy. Why: they test the shipped code and `index.html` stays unchanged. Revisit if: the code is split into separate files.
- [2026-12-17] The libraries are built into `index.html`, over loading them from CDNs with integrity hashes. Why: it works with no internet on the first open, nothing outside can change the code, and the spec asks for no outside references; cdn.sheetjs.com also serves its file as changeable, which could break a hash check. Cost: the file is about 1.2 MB, up from 162 KB. Revisit if: the file size causes problems, or a library needs frequent security updates.
- [2026-12-20] Save Backup shows only when there is something to save (a scheduled, favorited or friend's event), while Restore Backup always shows. Why: an empty backup could later be restored by mistake and clear a schedule. Revisit if: attendees want to back up settings alone.
- [2026-12-20] The backup tests run the app's own script in Node with a small stand-in page, over adding a browser test tool or a DOM package. Why: nothing to install, and it tests the shipped code. Revisit if: we need to test layout or real clicks.
