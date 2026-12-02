# Arrows

An ordering puzzle (plan: [plan/10-arrows.md](../../plan/10-arrows.md)). The board is full of
arrows. Tap an arrow and it slides out of the board in the direction it points – but only if
nothing is in its way. Find an order that clears the whole board. Name, artwork and puzzles
are original; every puzzle is generated on the device.

## Rules

- Every arrow covers 1–6 orthogonally connected cells (straight or bent). The head is at one
  end; it points in the direction of the last segment.
- An arrow can leave when every cell on the straight line from its head to the board edge
  is free. Its body follows the head out of the board.
- Tapping a blocked arrow makes it bump into the first arrow in its way: both flash and you
  lose one of your **3 hearts**. With no hearts left the attempt fails.
- The puzzle is solved when the board is empty. There is always a solution.

## Controls

| Action                  | Effect                                                                 |
| ----------------------- | ---------------------------------------------------------------------- |
| Tap an arrow            | it leaves the board, or bumps (−1 heart). A tap counts when finger down and up are on the same arrow. |
| Keyboard                | arrow keys move the cursor, Enter / Space taps                          |
| Hint                    | highlights an arrow that can leave now (counted as a hint)              |
| Restart                 | starts the same puzzle again with 3 hearts (confirmation)              |

There is **no undo** – it would make the hearts meaningless.

After a failure the result dialog offers *Try again* (same puzzle), *New puzzle* and *Home*;
after a win *New game*, *Arrows menu* and *Home*.

