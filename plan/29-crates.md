# 29 – Crates

**Status:** done (see *Notes on the implementation* at the end). Docs:
[docs/games/crates.md](../docs/games/crates.md).

The crate-pushing genre: a small figure walks through a room seen from above and **pushes
crates onto their target spots**. It can only push – never pull – and only one crate at a time,
so a crate pushed into a corner is stuck for good. Genre mechanics only: rules details, the
generated rooms, artwork and colours are original. No level from any existing collection is
used; every room is generated on the device. Riddles' 21st game, a turn-based logic puzzle like
Water Sort (no real-time loop).

## 0. Feasibility

**Feasible, medium effort.** The rules and the UI are small; the real work is a **generator that
makes interesting, always solvable rooms** and a **solver** that is fast enough for hints on a
phone. No new runtime dependency, no backend, fits the game API (`module.ts`) unchanged.

| Building block                      | Reuse from                                                         | New work                                    |
| ----------------------------------- | ------------------------------------------------------------------ | ------------------------------------------- |
| Module, routes, lobby, result, i18n | every puzzle game (`PuzzleLobby.vue`, `usePuzzleSession.ts`, `PlayBar.vue`, `ResultDialog`) | –                       |
| Statistics `time`, best times       | `core/stats.ts`, `core/records.ts`                                 | best moves / pushes as an extra record      |
| Seeds, share links, daily puzzle    | `core/rng.ts`, `core/seeded.ts`, `core/daily.ts`, `core/share.ts`  | `seeded` entry, golden test                 |
| Generation off the main thread      | `core/worker.ts`, `core/pool.ts` (as Sudoku)                       | worker entry for Crates                     |
| Save slot, undo                     | `core/saveSlot.ts`, `core/history.ts` (size limit)                 | move list in LURD form (§5)                 |
| Grid input, keyboard focus          | `core/useGridPointer.ts`, `core/rovingFocus.ts`, `core/input.ts`   | swipe → direction, tap → walk               |
| Tutorial                            | `core/tutorial.ts`, coach card (plan 28)                           | script and hand-made room                   |
| **Room generator**                  | –                                                                  | new: room shapes, reverse play, rating      |
| **Solver**                          | idea of Water Sort's solver (budget, canonical states)             | new: push-based search with deadlock pruning |
| **Board renderer**                  | SVG boards of Pipes / Arrows                                       | new: walls, floor, targets, crates, figure  |

**Risks**

1. *Boring or unfair rooms* – random rooms are often trivial (push straight onto the target)
   or unsolvable. Answer: generate **backwards** from the solved state (§2.2), so every room is
   solvable by construction, and keep only rooms the rating (§2.3) finds interesting.
2. *Solver speed* – the state space grows fast with the number of crates. Answer: push-based
   search, normalised player position, dead-square and freeze pruning, a node budget, and the
   heavy search in a Web Worker. Sizes and crate counts are capped so Expert stays solvable
   within the budget (§3).
3. *Touch precision* – a wrong swipe pushes a crate into a corner. Answer: unlimited undo,
   swipe only after a clear distance, tap-to-walk never pushes (§6).
4. *Originality* – the genre's classic look (warehouse, brick walls, a keeper in a cap, dotted
   target squares) is avoided; the theme is a mine with our own figure (§7, *Decisions* 2). The trade name
   of the original game is not used in the app, its texts or SEO.

## 1. Rules

- The room is a grid of **walls** and **floor**. On the floor are the **figure**, **crates** and
  as many **target spots** as crates.
- The figure moves one cell up, down, left or right onto free floor. Moving into a crate
  **pushes** it one cell on, if the cell behind it is free floor (no wall, no other crate).
- Crates cannot be pulled; two crates in a row cannot be pushed.
- **Won** when every crate stands on a target spot.
- **Undo** without limit (counts as a move in the statistics, like Water Sort), **Restart**
  (with confirmation) puts the room back to the start.
- Counted: time, **moves** (steps) and **pushes**. Score = time (statistics kind `time`, like
  every puzzle game); best moves and pushes per difficulty are shown as well.

## 2. Generator (`logic/generator.ts`)

### 2.1 Room shape

