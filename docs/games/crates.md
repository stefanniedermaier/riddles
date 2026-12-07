# Crates

A crate-pushing puzzle in a mine (plan: [plan/29-crates.md](../../plan/29-crates.md)). The
miner pushes ore crates onto the loading platforms – one crate at a time, never pulling. Name,
artwork and rooms are original; every room is generated on the device.

## Rules

- The room is a grid of rock and floor. Some floor cells are loading platforms; there are as
  many crates as platforms.
- The miner walks one step left, up, right or down onto free floor. Walking into a crate pushes
  it one step on – but only if the cell behind it is free floor (no rock, no second crate).
- Crates are never pulled. A crate pushed into a corner, or against a wall with no platform
  along it, can never reach a platform again.
- Solved when every crate stands on a platform (its lantern lights up).

## Controls

| Action        | Effect                                                                  |
| ------------- | ----------------------------------------------------------------------- |
| Swipe         | one step (a push if a crate is in the way); holding repeats the step     |
| Arrow keys / WASD | one step                                                            |
| Tap floor     | the miner walks there on the shortest way, without pushing anything      |
| Tap a crate next to the miner | pushes it one step away from the miner                   |
| Tap a crate, then a platform (or floor) | the fewest pushes of this one crate that bring it there, the other crates stay put (`logic/cratePath.ts`); otherwise "cannot be pushed there in one go" |
| Undo (↶ / Z / Ctrl+Z) | takes back one step (unlimited; counted apart, not as a move)    |
| Undo push (X) | takes back the last push and the walk after it                          |
| Hint (H)      | footprints to the next push and an arrow on the crate; *Apply* walks and pushes. From a dead end: "No way out from here" with *Undo to a solvable position* |
| L             | reads the miner's row (screen readers)                                  |
| Restart (R)   | the same room from the start (confirmation)                             |

Settings (*Settings → Game settings → Crates*, or the settings button in the game's menu):

- **Show stuck crates** – *Easy & Medium* (default), *Always*, *Never*. A crate that can never
  reach a platform again tilts, darkens and gathers dust – in the room's own look, no overlay.
- **Arrow buttons** (off) – a direction pad below the room, as an alternative to swiping.
- **Walking speed** – *Normal* (85 ms a step) or *Fast* (45 ms). Long walks never take more
  than 600 ms; with reduced motion the miner moves at once.

## Difficulties

| Difficulty | Crates | Shape (3×3 blocks) | Rating band |
| ---------- | ------ | ------------------ | ----------- |
| Easy       | 2      | 2×2 (up to 6×6)    | 8–22        |
| Medium     | 3      | 2×3 (up to 6×9)    | 18–40       |
| Hard       | 4      | 3×3 (up to 9×9)    | 28–70       |
| Expert     | 5      | 3×4 (up to 9×12)   | 42–120      |

Rooms are cropped to their floor plus one ring of rock, so most are smaller than the block grid.

## Generator, solver and hints (`logic/`)

- **Room shape** (`generator.ts`): 3×3 templates on a coarse grid, rotated and mirrored; dead
  ends are filled, the largest floor area is kept, and few fully open 3×3 squares are allowed
  (open halls make dull rooms).
- **Reverse play**: crates start on the platforms; a breadth-first search over *pulls* finds
  the positions farthest from the solved room (budget 6 000–25 000 states). Every room is
  solvable by construction.
- **Rating**: the best candidates are solved forwards and rated
  `pushes + 3 · crate changes + turns`; a room is kept only inside its difficulty's band.
  Deterministic per seed (`hashSeed('crates', seed, n)`). Expert takes about 0.5 s (at most
  about 1.5 s) in the worker; a pool keeps rooms ready (`crates:pool:v1`).
- **Solver** (`solver.ts`): A* over pushes, lower bound = sum of each crate's push distance to
  its nearest platform; a state is the sorted crates plus the miner's reachable region (named
  by its smallest cell). **Deadlocks** (`deadlocks.ts`) prune the search: dead cells (a reverse
  pull search from the platforms) and frozen crates (blocked on both axes, not all on
  platforms). `walker.ts` is a fast flood fill with stamped arrays.
- **Hints** (`hints.ts`, in the worker): the first hint follows the room's stored solution;
  later ones solve from the current position (A*, then weighted A* with a larger budget). If
  the position is unsolvable, it steps back push by push to the last solvable position.

## Shared puzzles & daily puzzle

Every room follows from its seed (`seeded` in `index.ts`, generator version 1), so after a win
the share button sends a link to **the same room**: the friend's lobby offers *Play this
puzzle*, and their result dialog compares both times. The **daily puzzle** is *Medium*: the
same for everyone on the same date; the first finished attempt of the day counts towards the
daily streak. It sits in the game's menu and – unless switched off with **Daily puzzle on the
home screen** – under *Today's puzzles* on the home screen. Details:
[architecture](../architecture.md#shared-puzzles-and-the-daily-puzzle-plan-19).

## Accessibility

The room is also a grid for screen readers (rows of cells named like "C4: crate on a
platform"); every push is announced ("Crate pushed to D3 – on a platform, 2 of 3"), *L* reads
the miner's row. Stuck crates are told apart by their name ("crate, stuck"), not only by their
look. Larger rooms are tiring to play this way – see [ACCESSIBILITY.md](../../ACCESSIBILITY.md).

## Tutorial

Start it from *How to play* in the lobby or the rules dialog of the play view. One small room,
two crates, two platforms.

1. E – push every crate onto a platform.
2. A – walk right to the crate.
3. A – push it onto the platform: its lantern lights up.
4. A – step away: crates are never pulled.
5. A – walk round and push the lower crate left into the corner (it is shown as stuck).
6. A – take the push back with *Undo push*.
7. A – bring the lower crate to the last platform (free play; *Undo*, *Undo push* and *Hint* work).
8. E – real rooms have 2 to 5 crates.

E = explanation (*Next*), A = action (waits for the move; others are refused with a nudge).

Files: `logic/tutorial.ts` (room and script), `CratesTutorial.vue`,
`logic/__tests__/tutorial.test.ts` (replay of every step). Shared parts:
[tutorials](../tutorials.md).

## Storage

| Key                 | Content                                                          |
| ------------------- | ---------------------------------------------------------------- |
| `crates:current:v1` | room (with its solution), move list (LURD letters), time, hints, undos – saved after the first move; the play view replays the moves and starts the room over if they do not fit |
| `crates:pool:v1`    | pre-generated rooms per difficulty                               |
| `crates:settings`   | *Show stuck crates*, *Arrow buttons*, *Walking speed*             |

Statistics per difficulty (time); a room counts as started with the first move.
