# 25 – Shapes: shaped boards and new garden obstacles

**Status:** implemented (see *Implementation notes* at the end). Extends
[04 – Shapes](04-shapes.md); docs: [docs/games/shapes.md](../docs/games/shapes.md).

Levels get more variety in two ways:

1. **Shaped boards** – boards are no longer always an 8×8 square. Levels use boards of
   different sizes (6–9 columns × 6–10 rows) and with **void cells** (no field): diamonds,
   hearts, rings, hourglasses, arches, islands …
2. **New obstacles and goal fields** in the garden theme: **Frost bed**, **Flower pot**,
   **Weeds**, **Beehive** and **Conveyor belt**.

Zen and Time stay on the classic full 8×8 board.

## Decisions (wizard)

| Topic                    | Decision                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| Geometry                 | **Variable size + void cells**: width 6–9, height 6–10, any cell may be void                |
| Gravity at voids         | **Pieces fall through voids** to the next playable cell below (void = invisible gap)         |
| New obstacles            | Weeds (spreading), Frost bed (2 layers), coloured Flower pot                                 |
| Further ideas            | Beehive (collect goal), Conveyor belt                                                        |
| Not chosen               | Time bomb, seed → basket item, shapes in Zen / Time                                          |
| Pace                     | Gradual: shapes from level 4, then about every second level; each new obstacle is introduced on its own level, then mixed in |
| Existing players         | **Everyone restarts at level 1** (level progress and the running level are reset once)       |

## 0. Feasibility and risks

**Feasible, large effort.** The biggest part is not the new obstacles but removing the
hard-wired `SIZE = 8` / `CELLS = 64` from engine, UI, persistence and tests (≈ 40 places).

| Building block                     | Reuse                                                    | New work                                         |
| ---------------------------------- | -------------------------------------------------------- | ------------------------------------------------ |
| Board geometry                     | `types.ts` helpers (`rowOf`, `colOf`, `cellAt`, …)       | `Geometry` object instead of constants           |
| Gravity                            | segment logic and diagonal slides of `fallStep`          | skip voids, refill per column top, island refill |
| Matching / specials                | `findMatches`, `effectCells`                             | voids break runs; effects clipped to the mask    |
| Level generator, tuning bot        | `levels.ts`, `__tests__/bot.ts`, tuning test             | shape templates, new obstacle placement & costs  |
| Board rendering                    | `ShapesBoard.vue`, `ObstacleArt.vue`, animator phases    | aspect ratio, shaped tiles, clip path, 5 artworks |

**Risks**

1. *Refactor regressions* – step 1 is a pure refactor (still 8×8 everywhere) that must keep
   every existing test green before anything new is built on it.
2. *Dead or unfair boards* – small or narrow shapes have fewer moves. Every template is
   validated by tests (see §2.3) and every generated level is played by the bot.
3. *Cell size on phones* – 9 columns make cells ~11 % smaller, 10 rows make the board taller.
   The board is sized by width **and** available height (§5.1).
4. *Weeds can snowball* – spread is limited (one cell per move, never onto specials, items,
   chained pieces or exit cells) and the tuning bot checks win rates.

## 1. Geometry

```ts
interface Geometry {
  width: number            // 6 … 9 (Zen / Time: 8)
  height: number           // 6 … 10 (Zen / Time: 8)
  /** 1 = playable cell, 0 = void. Length width × height, row-major. */
  mask: number[]
}
```

- `Board` keeps its shape: `(Piece | null)[]` of length `width × height`; **void cells are
  always `null`**.
- `SIZE` / `CELLS` disappear from the logic. Helpers take the geometry:
  `rowOf(geo, cell)`, `colOf(geo, cell)`, `cellAt(geo, row, col)`, `isPlayable(geo, cell)`,
  `areAdjacent(geo, a, b)` (both playable, orthogonal neighbours).
- `EngineContext` gets `geo`; `Field` arrays have the length of the board.
- `FULL_8x8` is the geometry of Zen, Time and all old code paths.

### 1.1 Rules on shaped boards