- Size per difficulty (§4), inner area at most 10 × 12 so a cell is ≥ 32 px on a 360 px screen.
- The room is assembled from small **3 × 3 floor/wall templates** (a seeded random pick, rotated
  and mirrored) on a coarse grid, then cleaned up:
  - the floor must be connected;
  - no 2 × 3 or larger open floor areas beyond a few per room (open halls make easy rooms);
  - no dead-end corridor longer than 2 cells that nothing can use;
  - walls that touch no floor are removed (a tidy outline, not a rectangle).
- Template list, clean-up rules and limits live in one table and are tested.

### 2.2 Reverse play

1. Place the **targets** on floor cells that are not dead squares in the reversed sense (a
   target needs room around it to pull from).
2. Put every crate **on its target** – the solved state – and the figure on a random free cell.
3. Search **backwards** with **pulls** (the inverse of a push: the figure steps back and drags
   the crate after it) – a breadth-first search over (crates, normalised figure region), up to a
   node budget per difficulty.
4. Every state reached is a start position that is **solvable by construction** (replay the
   pulls forwards as pushes). Pick the best one by the rating (§2.3).
5. Reject the room and try again (next sub-seed) if no state reaches the minimum rating, or if
   more crates than allowed (Easy: 0, else 1) still start on a target.

### 2.3 Rating

For the chosen start, the forward **solver** (§3) computes an optimal push solution. The rating
uses:

- **pushes** of the optimal solution,
- **crate changes** – how often the solution switches from one crate to another (rooms where
  each crate is pushed home in one go are dull),
- **lines** – changes of push direction,
- the solver's **node count** (how much the search had to look around).