Settings (*Settings → Game settings → Arrows*, or the settings button in the game's menu):
**Show what blocks an arrow** (default on) – after a bump, the cells between the arrow and the
blocking arrow light up briefly.
**Colour by direction** (default off) – every direction gets its own colour, which makes the
puzzle easier.

## Difficulties

| Difficulty | Board  | Arrows | Dependency depth | Coverage | Free at the start |
| ---------- | ------ | ------ | ---------------- | -------- | ----------------- |
| Easy       | 6×6    | 8–13   | 3–4              | ≥ 80 %   | ≤ 3               |
| Medium     | 8×8    | 14–22  | 5–6              | ≥ 82 %   | ≤ 4               |
| Hard       | 10×10  | 22–32  | 7–9              | ≥ 82 %   | ≤ 5               |
| Expert     | 12×12  | 32–52  | ≥ 8              | ≥ 80 %   | ≤ 6               |

*Dependency depth* is the length of the longest chain "A can only leave after B left".
*Free at the start* counts the arrows that can leave right away – many of them (mostly arrows
on the edge pointing straight out) make the puzzle a chore of tapping rather than a puzzle.
In tests every one of 40 seeds per difficulty hit all windows.

## Generator (`logic/generator.ts`)

The board is built in **reverse removal order**: each new arrow is placed so that its exit
ray (head → edge) crosses none of the arrows placed before it. Removing the arrows in the
reverse placement order is therefore always possible – every puzzle is solvable by
construction. Later arrows usually sit on the rays of earlier ones, which creates the
dependency chains.

1. Pick a free cell as head – in 75 % of the cases one on the way of an arrow placed before,
   so the new arrow blocks it – and a direction whose ray is free. A head on the edge pointing
   straight out (an empty ray: free from the start) is allowed only in 4 % of the cases.
   **Two heads side by side never point the same way** (`sideCells`; the cells beside a head,
   across its direction): a row of parallel arrows that all leave alike is a block of taps,
   not a puzzle. One head behind another in the same direction is fine – that is a chain.
2. Grow the body backwards: the cell behind the head fixes the last segment's direction,
   further cells follow a random walk (preferring tight spots to avoid isolated holes) and
   never enter the arrow's own ray. Lengths are weighted towards 2–4 cells.
3. Repeat until the arrow limit is reached or no arrow fits any more.
4. Fill holes: arrows grow their tails into neighbouring empty cells (up to 2 cells beyond
   the usual length), each step kept only while the board stays solvable.
5. Shuffle the arrow ids, grade the board (arrow count, depth, coverage, arrows free at the
   start) and accept it when it lies inside the difficulty windows; otherwise try the next
   candidate (up to 300, then the closest one is used).

Generation is deterministic per seed and runs in a Web Worker with a prefetch pool.

Generation time (Node via Vitest, 40 seeds per difficulty, generator version 3; Easy includes
the warm-up):

| Difficulty | Ø       | max     |
| ---------- | ------- | ------- |
| Easy       | 6 ms    | 21 ms   |
| Medium     | 6 ms    | 25 ms   |
| Hard       | 8 ms    | 29 ms   |
| Expert     | 20 ms   | 74 ms   |

## Analysis and hints (`logic/analysis.ts`, `logic/rules.ts`)

- `rayCells`, `blockerOf` – the cells in front of a head and the first arrow on them.
- `dependencies` / `dependencyDepth` – which arrows have to leave first; the longest chain
  (cycles = unsolvable, reported as `Infinity`).
- `parallelNeighbours` – pairs of heads side by side pointing the same way (always empty for
  generated puzzles and the tutorial board; checked by the tests).
- `solveOrder` – removes free arrows greedily. Removing an arrow only ever frees cells, so
  the greedy order succeeds exactly when the board is solvable.
- `tapArrow` – exit or bump (with the blocker), lives, failure, completion.
- `hintArrow` – an arrow that can leave now; among those, the one whose departure frees the
  most other arrows. Following hints always solves the puzzle.

## Shared puzzles & daily puzzle

Every puzzle follows from its seed (`seeded` in `index.ts`, generator version 3 – version 2 brought
the blocking heads and the limit of free arrows, version 3 no parallel heads side by side;
links of older versions offer a new puzzle), so after a
win the share button sends a link to **the same puzzle**: the friend's lobby offers *Play this
puzzle*, and their result dialog compares both times. The **daily puzzle** is *Medium*: the
same for everyone on the same date; the first finished attempt of the day counts towards the
daily streak. It sits in the game's menu and – unless switched off with **Daily puzzle on the
home screen** (*Settings → Game settings → Arrows*, or the settings button in the game's menu;
`components/GameSettingsPanel.vue`) – under *Today's puzzles* on the home screen. Details:
[architecture](../architecture.md#shared-puzzles-and-the-daily-puzzle-plan-19).

## Tutorial

Start it from *How to play* in the lobby or the rules dialog of the play view. A hand-made 5 ×
5 board with nine arrows.

1. E – an arrow slides out in its direction when nothing is in its way to the edge.
2. A – tap the marked free arrow.
3. A – tap a blocked arrow **on purpose**: it bumps into the one in its way.
4. E – that cost a heart (the hearts are marked); three gone end the attempt.
5. A – remove the arrow in the way.
6. A – now the blocked arrow leaves.
7. A – clear the rest; a blocked arrow is refused with a nudge here, no heart lost.
8. E – *Hint* shows an arrow that can leave now.

The marks are outlines around shaft and head; the hearts are a `control` target.

E = explanation (*Next*), A = action (waits for the move; others are refused with a nudge).

Files: `logic/tutorial.ts` (position and script), `ArrowsTutorial.vue`,
`logic/__tests__/tutorial.test.ts` (replay of every step). Shared parts:
[tutorials](../tutorials.md).

## Storage keys

| Key (prefix `riddles:`) | Content                                                                 |
| ----------------------- | ----------------------------------------------------------------------- |
| `arrows:current:v1`     | running attempt: puzzle, removed arrow ids, hearts, taps, elapsed time, hints – saved only after the first tap |
| `arrows:pool:v1`        | one prefetched puzzle per difficulty                                     |
| `arrows:settings`       | `showBlockedPath`, `colorByDirection`                                    |
| `stats:v1` → `arrows`   | per difficulty: started (first tap of every attempt), solved, best/total time |

## Files

```
src/games/arrows/
  index.ts  routes.ts  i18n.ts  settings.ts  palette.ts  pool.ts  generator.worker.ts
  ArrowsLobby.vue  ArrowsPlay.vue  ArrowsBoard.vue  ArrowsRules.vue  ArrowsSettings.vue
  logic/ types.ts  analysis.ts  rules.ts  generator.ts
  logic/__tests__/ helpers.ts  analysis.test.ts  rules.test.ts  generator.test.ts
  __tests__/ ArrowsPlay.test.ts  ArrowsLobby.test.ts  ArrowsBoard.test.ts
```
