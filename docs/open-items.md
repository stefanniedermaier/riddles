# Open items

What is still open from the [implementation plans](../plan/README.md) (an archive since v0.20.2),
collected in one place and checked against the code. Each item names the plan it comes from.
Items can move to GitHub issues later; until then this file is the list.

## For the owner (outside the code)

| Item | Source |
| ---- | ------ |
| Search Console: submit `sitemap.xml` and request indexing of home and game pages for the domain `riddles.niedermaier.bayern` (moved there in v0.19.0). Bing Webmaster Tools can import the Google property (also feeds DuckDuckGo and Ecosia). | Plan 21, 5.1 |
| Check link previews in WhatsApp, Signal, Telegram, Slack and Mastodon, with a challenge link and the app link. | Plan 21, 5.2 |
| Rich results test and Schema validator for home and two game pages. | Plan 21, 5.3 |
| After 4–8 weeks in the Search Console: impressions per page and queries; adjust descriptions and taglines. | Plan 21, 5.4 |
| Crates: check the name in TMview / DPMA (classes 9, 28, 41) before a wider release – "Crates" is a descriptive word, and there is an app called "Crates!". | Plan 29 |
| GitHub repository description and topics with the game names and "offline puzzle games PWA". | Plan 21, 6.1 |

## Checks on real devices

| Item | Source |
| ---- | ------ |
| Cave Flyer: performance on a low-end Android phone. | Plan 26 |
| Crates: swipe feel and step speed on a real phone; are Hard and Expert rooms hard enough (rating bands)? | Plan 29 |
| Crates *Way out*: does the tunnel mouth read as the exit on a phone, and are the rooms (many crates on Medium and up) fun rather than busy? | Plan 29 |
| Tilt Maze: tuning on a real phone (tilt feel, speed, how hard the traps of v0.20.1 are). The debug page for tuning (§12 step 1) and HTTPS for the dev server (`@vitejs/plugin-basic-ssl`) were not built; device tests run on a deployed version. | Plan 27 |

## Code

| Item | Notes | Source |
| ---- | ----- | ------ |
| Card games: own play session for `CardGameView.vue` (≈ 860 lines), with moves replayed from a seed. | A separate step; the puzzle games share `usePuzzleSession`. | Plan 20, 6.3 |
| Mines: move the hint code out of `MinesPlay.vue`. | | Plan 20, 6.3 |
| Background motifs per game instead of all in `GameBackdrop.vue`. | Pure CSS, ≈ 140 lines – low priority. | Plan 20, 6.5 |
| ESLint rule for the import order. | Needs a new dev dependency (`eslint-plugin-import-x` or `perfectionist`) and makes lint slower – decide first. | Plan 20, 5.2 |
| Tutorials: a test per family (puzzle, cards, arcade) that plays a whole tutorial view and checks that the save slot, the statistics and the daily results are unchanged. | Today the engine and every script have unit tests (with a replay), the views none. | Plan 28, §8 |
| Tutorials: e2e runs for the card and arcade families (keyboard only). | `e2e/tutorial.spec.ts` covers the offer, the coach (axe) and Arrows' first steps. | Plan 28, §8 |
| Load the texts per game instead of all in the start chunk. | Done in part: only the active language is loaded since then. A split per game only if the start budget gets tight. | Plan 20, 4.10 |

## Features and ideas

| Item | Source |
| ---- | ------ |
| Shared puzzles: compare more than the time in the link (moves, mistakes, hints used – already recorded). | Plan 19 |
| Shared puzzles: a QR code in the share dialog, for playing side by side. | Plan 19 |
| Cave Flyer: the lobby art shows only the grotto, none of the biomes. | Plan 26 |
| Mines: limit *Undo move* after a mine hit (e.g. 3 per board)? Today unlimited but counted – revisit after playtesting. | Plan 13 |
| Mines: pinch zoom for larger boards (e.g. a 16 × 30 "Classic" on tablets) – only if asked. Hexagonal or wrap-around variants are out of scope. | Plan 13 |

## Postponed on purpose

| Idea | When to revisit | Source |
| ---- | --------------- | ------ |
| Games as workspace packages (option B). | Only if games should be versioned or published on their own. | Plan 11 |
| External games from a URL (plugins, option C). | Only with an iframe sandbox and a small SDK, and a concrete external game. Open: any URL or a curated catalogue? May external games use the Riddles look? | Plan 11 |

## No longer open

Listed as open in the plans but settled since:

- Plan 21, Q1–Q5: Search Console verified by meta tag, own domain (v0.19.0) with its own
  `robots.txt`, German pages (phase 7), Stars under `/stars/`.
- Plan 21, 7.3 (keep the page when switching the language): dropped on purpose – it would need
  a reload.
- Plan 26: the generator version for Cave Flyer came with plan 19.
