# Shapes

Shapes is a match-3 game on an 8×8 board (levels also use other sizes and shapes, see
*Board shapes*). Swap two neighbouring pieces so that three or
more pieces of the same kind line up in a row or column. They disappear, the pieces above
fall down and new pieces drop in from the top.

The pieces are original fruit-and-garden illustrations (inline SVG, `ShapePiece.vue`). Each
kind has its own saturated colour **and** silhouette, so the game is playable without colour
vision:

| Kind | Piece      | Colour |
| ---- | ---------- | ------ |
| 0    | Strawberry | red    |
| 1    | Orange     | orange |
| 2    | Lemon      | yellow |
| 3    | Leaf       | green  |
| 4    | Flower     | blue   |
| 5    | Grapes     | purple |

Levels 1–5 use five kinds (strawberry to flower), everything else uses all six.

## Controls

- **Swipe** a piece towards a neighbour (threshold: about a third of a cell), or
- **tap** a piece and then tap one of its four neighbours. Tapping it again deselects it.

A swap is only accepted if it creates a match (or involves specials, see below); otherwise
the pieces swap and slide back. In levels, a drop item may additionally always be swapped
one row **down** (see *Obstacles*). Input is locked while a move is animating.

After 8 seconds without input a possible move pulses gently (can be switched off under
*Hint when idle* in *Settings → Game settings → Shapes* or the settings button in the game's
menu).

## Special pieces

| Created by                       | Special | Marking         | Effect when cleared                                   |
| -------------------------------- | ------- | --------------- | ----------------------------------------------------- |
| 4 in a line (horizontal)         | Line    | rocket (→)      | clears its whole **row**                              |
| 4 in a line (vertical)           | Line    | rocket (↑)      | clears its whole **column**                           |
| L or T shape (crossing lines)    | Burst   | dynamite        | clears the surrounding 3×3 area                        |
| 5 or more in a line              | Prism   | rainbow ball    | see below – never part of a regular match              |

The special appears where the moved piece landed (or, for cascades, at the crossing point of
an L/T or the middle of the line). It keeps the kind of the match, so line and burst pieces
can be matched like normal pieces – which fires them.

Rockets and dynamite are drawn in the colour and texture of their kind (seeds, pores, the
lemon tip, veins, petals, berries) in their own shape, so the kind to match stays visible;
the rocket points the way it clears.

**Chain reactions:** any special that is cleared – by a match or by another special's
effect – fires its own effect. A prism hit this way clears all pieces of the most common
kind on the board.

### Combos (swapping two specials)

Swapping two specials, or a prism with anything, is always a valid move:

| Swap              | Effect                                                                 |
| ----------------- | ---------------------------------------------------------------------- |
| Prism + piece     | clears every piece of that piece's kind                                 |
| Prism + Line/Burst| every piece of that kind becomes that special (lines get a random direction), then all fire |
| Prism + Prism     | clears the whole board                                                  |
| Line + Line       | clears the row and the column of the target cell                       |
| Burst + Line      | clears three rows and three columns around the target cell             |
| Burst + Burst     | clears the 5×5 area around the target cell                              |

## Scoring

| Event                                   | Points                       |
| --------------------------------------- | ---------------------------- |
| Match of 3                              | 30                           |
| Match of 4                              | 60                           |
| Match of 5 (+20 per further cell)       | 100                          |
| Cell cleared by a special (not matched) | 10                           |
| Creating a special                      | 50                           |

All points of a clear are multiplied by the **cascade depth**: ×1 for the direct result of
the move, ×2 for the first follow-up match caused by falling pieces, ×3 for the next, …

## Modes

| Mode   | Rules                                                                                         | End                      | Statistics                 |
| ------ | --------------------------------------------------------------------------------------------- | ------------------------ | -------------------------- |
| Zen    | Endless, no timer, no game over.                                                              | "End game" or "New game" in the pause menu | high score (counted when a run with points is ended) |
| Time   | 90 s countdown. Each special created gives +2 s, a cascade of depth ≥ 3 gives +1 s.            | time runs out            | high score                 |
| Levels | Played in order, one level after the other. A move limit and 1–3 goals; remaining moves become bonus points. | goals met / no moves left | levels won, best level score |

The board is never dead: whenever no move is left after a turn, the pieces are shuffled
(keeping all specials) until there is no match and at least one move.

The countdown pauses while the pause menu is open and while the app is in the background.

### Level progression

There is no level select and there are no stars: the *Levels* entry in the lobby always
shows and starts the **current level**. Winning it unlocks the next one (*Next level*);
losing offers *Try again* for the same level. Finished levels cannot be replayed, and
levels never run out – they keep being generated. Every result dialog also has a *Home*
button.

