# Handoff

Updated: 2026-12-16
Live version: v0.1.9 (save `3f17a84`, 2026-05-17) is the last app change.
Where it is live: `index.html` on the `main` branch of the public GitHub repo,
https://github.com/63696e6e6572/gen-con-event-planner/blob/main/index.html. People asking for the
planner are pointed there; they download the file and open it in a browser. There is no GitHub Pages
site. Checked 2026-12-13: the file on GitHub is byte-for-byte the v0.1.9 file (same SHA-256 as
`3f17a84`). The page itself shows no version number.

## Where things stand

The app is a single `index.html` with the features the README lists. Its last change was v0.1.9 on
2026-05-17, before Gen Con 2026. Today's session changed no app code: it added the Build It Right
kit's process pieces, so the project now has a manual with its size, session notes, a work board, a
debt list, an architecture map, a quality plan, and three rotating roles (Coordinator, Dev, Data)
that can work side by side.

## Finished this session

Kit pieces added (details in `ADOPTION-LOG.md`):

- **Save points:** `.gitignore` (secret files, dated exports, local backups).
- **Project manual:** `CLAUDE.local.md` says Size 2 and how we work.
- **Session notes:** this file, plus the `startup` and `handoff` routines.
- **Work board:** private board in the owner's Claude account, 8 cards; rules in `CLAUDE.local.md`.
- **Technical debt:** `TECH_DEBT.md` with 4 items (2 P2, 2 P3; #4 fixed in this pull request) and `tools/debt-status.mjs`.
- **Plan before building:** `ARCHITECTURE.md`, `DECISIONS.md`, `DISCOVERY.md`; feature assessments are
  shown to the owner before building.
- **Quality plan:** `QA_PLAN.md` and `UAT.md` (four human checks); no check command exists yet.
- **Thread rotation:** `COORDINATOR.md`, `DEV.md`, `DATA.md`, the `rotate` and `take-over` routines.
- **Parallel workstreams:** thread rules in `CLAUDE.local.md`, `parallel/registers/`, `coordinator-manual.md`.
- Not added: **security** (doesn't fit yet: no keys, paid services or other people's details; offer it
  when sign-in arrives) and **second opinions from other AI platforms** (declined: the owner uses
  automatic GitHub Copilot reviews).

## Saved but not live yet

- The project docs (this file, `ARCHITECTURE.md`, `DECISIONS.md`, `DISCOVERY.md`, `QA_PLAN.md`, `UAT.md`,
  `TECH_DEBT.md`, `.gitignore`) reached GitHub in pull request #1 (board OPS-1). The app itself is
  unchanged.
- The kit's own files (rules in `CLAUDE.local.md`, charters, routines, scripts, board files, registers)
  stay on this computer only: the kit's licence forbids publishing them and the repo is public. Their
  full history is on the local branch `kit-history`, which must never be pushed.

## Shipped but not checked by a person yet

- Nothing new. Whether v0.1.9 was tried after its change is not recorded.
- The work board was published but the owner has not yet said what they see at the top of To do.

## Next, in order

1. ~~Get the docs pull request to a clean Copilot review, then the owner merges it (OPS-1).~~ Done 2026-12-13.
2. ~~Record where the app is live and check it is v0.1.9 (OPS-2).~~ Done 2026-12-13.
3. ~~Data: check the May, June and July 2026 exports import cleanly (OPS-3).~~ Done 2026-12-13, see
   `DATA_NOTES.md`.
4. ~~Notes on how Gen Con 2026 went (DEC-1).~~ Done 2026-12-16, see `DISCOVERY.md`.
5. The owner picks the next card from the backlog. Coordinator v1 and Data v1 have started; Dev v1
   starts with the first card that changes the app.

## Blocked, and what on

- Nothing blocked.

## Unknown to this handoff

- Whether the other three people who used it at Gen Con 2026 hit problems they did not mention.
- How the 2026 exports look and save in a real browser (`UAT.md` U3 has not been run).

## Prompt for the next session

> Let's get started on the Gen Con planner: read HANDOFF.md and tell me where things stand.