| Topic             | Rule                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------- |
| Swapping          | only between two playable, orthogonally adjacent cells (never across a void)                  |
| Matches           | runs are interrupted by voids (a void is not a piece)                                         |
| Line special      | clears **all playable cells of its row / column**, also on the other side of a void (the rocket flies over the gap) |
| Burst / combos    | areas are clipped to playable cells                                                           |
| Prism             | unchanged (works on all pieces of a kind)                                                     |
| Gravity           | a piece falls to the next free playable cell below, **through voids**; crates, pots, hives, weeds and chained pieces still split a column into segments |
| Refill            | the top segment of every column is refilled from above; new pieces fall in from above the column's **first playable cell** (so islands below a void are refilled through the gap) |
| Diagonal slides   | only below fixed obstacles, as today (voids never block, so no slides below voids)            |
| Drop items        | are collected on the **exit cell** of a column = its lowest playable cell (marked on the board); fixed obstacles are never placed on exit cells |

## 2. Board shapes

### 2.1 Templates (`logic/shapes.ts`)

Hand-made templates as ASCII art (`#` playable, `.` void), all **left-right symmetric**
(the obstacle placement mirrors cells, and symmetric boards feel fair):

```
diamond 9×9        heart 9×8          ring 8×8           hourglass 8×9
....#....          .##...##.          ..####..           ########
...###...          ####.####          .######.           ########
..#####..          #########          ###..###           .######.
.#######.          #########          ##....##           ..####..
#########          .#######.          ##....##           ...##...   ← two cells wide
.#######.          ..#####..          ###..###           ..####..
..#####..          ...###...          .######.           .######.
...###...          ....#....          ..####..           ########
....#....                                                ########
```

