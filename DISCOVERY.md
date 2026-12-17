# Discovery

Last updated: 2026-12-16

## The problem, in one paragraph

Gen Con publishes about 24,000 events. Planning a schedule meant scrolling the official event search
and keeping a spreadsheet by hand, which makes it hard to see what fits, spot clashes and allow
travel time between venues.

## Who uses it, and what they do

- **The owner and their gaming group:** plan their own convention schedules and share them with each
  other.
- **Any Gen Con attendee who finds the tool:** plans a schedule for themselves, or shares schedules
  between friends. They don't know the owner and need to feel safe using it.
- **Device:** planning is done on a laptop or desktop; there is too much information for a phone
  today. A phone layout may come one day but is not a concern now.

## How it's done today

Before this planner: the official event search plus a personal spreadsheet. Since Gen Con 2026, the
owner has used this planner.

## How it went at Gen Con 2026

From the owner, 2026-12-16 (board DEC-1):

- **Who used it:** four people, the owner and three others in their play group, all extensively.
- **What broke:** nothing the owner is aware of. Nothing is recorded from the other three directly.
- **Phones:** not used on phones, because it is mainly an offline tool.
- **What might come next:** putting it online, on Vercel or a similar host, with a login. An idea for
  later, not a decision (board DEC-2).

## What a replacement has to do

Keep doing what the current version does (it was worth it for Gen Con 2026), and keep improving it
for the owner and anyone else who uses it.

## Success criteria

- It keeps improving without breaking what already worked at Gen Con 2026.
- A random attendee feels safe using it. Today that rests on three things: it works with no internet
  at the convention, no one needs an account to plan their own schedule, and it is one file.
- If it outgrows any of those (accounts, a server, more than one file), it grows properly: a
  deliberate decision in `DECISIONS.md`, and the safety work that comes with it.

## Who decides

The owner decides what gets built and when, through the work board.

## Answered so far

- [2026-12-13] How was a schedule planned before? Scrolling the official event search and a
  spreadsheet. (owner)
- [2026-12-13] Who will use it? The owner's gaming group, and any Gen Con attendee, for themselves
  or to share schedules between friends; mostly on a laptop. (owner)
- [2026-12-13] How will we know it's working? It already was worth it at Gen Con 2026; the goal is to
  keep improving it. (owner)
- [2026-12-13] What must stay true? Offline at the convention, no account needed, one file: these make
  it feel safe to a stranger. Outgrowing them is fine if done properly. (owner)
- [2026-12-13] Why does the app try to download the event list itself? To keep it fresh when it
  can; gencon.com usually blocks automated downloads, so the file is downloaded and imported by hand.
  (owner)
- [2026-12-16] How did Gen Con 2026 go? Four people used it extensively and nothing is known to have
  broken; see "How it went at Gen Con 2026". (owner)

## Open questions

1. Going online with a sign-in, and shared schedules: if and how (board DEC-2).