Score = weighted sum; each difficulty has a band (minimum and maximum), so Easy never gets a
nasty room and Expert never a trivial one. Weights and bands in one table, checked by a tuning
test over many seeds (as in Shapes' level tuning).

### 2.4 Output

```ts
interface Room {
  cols: number; rows: number
  walls: Uint8Array        // 1 = wall, 0 = floor (outside counts as wall)
  targets: number[]        // cell indices
  crates: number[]         // start cells
  player: number           // start cell
  solution: string         // optimal push solution in LURD form (tests, first hint)
  rating: number
}
```

- `generate(seed, difficulty) → Room` is pure and deterministic. Expected time: Easy/Medium
  < 50 ms, Hard/Expert up to a few hundred ms → runs in the **Web Worker** behind a **puzzle
  pool** (`crates:pool:v1`), so *New game* is instant.
- `seeded`: version 1, daily variant **Medium**. Shared links play the same room.

## 3. Solver (`logic/solver.ts`)

- **State** = sorted crate cells + the **normalised figure position** (the top-left cell of the
  floor region the figure can reach without pushing). Moves of the search are **pushes**, not
  steps; the walking path to each push is found afterwards by BFS.
- **Search:** A* with a lower bound = sum of each crate's push distance to its nearest target
  (a greedy assignment; a minimum matching only if the tests show it is worth it). Push-optimal
  for the generator, a bounded best-first variant for hints from any position.
- **Pruning:**
  - **dead squares** – precomputed per room: cells from which no crate can ever reach a target
    (corners, walls without a target along them);
  - **freeze deadlocks** – a crate blocked on both axes (by walls or frozen crates) and not on a
    target;
  - **2 × 2 blocks** of crates and walls with a crate off target.
- **Node budget** per call (generator: tuned per difficulty; hint: ≈ 200 000 nodes, a time cap
  of 1.5 s in the worker). Out of budget → "no hint found right now", never a wrong hint.
- Pure TypeScript, Zobrist hash of the crate set for the visited table.

## 4. Difficulties

| Difficulty | Inner area (max.) | Crates | Rating band | Notes                         |
| ---------- | ----------------- | ------ | ----------- | ----------------------------- |
| Easy       | 6 × 6             | 2      | low         | no crate starts on a target   |
| Medium     | 7 × 8             | 3      | medium      | daily room                    |
| Hard       | 8 × 10            | 4      | high        |                               |
| Expert     | 10 × 12           | 5      | very high   | fewer open areas, more crate changes |

Numbers are a starting point; the tuning test (§2.3) and the generation time decide the final
values (*Decisions* 4).

## 5. State, saving and undo

```ts
interface CratesSave {             // save slot crates:current:v1
  difficulty: Difficulty
  seed: number
  room: Room                       // without `solution` (kept out of the save)
  player: number
  crates: number[]
  moves: string                    // LURD: lower case = step, upper case = push
  elapsedMs: number
}
```

- The **move list is the history**: undo removes the last letter and reverses it (a capital
  letter moves the crate back). One character per move keeps the save tiny; the size limit of
  `core/history.ts` (500) does not apply, a cap of 10 000 moves does.
- Saved after the first move, cleared on a win (as every puzzle game, `usePuzzleSession`).
- `parseSave` checks the room and replays `moves`; a save that does not replay is dropped.

## 6. Controls

| Control       | How                                                                                  |
| ------------- | ------------------------------------------------------------------------------------ |
| **Swipe**     | one step per swipe (min. 24 px); keep the finger down and the figure keeps walking in that direction every 140 ms |
| **Tap floor** | the figure **walks** there by the shortest path – never pushes on the way            |
| **Tap crate** | if the figure stands next to it: push it one cell away from the figure; otherwise select it, then tap a target cell → walk and push it there if a push-only path for this one crate exists (*Decisions* 5) |
| **Keyboard**  | arrow keys / WASD step and push; Z or Ctrl+Z undo; R restart (confirm); H hint       |
| **D-pad**     | optional on-screen arrows below the board (setting, off by default) for players who find swiping hard |

- `touch-action: none` on the board; walking animations ≈ 80 ms per step, a long walk is shown
  quickly (cap 600 ms); reduced motion: instant.
- **Undo** button and **Undo push** (back to before the last push – one tap for the usual
  mistake) in the play bar.

## 7. UI and look

- **Lobby** (`/crates/`): shared `PuzzleLobby.vue` – four difficulties with best times, daily
  room, *Continue*, how-to, tutorial.
- **Play:** `<main class="puzzle-play">` with `PlayBar` (undo, undo push, hint, restart). HUD:
  difficulty, moves, pushes, crates home (`2 / 4`).
- **Board:** SVG, square cells, fits width and height, centred. Outside the room is plain
  background, the room has a tidy outline.
- **Theme** (*Decisions* 2): **a mine** – floor of packed earth with a few pebbles, walls of
  rough rock held by timber props and beams, crates as iron-banded ore crates, targets as
  **loading platforms**: wooden plank platforms set into the floor in an iron frame, each with
  an unlit lantern on a post at its edge. A crate on a platform sits down on it (shadow
  shrinks) and **its lantern lights up** – "home" is visible by shape and brightness, not
  only by colour. The figure is a round miner in the game's accent colour with a helmet lamp
  whose small light cone points in the walking direction.
- **Both themes:** dark theme = a dim gallery lit by the lamps; light theme = a pale sandstone
  gallery in daylight from a shaft, so it does not become a dark game on a light app. Rock,
  floor, crate and platform keep the contrast rule of Cave Flyer and Tilt Maze (everything the
  figure or a crate can touch has a clear rim).
- **Natural cues, no overlays** (owner feedback from Cave Flyer): targets, stuck crates and
  hints use things that belong to the mine – no dotted squares, arrows or tinted bands.
  - A crate pushed onto a **dead square** (§3) does not get a warning icon; if the setting
    *Show stuck crates* is on (*Decisions* 3), it tilts slightly, the wood darkens and a
    little rock dust trickles down, as if wedged.
  - **Hint:** the figure turns towards the crate it should push (its lamp lights the crate),
    footprints in the dust show the walk to it, and the crate gives a small nudge in the push
    direction; *Apply* walks and pushes. Reduced motion: no nudge, footprints stay.
- **Win:** the last lantern lights up, dust motes drift in the lamp light (particles from
  `core/particles.ts`, off with reduced motion), then the result dialog: time, moves, pushes,
  best, hints used, share link, daily streak.
- Accent colour `--game-crates` (light and dark), backdrop motif (rock and timber props), logo
  (a banded crate on a loading platform with a lit lantern).

## 8. Hints

- From the current position: the solver (worker) finds the **next push** towards a solution;
  shown as in §7. Following hints always ends in a solved room.
- **Dead end:** the solver proves no solution exists (or a dead-square / freeze check fires) →
  "No way out from here – undo some moves" with a button to undo back to the last position
  that is still solvable (found by trying the move list backwards, push by push).
- Hints used are counted and shown in the result (as in Water Sort).

## 9. Accessibility

- Fully playable by **keyboard**; the board is one focusable element with a roving focus on
  the figure; `aria-live` announces pushes ("Crate pushed to D4 – on a platform, 3 of 4") and
  blocked moves ("Wall").
- Each cell has an `aria-label` (wall, floor, platform, crate, crate on platform, you) so the room
  can be read cell by cell; an extra key (L) reads the row of the figure.
- Crate on target differs by shape (band, settled) and brightness, not only colour; targets
  have a clear outline in both themes (contrast ≥ 3 : 1).
- No time pressure; the timer only counts for the statistics.
- `ACCESSIBILITY.md`: Crates is listed as playable with a screen reader, with the note that
  larger rooms are tiring to explore cell by cell.

## 10. Tutorial

A hand-made 5 × 5 room with one, later two crates (`logic/tutorial.ts`, `CratesTutorial.vue`,
`tutorialRoute('crates', …)`):

1. Walk: swipe or tap to move the worker.
2. Push the crate onto the loading platform – its lantern lights up.
3. You cannot pull – try it (the move is blocked, the coach explains).
4. A crate in a corner is stuck – the coach makes you push one there, then *Undo push*.
5. Two crates: the order matters – finish the room.

Replay test for the script (plan 28).

## 11. App integration

- `src/games/crates/` – `index.ts`, `routes.ts`, `module.ts`, `i18n.ts`, `i18n.de.ts`,
  `settings.ts`, `Logo.vue`, `CratesLobby.vue`, `CratesPlay.vue`, `CratesBoard.vue`,
  `CratesRules.vue`, `CratesSettings.vue`, `CratesTutorial.vue`, `palette.ts`,
  `logic/{types,rules,room,generator,solver,deadlocks,rating,tutorial,worker}.ts`.
- Register in `src/games/modules.ts`, both message catalogues, accent colour in `tokens.css`,
  backdrop in `GameBackdrop.vue`, OG images, SEO texts (game count 20 → 21), README table,
  `docs/games/crates.md`, e2e page list, golden seed test, release notes, this plan in
  `plan/README.md`.
- Lazy chunk; the start bundle grows only by descriptor, logo and texts.
- Settings: *Show stuck crates* (§7), *On-screen arrows* (§6), *Walking animation* (normal /
  fast).

## 12. Tests

- **Rules:** step, push, blocked by wall / by two crates, no pull, win detection, LURD replay,
  undo of steps and pushes, *undo push*, `parseSave` with broken input.
- **Room shape:** connected floor, no oversized open areas, tidy outline, size limits per
  difficulty, deterministic per seed.
- **Deadlocks:** dead squares on hand-made rooms (corners, wall without target), freeze and
  2 × 2 cases, no false positive on a crate that is on a target.
- **Solver:** known small rooms with known optimal push counts; returns a valid solution that
  the rules replay to a win; reports "unsolvable" for a hand-made dead room; respects the
  budget.
- **Generator:** every generated room is solved by the solver within the budget, has the
  right crate count, no (Easy) / at most one crate on a target at the start, rating inside the
  band; golden seeds; tuning test over ≈ 200 seeds per difficulty also checks the generation
  time on CI.
- **Hints:** following hints from the start and from a detour solves the room; a dead
  position yields the dead-end message and the right undo target.
- **Components:** lobby, play view (swipe, tap-to-walk, keyboard, undo, restart confirm, save
  after the first move, win dialog) with a fixed room (`vi.spyOn(cratesPool, 'take')`).
- **E2E:** lobby and play page in the page list (axe), one keyboard run of a tiny fixed room.

## 13. Order of work

1. `rules.ts`, `room.ts`, LURD replay – with tests.
2. Deadlock detection and solver – with tests on hand-made rooms.
3. Room shapes, reverse play, rating – tuning test; fix sizes and bands (§4).
4. Worker, pool, seeds, daily room, golden test.
5. Board renderer, controls, play view, lobby, result, settings, hints.
6. Tutorial, logo, backdrop, accent colour, OG images, SEO, docs, accessibility pass, release
   notes.

## Decisions

Decided on 2026-12-06 (the owner chose the mine for 2 and the recommendations for the rest):

1. **Name:** "Crates" in both languages (like Tilt Maze and Cave Flyer). A look into TMview /
   DPMA before the release is still advised (not a legal check).
2. **Theme:** **a mine** – ore crates onto loading platforms with lanterns (§7). The classic
   warehouse look is out on purpose. (Not chosen: harbour quay, greenhouse.)
3. **Stuck crates:** shown with a natural cue (wedged, darker, rock dust – §7) as a setting
   *Show stuck crates*, **on for Easy and Medium by default, off for Hard and Expert**.
4. **Sizes and crate counts:** as in §4 as a start; final values from the tuning test.
5. **Tap a crate, then a target to push it there:** yes, for one crate and only if a
   push-only path for it exists – a convenience, not a solver.
6. **Modes:** four difficulties + daily room for the first version; a level path (endless
   numbered rooms getting harder, as in Shapes' Levels) is an idea for later.
7. **Genre name:** the docs say "the crate-pushing genre"; the trade name of the original
   game appears nowhere – not in the app, the docs or the SEO texts.

## Notes on the implementation

Implemented on 2026-12-06. Where the code differs from the plan above:

- **Save:** `CratesSave` is `{ puzzle, moves, elapsedMs, hintsUsed, undos }`. The puzzle keeps
  its **solution** (it is a few dozen letters): the first hint follows it, so a hint costs no
  search. The play view replays the moves; a save whose moves do not fit its room starts the
  room over (the replay is kept out of the start bundle).
- **Undo** does not count as a move; it has its own counter (`undos`), shown in the result.
  Keys: Z or Ctrl/⌘+Z undo, X *Undo push*, H hint, L reads the miner's row, R restart.
- **Sizes:** rooms are built from 3×3 blocks – 2×2, 2×3, 3×3 and 3×4 blocks (6×6, 6×9, 9×9 and
  9×12 inner cells) – and then cropped to their floor plus one ring of rock, so most rooms are
  smaller. At most one fully open 3×3 square for Easy and Medium, two for Hard and Expert.
- **Rating:** `pushes + 3 · crate changes + turns` of the optimal solution, kept inside a band
  per difficulty: Easy 8–22, Medium 18–40, Hard 28–70, Expert 42–120. Easy starts with no crate
  on a platform, the others with one (since 0.24.0, generator version 2: no crate starts on a
  platform at any difficulty). Reverse-play budgets: 6 000 (Easy) to 25 000 (Expert)
  states, 4–6 candidates per shape. Expert takes about 0.5 s (at most about 1.5 s) in the
  worker; a pool keeps rooms ready.
- **Speed:** `logic/walker.ts` – a flood fill over precomputed neighbours with stamped
  arrays – made reverse play and the solver about seven times faster than a plain flood fill.
- **Hints** run in the worker: A* with 60 000 nodes, then weighted A* (weight 3) with 150 000;
  from an unsolvable position they step back push by push (at most 8) to a solvable one.
- **Controls:** a held swipe repeats after 320 ms, then every 150 ms. Walking speed is a
  setting: *Normal* 85 ms and *Fast* 45 ms a step (long walks capped at 600 ms).
- **Tests:** rules, solver (against a brute-force search on small rooms), generator (bands,
  determinism, solvability), hints, tutorial replay, the play view, the golden seed test and an
  e2e run (keyboard, save, resume, solve).
- **Open:** a check on a real phone and the name check in TMview / DPMA –
  [open items](../docs/open-items.md).

### Way out (added 2026-12-07)

A second kind of room: no platforms, an exit in the outer ring, crates blocking the way.

- **Rules:** `Room.exit` (text format `E`, an edge cell that is no corner); exit rooms have no
  targets. A crate is never pushed onto the exit; solved when the miner stands on it
  (`isSolved`).
- **Solver:** goal = the miner's region contains the exit; admissible, consistent bound = fewest
  crates on a way to the exit (0-1 BFS), computed lazily when a node is popped. No deadlocks.
- **Generator:** a forward placement search never found good rooms and a full reverse BFS was
  too slow and shallow; what works is random crates (20 % of the floor), reverse random walks
  of pulls from the exit until the miner is shut in, then hill climbing on single crates with
  an adaptive solve budget (60 000 nodes in all). Bands: Easy 6–18, Medium 10–30, Hard 14–45,
  Expert 20–60.
- **Integration** like Sudoku's mini grid: own save slot and pool, statistics variants
  `exit-*`, `?mode=exit`, a lobby switch remembered as `lastMode`, a second daily choice.
- **Look:** the exit is a timbered tunnel mouth with daylight falling in and grass outside – no
  marker on top of the room ([natural cues](../docs/games/crates.md#way-out)).
