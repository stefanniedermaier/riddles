# Crates

A crate-pushing puzzle in a mine (plan: [plan/29-crates.md](../../plan/29-crates.md)). The
miner pushes ore crates onto the loading platforms – one crate at a time, never pulling. In
the second kind of room, **Way out**, there are no platforms: the miner clears the way to the
exit. Name, artwork and rooms are original; every room is generated on the device.

## Rules

- The room is a grid of rock and floor. Some floor cells are loading platforms; there are as
  many crates as platforms.
- The miner walks one step left, up, right or down onto free floor. Walking into a crate pushes
  it one step on – but only if the cell behind it is free floor (no rock, no second crate).
- Crates are never pulled. A crate pushed into a corner, or against a wall with no platform
  along it, can never reach a platform again.
- Solved when every crate stands on a platform (its lantern lights up).

### Way out

The lobby's switch (*Platforms* / *Way out*, remembered in `crates:settings`) picks the kind of
room. A *Way out* room has no platforms and any number of crates. One cell of the outer ring
of rock is the **exit**: a timbered tunnel mouth with daylight falling in and grass outside.
Crates block every way to it.

- Moving and pushing work as above; a crate is never pushed onto the exit.
- Solved when the miner steps onto the exit. Crates may end anywhere, so there are no stuck
  crates (the setting only applies to platform rooms).
- The HUD has no *Home* count; the push that opens the way is announced ("the way out is
  open"); a hint after the last push shows the footprints out.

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

*Way out* rooms per difficulty (the crate count varies, the label names the room's size):

| Difficulty | Label           | Shape (3×3 blocks) | Rating band |
| ---------- | --------------- | ------------------ | ----------- |
| Easy       | small room      | 2×2                | 6–18        |
| Medium     | medium room     | 2×3                | 10–30       |
| Hard       | large room      | 3×3                | 14–45       |
| Expert     | very large room | 3×4                | 20–60       |

## Generator, solver and hints (`logic/`)

- **Room shape** (`generator.ts`): 3×3 templates on a coarse grid, rotated and mirrored; dead
  ends are filled, the largest floor area is kept, and few fully open 3×3 squares are allowed
  (open halls make dull rooms).
- **Reverse play**: crates start on the platforms; a breadth-first search over *pulls* finds
  the positions farthest from the solved room (budget 6 000–25 000 states), keeping only those
  with no crate left on a platform: every crate has to be brought home. Every room is solvable
  by construction.
- **Rating**: the best candidates are solved forwards and rated
  `pushes + 3 · crate changes + turns`; a room is kept only inside its difficulty's band.
  Deterministic per seed (`hashSeed('crates', seed, n)`). Expert takes about 0.5 s (at most
  about 1.5 s) in the worker; a pool keeps rooms ready (`crates:pool:v1`).
- **Solver** (`solver.ts`): A* over pushes, lower bound = sum of each crate's push distance to
  its nearest platform; a state is the sorted crates plus the miner's reachable region (named
  by its smallest cell). **Deadlocks** (`deadlocks.ts`) prune the search: dead cells (a reverse
  pull search from the platforms) and frozen crates (blocked on both axes, not all on
  platforms). `walker.ts` is a fast flood fill with stamped arrays.
- **Way out** (`generateExitRoom`): a room shape and an exit cell on its edge; crates on
  about 20 % of the floor (not next to the exit); then random walks of *pulls* backwards from
  the miner standing on the exit until he has shut himself in – the best rated end becomes the
  start. Hill climbing then adds, removes or moves single crates and keeps a change if the room
  stays solvable and its rating rises inside the band (per solve at most four times the nodes
  of the last solve, 60 000 in all). Deterministic per seed (`hashSeed('crates-exit', seed, n)`).
  Times in Node: Easy about 30 ms, Medium about 0.2 s, Hard about 0.6 s, Expert about 1.5 s
  (at most about 2.6 s). Pool: `crates:exit:pool:v1`.
- **Solver for Way out**: the same A* over pushes; the goal is the miner's region reaching the
  exit, the bound the fewest crates on any way to the exit (a 0-1 breadth-first search,
  computed when a state is taken from the queue). No deadlock pruning: a crate may stay
  anywhere. The walk out is appended to the solution.
- **Hints** (`hints.ts`, in the worker): the first hint follows the room's stored solution;
  later ones solve from the current position (A*, then weighted A* with a larger budget). If
  the position is unsolvable, it steps back push by push to the last solvable position.

## Shared puzzles & daily puzzle

Every room follows from its seed (`seeded` in `index.ts`, generator version 2: since 0.24.1 no crate starts on a platform), so after a win
the share button sends a link to **the same room** (a *Way out* room as variant `exit-<difficulty>`,
opened with `?mode=exit`): the friend's lobby offers *Play this puzzle*, and their result dialog
compares both times. The **daily puzzle** is *Medium* with a choice of *Platforms* or *Way out*
(`dailyChoices`): the same for everyone on the same date; the first finished attempt of the day counts towards the
daily streak. It sits in the game's menu and – unless switched off with **Daily puzzle on the
home screen** – under *Today's puzzles* on the home screen. Details:
[architecture](../architecture.md#shared-puzzles-and-the-daily-puzzle-plan-19).

## Accessibility

The room is also a grid for screen readers (rows of cells named like "C4: crate on a
platform"); every push is announced ("Crate pushed to D3 – on a platform, 2 of 3"; in *Way
out* rooms "… – the way out is open" when it opens), *L* reads the miner's row. The exit is
named after the cell inside it ("Exit next to A3, daylight"). Stuck crates are told apart by their name ("crate, stuck"), not only by their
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
| `crates:exit:current:v1` | the running *Way out* game (same shape; the room has an `exit` and no targets) |
| `crates:exit:pool:v1` | pre-generated *Way out* rooms per difficulty                    |
| `crates:settings`   | *Show stuck crates*, *Arrow buttons*, *Walking speed*, the lobby's kind of room (`lastMode`) |

Statistics per difficulty (time), *Way out* apart as `exit-easy` … `exit-expert`; a room counts
as started with the first move.