Planned set (~14): diamond, heart, ring, hourglass, plus/cross, arch (∩), cup (∪), mushroom,
tulip, twin towers (two islands joined by a bridge row), step pyramid, frame (big hole),
cut corners, and plain rectangles of other sizes (6×9, 7×10, 9×7, 9×10).
Each template may be flipped vertically by the level RNG for extra variety (exit cells move
accordingly – they are always at the bottom of each column's playable span).

### 2.2 Size limits

Width 6–9, height 6–10, at least **36 playable cells**. Zen / Time stay 8×8 full.

### 2.3 Template validation (tests)

For every template (and its vertical flip):

- size within the limits, ≥ 36 playable cells, left-right symmetric;
- every playable cell lies in a horizontal **or** vertical stretch of ≥ 3 playable cells
  (no cell that can never be part of a match);
- every playable cell is reachable by gravity from above (falls through voids, so this holds
  for every column that has a playable cell at all);
- `createBoard` finds a board without matches and with ≥ 1 move for 100 seeds;
- the tuning bot reaches ≥ 0.6 × the moves-per-point of the full 8×8 board (otherwise the
  template is too cramped and gets dropped or widened).

## 3. New obstacles

All live in `Field` (arrays per cell, plus a few counters). Each has original artwork in
`ObstacleArt.vue`, a goal card in the HUD, a rules entry and en/de texts.

| Obstacle            | Look (garden theme)                                         | Rules                                                                                                          | Goal |
| ------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---- |
| **Frost bed**       | target tile covered with a cracked ice crust                | A target tile with **2 layers** (`targets[cell] = 2`). Each clear of the piece on it removes one layer (max. one per clear phase); the first hit cracks the ice, the second plants the bed. | existing goal *targets*, counting layers |
| **Flower pot**      | clay pot, tinted in a kind's colour, with that kind's silhouette on it (readable without colour vision) | Occupies the cell like a crate (`pots[cell] = kind + 1`). Broken only by a **match of its kind** orthogonally next to it, or by any special effect hitting it. 1 hit point. | *pots*: break all pots |
| **Weeds**           | dandelion / thistle tuft growing out of the tile            | Occupies the cell (`weeds[cell] = 1`). Removed by a match next to it or by a special. **After a move in which no weed was removed, one weed spreads** to a random orthogonal neighbour that holds a plain regular piece (not a special, item, chained piece, target-bed cell under frost, or exit cell); that piece is lost. Deterministic via the level RNG. | *weeds*: remove all weeds |
| **Beehive**         | round straw hive with a honey drip; honeycomb ring shows the remaining fill | Fixed cell (`hives[cell] = fill`, 3 – 5). Each clear phase with a match next to it, or a special hitting it, adds one fill. When full, the hive **bursts**: it leaves the board and clears its 3×3 surroundings (like a burst special), then pieces fall into the freed cell. | *hives*: fill N hives |
| **Conveyor belt**   | wooden slats with arrows on the tiles (subtle movement when motion is allowed) | `belts[cell]` = direction (↑ → ↓ ←). Belts always form **closed loops**. After every move (once the board is stable) all pieces on belt cells move one step along the loop at the same time – specials, items and targets' pieces included; then new matches resolve as cascades. Belts never share a cell with crates, pots, hives, weeds or chains. | no own goal – a modifier combined with another goal |

### 3.1 Engine changes (`resolve.ts`)

- `clearStep`: frost layers, pot hits (kind-checked for matches), hive fill and bursts
  (queued like a triggered special), weed removal; at most one hit per obstacle per phase.
- New phases for the animator:
  - `grow` – weed spread (`from`, `to`, the lost piece id),
  - `convey` – belt moves (`{ from, to, id }[]`, played as one simultaneous slide),
  - `hive` – a hive bursting (cell, cleared cells) – may also be folded into `clear`.
- Order per move: swap → cascades (clear → fall → collect)* → **convey** → cascades again →
  **weed spread** (only if no weed was removed during the whole move) → shuffle check.
- `shuffleBoard`: pieces on belts and next to weeds are shuffled normally; as the very last
  resort (after chains are released) one weed is removed so the board is never dead.
- `MoveSummary` gets `potsBroken`, `weedsRemoved`, `hivesFilled`.

## 4. Level generator

### 4.1 Introduction schedule

| Level | Introduces                                | Board                          |
| ----- | ----------------------------------------- | ------------------------------ |
| 3     | target tiles (as today)                   | 8×8                            |
| 4     | **first shaped board** (classic goals)    | gentle shape (cut corners / diamond) |
| 5 / 7 / 9 | chains / crates / drop items (as today) | 8×8 (intro levels stay simple) |
| 11    | **Frost bed**                             | 8×8                            |
| 14    | **Flower pot**                            | 8×8                            |
| 17    | **Weeds**                                 | 8×8                            |
| 20    | **Beehive**                               | 8×8                            |
| 24    | **Conveyor belt** (+ targets)             | 8×8, one small loop            |

- Every other level from 4 on gets a shaped board (≈ 50 % chance, rising to ≈ 65 % from level
  30); intro levels of an obstacle always use the plain 8×8 board so only one thing is new.
- From level 12 two obstacle types may be combined (as today); conveyor belts count as an
  extra modifier and are added to ≈ 25 % of levels from 26 on.
- Template choice is seeded per level (`hashSeed('shapes-level', n)`), so a level number is
  the same level on every device.

### 4.2 Placement on shaped boards

`placeMirrored` works on the mask: candidates are playable cells whose mirror cell is also
playable (the middle column of odd widths mirrors onto itself). Fixed obstacles avoid exit
cells and keep ≥ 1 free cell per column segment. Belts are placed as rectangular loops
(2×2 up to 4×3 perimeter) fully inside the playable area, one or two loops mirrored.

### 4.3 Moves and difficulty

- `POINTS_PER_MOVE` and `CLEARED_PER_KIND_PER_MOVE` scale with the playable cell count
  (measured per template with the bot, stored as a factor in the template table).
- `EDGE_WEIGHT` generalises from "edge column" to "cell with ≤ 2 playable neighbours".
- New `MOVES_PER` / `MOVES_BASE` entries for frost layers, pots, weeds (count + spread
  pressure) and hive fill; belts get a small slack factor. All measured with the existing
  tuning test (`SHAPES_TUNING=1 …`) and documented in `docs/games/shapes.md`.
- Target: bot win rate per level band like today; tuning report for levels 1–80 attached to
  the pull request.

## 5. UI

### 5.1 Board layout

- The board's aspect ratio is `width / height`; cell size =
  `min(available width / width, available height / height, today's 8×8 cell size)`.
  Positions use `100 / width %` and `100 / height %` instead of the fixed `12.5 %`.
- **Void cells are not drawn**: the checkered tiles become an SVG path of the playable area
  (rounded outer corners), the garden backdrop shows through the gaps, and the wooden frame
  follows the bounding box. The piece layer is clipped to the playable area (`clip-path`), so
  pieces falling through a void briefly disappear in it, like through a tunnel, and refills
  appear at the top of each column's playable span.
- Exit cells for drop items get a small basket marker in levels with items.
- Swipe threshold and hit-testing use the real cell size; taps on voids do nothing; the
  keyboard cursor skips voids and reads "no field" for none.

### 5.2 Artwork and animation

- `ObstacleArt.vue`: new types `frost`, `pot` (kind colour + kind silhouette), `weed`,
  `hive` (fill ring), `belt` (direction).
- Animator: `grow` (piece wilts, weed sprouts), `convey` (linear slide of all belt pieces),
  hive burst (honey splash particles in `BoardParticles.vue`). With reduced motion: instant
  or fades, as today.
- HUD goal chips for *pots*, *weeds*, *hives*; frost counts in the *targets* chip.
- `ShapesRules.vue`: a section per new obstacle and a short "shaped boards" note.

## 6. Persistence and reset

- `ShapesRun` gets `geo` (optional for Zen / Time: missing = `FULL_8x8`, so their saves
  `shapes:current:zen|time:v1` stay valid).
- Level keys move to `shapes:current:levels:v3` and `shapes:progress:v3`. The migration in
  `index.ts` **removes** `shapes:current:levels:v2` and `shapes:progress:v2` without
  carrying the level over – every player starts again at level 1 (wizard decision).
  High scores and statistics of Zen / Time and the "levels won" statistic are kept.
- `parseRun` / `parseField` validate the geometry (limits, mask length, voids are `null`,
  all new field arrays, belt directions, pot kinds < kinds in play).
- What's-new entry and changelog line explain the reset ("Levels were rebuilt with new
  board shapes and obstacles – your journey starts again at level 1").

## 7. Tests

- Geometry helpers; adjacency never crosses voids.
- `createBoard` / `shuffleBoard` on every template: voids `null`, no matches, ≥ 1 move.
- Gravity: falling through voids, refill of islands, segments below obstacles, slides;
  items collected on exit cells.
- Specials on shaped boards: line over a gap, burst at the edge of a void.
- Frost (2 layers, one per phase), pots (kind check, special hit), weeds (spread only without
  removal, never onto forbidden cells, deterministic), hives (fill, burst, freed cell refills),
  belts (closed loops, simultaneous move, cascade afterwards).
- Level generator: levels 1–300 valid (limits, symmetric placement, obstacles only on
  playable cells, belts closed, goals consistent), intro schedule as in §4.1, determinism.
- Persistence: old v2 keys removed, v1 Zen / Time saves still load, invalid geometry rejected.
- Component tests: board renders `width × height` cells, voids not hit-testable.
- e2e `gameplay.spec.ts`: one shaped level is playable (swap works, goal chip updates).

## 8. Implementation steps (one commit each)

1. **Geometry refactor** – `Geometry` through engine, UI and persistence; still 8×8
   everywhere; all existing tests green, no behaviour change.
2. **Voids** – mask support in matching, gravity, specials, items; templates + validation
   tests.
3. **Shaped board UI** – sizing, shaped tiles, clip path, frame, exits, input.
4. **Generator + reset** – templates in the level schedule, v3 keys and migration.
5. **Frost bed + Flower pot** – engine, art, HUD, rules, i18n.
6. **Weeds + Beehive** – engine (spread, burst), art, animations.
7. **Conveyor belt** – loops, `convey` phase, art.
8. **Tuning + docs** – bot measurements, constants, `docs/games/shapes.md`, rules, changelog,
   what's new.

## Implementation notes (deviations from the plan)

- **Weeds** spread after **two** moves in a row without weeding (`Field.weedClock`,
  `WEED_PATIENCE`), not after every such move: with one spread per move the bot needed
  ≈ 12 moves per weed.
- **Shape factors** are measured per template (`score`, `pace` in `logic/shapes.ts`) instead
  of a single area factor. Holes cost far more than their area (ring ≈ 0.3 points per move of
  the classic board). All 18 templates are kept – the plan's "drop below 0.6" rule would have
  removed the most distinctive ones; their goals are scaled instead.
- **Fit into 40 moves:** obstacle layouts that would need more than 40 moves are rebuilt with
  20 % fewer obstacles (deterministic, up to five times).
- **Frost beds** never sit in the bottom row, target tiles and frost beds use at most one cell
  per edge column (the bottom-row frost beds of the first draft were almost unwinnable).
- **Exit cells** are drawn as a woven basket under the piece (only in levels with items).
- **What's new:** the release notes are written per version at release time; the CHANGELOG
  asks for the reset to be mentioned there.
- Tuning results: see *Tuning* in `docs/games/shapes.md`.