### Obstacles

All obstacles have their own artwork, are drawn on the board and appear as goal cards
above it (icon, `current/target`, progress bar, check mark when done).

| Obstacle        | Look                              | Rules                                                                                     | Goal |
| --------------- | --------------------------------- | ----------------------------------------------------------------------------------------- | ---- |
| **Target tile** | garden-bed tile (soil with grass tufts) under a piece | Cleared when the piece on it is cleared (match or special).                              | clear all tiles |
| **Chain**       | crossed steel chains with a padlock over a piece | The piece cannot be swapped and does not fall. Part of a match or hit by a special → the chain breaks, the piece stays. | free all chained pieces |
| **Crate**       | wooden crate (reinforced = metal corners, 2 hits) | Occupies the cell (no piece). Pieces stop above it. Each match next to it (orthogonally) and each special hitting it removes one hit point (max. one per clear). | break all crates |
| **Drop item**   | acorn token with a down arrow; the exit cells show a woven basket | Cannot be matched and is immune to specials. Falls like a piece; collected when it reaches the **exit cell** of its column (the lowest playable cell – the bottom row on a rectangular board). Like any piece it can only be swapped when the swap creates a match. | bring N items down |
| **Frost bed**   | garden-bed tile under a cracked ice crust | A target tile with two layers: each clear of the piece on it removes one (max. one per clear). Counts in the target goal per layer. | clear all tiles |
| **Flower pot**  | clay pot with a band in a kind's colour and that kind's fruit growing out of it | Occupies the cell like a crate. Breaks from a match **of its kind** orthogonally next to it, or from any special effect. | break all pots |
| **Weeds**       | thistle rosette with a dandelion | Occupy the cell. A match next to them or a special removes them. After **two moves in a row** without removing any weeds, one weed spreads onto a neighbouring plain piece (never onto specials, drop items, chained pieces, target tiles, belts or exit cells); that piece is lost. | pull all weeds (done when none is left) |
| **Beehive**     | straw skep; honeycomb pips show the fills still needed | Occupies the cell. Each clear with a match next to it, or a special hitting it, adds one fill (3–4 needed). A full hive **bursts**: it leaves the board and hits its 3×3 surroundings like dynamite (chain reactions included); pieces fall into the freed cell. | fill N hives |
| **Conveyor belt** | grey belt with moving hazard stripes and an arrow | Belts form closed loops. After every move, once the board is stable, every piece on a belt moves one step along the loop at the same time; new matches then resolve as cascades. | – (a modifier, combined with a goal) |

**Gravity with obstacles:** each column is split into segments by obstacles that occupy a
cell (crates, pots, hives, weeds) and by chained pieces. Void cells of shaped boards do not
split a column: pieces fall *through* them to the next playable cell. Gravity works in
waves: pieces fall to the bottom of their segment and the top segment is refilled from
above the column's first playable cell (drop items enter only there, preferably in the
middle columns). Then every empty cell directly below a crate or chain takes a piece that slides in
diagonally from the row above – from the left neighbour column if possible, otherwise from
the right one; each piece slides at most once per wave. Waves repeat until nothing moves.
Only cells no piece can reach (enclosed by obstacles) get new pieces that grow in place.
Each wave is its own `fall` phase, so falls and slides are animated one after another.
When a crate breaks or a chain is released, the segments merge again. Fixed obstacles are
never placed on exit cells, so items can always be collected. A dead board is shuffled
without moving obstacles, chained pieces or items; as a very last resort chains are released
and weeds wither.

### Board shapes

Levels may use boards of **6–9 columns × 6–10 rows** with **void cells** (no field; the
wooden frame shows through, the playable area gets an outline). The shapes are 18
hand-made, left-right symmetric templates in `logic/shapes.ts` (ASCII art): cut corners,
octagon, rectangles of other sizes (7×10, 9×7, 6×9, 9×10), diamond, heart, ring, donut,
hourglass, plus, arch (also upside down), cup, mushroom, twin towers, pyramid (also upside
down) and window. Every template is validated by tests: size limits, at least 36 playable
cells, symmetry, every playable cell in a horizontal or vertical stretch of three, and
random boards without a dead start.

On a shaped board swaps never cross a void, runs end at a void, rockets reach every playable
cell of their row or column (also beyond a gap), and dynamite and combos are clipped to the
playable cells. Pieces falling through a void briefly disappear in it (the piece layer is
clipped to the playable area). Zen and Time always play the classic 8×8 board.

**Swapping a prism with a drop item** clears the most common kind (items have no kind).

