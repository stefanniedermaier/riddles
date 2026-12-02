# Water Sort

A colour sorting puzzle (plan: [plan/15-water-sort.md](../../plan/15-water-sort.md)). Pour water
from tube to tube until every tube holds one colour. Name, artwork and levels are original;
every level is generated on the device.

## Rules

- Every tube holds up to 4 layers. *n* colours with 4 layers each fill *n* tubes; 2 tubes start empty.
- Tap a tube to pick it up, tap another tube to pour. The top run of equal layers moves over –
  as much as fits – but only onto the same colour or into an empty tube.
- Tapping a tube that cannot take the water picks it up instead (if it can be poured from),
  otherwise it shakes.
- Solved when every tube is empty or full with one colour.

## Controls

| Action   | Effect                                                                         |
| -------- | ------------------------------------------------------------------------------ |
| Tap      | pick up / pour / put down (tapping the picked-up tube again)                    |
| Keyboard | tubes are buttons: Tab moves, Enter / Space taps                                |
| Undo (↶ / Ctrl+Z) | pours the last move back (unlimited, counts as a move)                |
| Hint     | shows the next move of a solution (both tubes highlighted), *Apply* pours. Following hints walks along one solution, so hints always lead to the goal. From a dead end: "undo some moves". |
| Restart  | the same level from the start (confirmation)                                    |

Setting (*Settings → Game settings → Water Sort*, or the settings button in the game's menu):
**Show symbols** (on) – a letter on every layer, so colours never have to be told apart by hue
alone (WCAG 1.4.1); can be turned off.

## Difficulties

| Difficulty | Colours | Tubes | Solution length (solver, 15 seeds) |
| ---------- | ------- | ----- | ---------------------------------- |
| Easy       | 4       | 6     | 11–19 moves                        |
| Medium     | 6       | 8     | 20–29                              |
| Hard       | 9       | 11    | 31–42                              |
| Expert     | 12      | 14    | 39–51                              |

Tubes are laid out in up to two balanced rows (max. 7 per row).

## Generator & solver (`logic/`)

- **Generator**: shuffle 4 × *n* layers into *n* tubes, add 2 empty tubes; reject levels with a
  sorted tube or three equal layers on top of each other; keep the level only if the solver
  solves it. Deterministic per seed, a few milliseconds even for Expert – no worker or pool.
- **Solver**: depth-first search over canonical states (tube order ignored) with move ordering
  (completing a tube first) and pruning (one-colour tube into an empty tube, more than one
  empty target). Node budget 150 000.

## Shared puzzles & daily puzzle

Every puzzle follows from its seed (`seeded` in `index.ts`, generator version 1), so after a
win the share button sends a link to **the same puzzle**: the friend's lobby offers *Play this
puzzle*, and their result dialog compares both times. The **daily puzzle** is *Medium*: the
same for everyone on the same date; the first finished attempt of the day counts towards the
daily streak. It sits in the game's menu and – unless switched off with **Daily puzzle on the
home screen** (*Settings → Game settings → Water Sort*, or the settings button in the game's
menu; `components/GameSettingsPanel.vue`) – under *Today's puzzles* on the home screen.
Details: [architecture](../architecture.md#shared-puzzles-and-the-daily-puzzle-plan-19).

## Tutorial

Start it from *How to play* in the lobby or the rules dialog of the play view. Three colours in
five tubes, one of them empty.

1. E – in the end every tube holds one colour or nothing.
2. A – pour tube 1 onto tube 4: both blue layers go over together.
3. A – pour the green of tube 1 into the empty tube 5.
4. E – water only goes onto the same colour or into an empty tube, and only as much as fits.
5. A – sort the rest (free play; *Undo* and *Hint* work).
6. E – real games have 4–12 colours and two empty tubes.

E = explanation (*Next*), A = action (waits for the move; others are refused with a nudge).

Files: `logic/tutorial.ts` (position and script), `WaterSortTutorial.vue`,
`logic/__tests__/tutorial.test.ts` (replay of every step). Shared parts:
[tutorials](../tutorials.md).

## Storage

| Key                     | Content                                                        |
| ----------------------- | -------------------------------------------------------------- |
| `watersort:current:v1`  | level, tubes, move history, moves, time, hints – saved after the first action |
| `watersort:settings`    | *Show symbols*                                                  |
