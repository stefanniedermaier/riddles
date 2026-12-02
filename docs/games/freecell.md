# FreeCell

All cards open, free cells to park cards (plan: [plan/17-card-games.md](../../plan/17-card-games.md),
engine: [cards.md](cards.md)). Deals are our own seeded shuffles – no deal numbers of other apps.

## Rules

- 52 cards face up in 8 columns (7, 7, 7, 7, 6, 6, 6, 6); 4, 3 or 2 free cells; 4 foundations.
- Columns: build down in alternating colours; any card may go to an empty column or a free cell.
- A run moves at once when there is room: (free cells + 1) × 2^(empty columns), counted without
  the target if it is an empty column.
- *Safe automatic moves* (default on): cards no other card can still need go to the foundations.
- *Finish* appears when every column is in descending order.

## Variants

4 free cells (classic), 3 and 2 free cells – all solver-checked with *Only solvable deals*.

## Points

+10 to a foundation · −1 per move. Plus the common rules.

## Shared deals & daily deal

A won deal can be shared as a link to the same deal; the **daily deal** is *4 free cells*
(generator version 1). Its daily toggle: **Daily puzzle on the home screen** (*Settings → Game
settings → FreeCell*, or the settings button in the game's menu). See
[cards.md](cards.md#shared-deals-and-the-daily-deal).

## Tutorial

Start it from *How to play* in the lobby or the rules dialog of the play view. A short endgame:
ace to nine of every suit are on the foundations, the 16 cards ten to king are left, all face
up.

1. E – the foundations and the four free cells.
2. A – park the K♠ in a free cell (drag or tap).
3. A – the uncovered 10♥ onto its foundation.
4. A – build down in alternating colours (J♠ onto Q♥).
5. E – how many cards move at once: free cells + 1, doubled per empty column.
6. A – move a run of three into the empty column.
7. A – finish alone, or tap *Finish*.
8. E – *Undo*, *Hint* and the automatic moves to the foundations.

*Finish* appears once every column is in order – after the group move of step 6.

E = explanation (*Next*), A = action (waits for the move; others are refused with a nudge).

Files: `logic/tutorial.ts` (position and script), `FreeCellTutorial.vue`,
`logic/__tests__/tutorial.test.ts` (replay of every step). Shared parts:
[tutorials](../tutorials.md).

## Storage

`freecell:current:v1`, `freecell:pool:v1`, `freecell:settings`.