### Level generation

`getLevel(n)` (`logic/levels.ts`) is fully deterministic: the seed is
`hashSeed('shapes-level', n)`, so level *n* has the same starting board, obstacles, move
limit and goals on every device. Pieces that drop in later depend on the run's RNG.

- **Kinds:** 5 for levels 1–5, then 6.
- **Obstacle types are introduced one by one**, each on its own level and on the classic
  8×8 board: target tiles at level 3, chains at 5, crates at 7, drop items at 9, frost beds
  at 11, flower pots at 14, weeds at 17, beehives at 20 and conveyor belts (with target
  tiles) at 24. Afterwards every level (from 3 on) is with 80 % an obstacle level using one
  unlocked type, from level 12 sometimes two (with 55 % of the amounts each), otherwise a
  *classic* level; from level 26, 25 % of the obstacle levels also get conveyor belts.
- **Board shape:** level 4 is the first shaped board (cut corners or octagon). From then on
  levels that introduce nothing get a shaped board with 50 % (65 % from level 30); until
  level 9 only gentle shapes, then all templates, some of them upside down.
- **Layouts** are mirrored left/right and only use playable cells; amounts grow over 30
  levels after an obstacle's introduction and shrink on smaller boards: targets 8–16,
  frost beds 3–7, chains 4–10, crates 4–14 (from level 12, 40 % of them reinforced), pots
  4–10 (a random kind per mirrored pair), weeds 2–6, hives 1–3 (3–4 fills), drop items 2–4
  (up to two start on the third playable cell of a middle column). Target tiles and frost
  beds use at most one cell per edge column; frost beds are never in the bottom row.
  Conveyor belts are one centred loop or two mirrored loops (rectangles of 2–4 × 2–3 cells)
  placed before all other obstacles.
- **Moves of obstacle levels:** `need = Σ base + weighted units × movesPerUnit`
  (units at a horizontal edge – board edge or next to a void – count 1.4×; ×0.9 for two
  types; divided by the shape's pace), then `moves = need × slack`, slack from 1.5
  (level 3) to 1.2 (level ≥ 43), ×1.3 on introduction levels, at most 40. A layout that
  would need more than 40 moves is built again with 20 % fewer obstacles (up to five
  times, each attempt from its own seed `hashSeed('shapes-layout', n, attempt)`).

  | Type   | base | moves per unit |
  | ------ | ---- | -------------- |
  | target | 3    | 1.9            |
  | frost  | 3    | 2.6 per layer  |
  | chain  | 5    | 3.1            |
  | crate  | 6    | 0.9 per hit    |
  | pot    | 5    | 5.5            |
  | weeds  | 6    | 3              |
  | hive   | 4    | 2.4 per fill   |
  | item   | 5    | 8.5            |
- **Classic levels:** move limit 30, decreasing by one every three levels down to 18;
  difficulty ramp `min(0.9, 0.5 + 0.012·n) ± 0.03`; score goal
  `moves × pointsPerMove × ramp × score factor`; a collect goal from level 2 (× pace);
  every third level from level 4 *create N specials* (fewer on cramped shapes), from
  level 8 sometimes a second collect goal.
- **Shape factors:** every template stores how many points (`score`) and cleared pieces
  (`pace`) per move the bot makes on it compared to the classic board (holes and narrow
  parts mean fewer cascades: ring and donut ≈ 0.3 / 0.5, diamond ≈ 0.8 / 0.9, the big 9×10
  rectangle ≈ 1.5 / 1.4). Levels use 0.9 × these factors.
  Final score = score + unused moves × `moveBonus`.

**Tuning.** The constants were measured with a bot (`logic/__tests__/bot.ts`) that plays
half of its moves greedily (best goal progress, then score) and half at random. Bot win
rates (16 games per level, levels rebuilt with shapes and garden obstacles): levels 1–10
≈ 95 %, 11–25 ≈ 85 %, 26–50 ≈ 85 %, 51–100 ≈ 77 %; introduction levels 88–100 % except
drop items (level 9: ≈ 63 %). By type (levels 11–100): targets, crates, weeds, belts and
classic levels ≈ 86 %, hives, frost, chains, pots ≈ 75 %, drop items ≈ 52 % – the bot
moves items poorly (the old level 9 had ≈ 21 % in the same measurement). The shape factors
were measured with a bot that plays half of its moves for the most points. Reproduce with

```bash
SHAPES_TUNING=1 SHAPES_FROM=1 SHAPES_TO=100 SHAPES_OUT=tuning.txt \
  npx vitest run src/games/shapes/logic/__tests__/levels.tuning.test.ts
```

(`SHAPES_NEED=1` instead measures the moves needed per obstacle unit without move limit.)

## Engine

All game logic lives in `src/games/shapes/logic/` as pure, deterministic TypeScript
(seeded with `core/rng.ts`):

| File          | Content                                                                 |
| ------------- | ----------------------------------------------------------------------- |
| `types.ts`    | geometry, board, piece, special, obstacle field and mode types, helpers  |
| `shapes.ts`   | board shape templates, their measured factors and validation             |
| `match.ts`    | run detection, grouping into lines / L / T shapes                       |
| `board.ts`    | board creation (no initial matches, ≥ 1 move), move search, shuffle     |
| `specials.ts` | special effects and combos                                               |
| `resolve.ts`  | `resolveMove` – produces animation **phases** and the final board        |
| `scoring.ts`  | point values                                                            |
| `levels.ts`   | level definitions, obstacle layouts, goals, move limits                 |
| `modes.ts`    | runs (persisted state), applying moves per mode, validation of saves     |

`resolveMove(board, a, b, ctx, field?)` returns a list of phases – `swap`, `clear` (cells,
created specials, triggered specials, score, cascade depth, obstacles afterwards), `fall`
(moves and spawned pieces; with obstacles one per wave of falls and diagonal slides),
`collect` (drop items leaving at the exit cells), `convey` (conveyor belts move), `grow`
(weeds spread) and optionally `shuffle` – each with a board snapshot, plus the updated obstacle field. Without a field
(Zen, Time) the engine behaves exactly as before obstacles existed. `animator.ts` plays them one after another
with CSS transform transitions. Piece ids are used as Vue keys and the rendered list is
sorted by id, so DOM elements are never re-ordered and transitions are not interrupted.
Clears additionally show short board effects (juice splashes in the colour of the kind, a
beam for rockets, a shockwave for dynamite, a rainbow ring for the prism), and the points of
every clear fly from the cleared cells to the score, which bumps when they land.
With reduced motion the final board is shown immediately, without effects or flying points.

## Tutorial

Start it from *How to play* in the lobby or the rules dialog of the play view. A hand-made 6 ×
6 board with five kinds; refills come from a fixed list, then from a fixed seed – the board
looks the same every time.

1. E – swap two neighbours (swipe or tap both); three or more in a line disappear.
2. A – a match of three.
3. A – a match of four: a rocket is left behind.
4. A – set the rocket off: it clears its row.
5. E – dynamite (L or T), rainbow ball (five), two specials swapped together.
6. A – three more matches of the player's own; a possible move lights up after a few seconds.
7. E – the modes: Zen, Time, Levels.

E = explanation (*Next*), A = action (waits for the move; others are refused with a nudge).

Files: `logic/tutorial.ts` (position and script), `ShapesTutorial.vue`,
`logic/__tests__/tutorial.test.ts` (replay of every step). Shared parts:
[tutorials](../tutorials.md).

## Storage keys

| Key (prefix `riddles:`)       | Content                                                         |
| ----------------------------- | --------------------------------------------------------------- |
| `shapes:current:zen:v1`       | running Zen game                                                |
| `shapes:current:time:v1`      | running Time game incl. time limit and elapsed time            |
| `shapes:current:levels:v3`    | running level incl. board shape, moves left, goal progress and obstacle field |
| `shapes:progress:v3`          | `{ level }` – the level to play next                            |
| `shapes:settings`             | `{ idleHint }`                                                  |
| `stats:v1` → `shapes`         | started / finished / best score per mode (shared statistics)    |

A saved run contains the board, score, RNG state, next piece id, number of kinds and the
mode-specific state, so a reload continues exactly where the player left off. Runs are
saved after every move, when the app goes to the background and when leaving the screen.
A run is only saved once it has at least one valid move, so merely opening a mode leaves no
*Continue* behind (and replaces an older save of that mode). *End game* (Zen) records the
score, removes the save and shows the result. The home screen shows *Continue* on the Shapes
card only for Time and Levels runs – Zen is endless, so a saved Zen run is only offered in
the Shapes menu.

**Migration:** levels were rebuilt with shaped boards and the garden obstacles, so the old
level progress (`shapes:progress:v1`, `v2`) and level runs (`shapes:current:levels:v1`,
`v2`) are removed – every player starts again at level 1. Zen and Time runs (saved without
a board shape: they are classic) and all statistics are kept.

## Lobby

The lobby lists Zen, Time and *Level N*. New players see the instructions (controls and
obstacles) at the top; once a Shapes game has been started (statistics, a saved run or a
level beyond 1) the instructions move to the bottom of the page.
