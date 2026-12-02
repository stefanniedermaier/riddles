# 28 – Tutorials

**Status:** done – released with v0.21.0. Phase 1 (engine, coach, lobby entry, pilots Arrows,
Solitaire, Snake), phase 2 (Sudoku, Stars, Links, Nonogram, Mines, Pipes, Water Sort, Code
Breaker), phase 3 (Spider, FreeCell, TriPeaks), phase 4 (Merge, Blocks, Shapes, Bubbles, Cave
Flyer, Tilt Maze) and phase 5 (docs: [docs/tutorials.md](../docs/tutorials.md), a *Tutorial*
section in each `docs/games/<id>.md`; the tutorial button in every play view's rules dialog;
release notes) are done; pilot feedback folded in (*§11*).
Open (moved to [docs/open-items.md](../docs/open-items.md)): the "no side effects" test per
family and e2e tutorial runs for the card and arcade families (*§8*; the puzzle family's
run is `e2e/tutorial.spec.ts`).
Differences from this plan: no shared spotlight / dimming layer (§4.2) – each board marks with
its own highlight in `--color-mark`; each game has its own tutorial view (card games share
`CardTutorialView`) instead of a `tutorial` mode in the play views.

Every game gets an **interactive tutorial**: a short, scripted round on a real board in which
a coach explains the basics and the rules step by step, points at what matters and waits for
the player to do it. Not a slide show – the player plays from the first step on, on the same
board, with the same input, as in a real game.

## 0. Goals and non-goals

**Goals**

1. One **shared tutorial engine** (pure TypeScript) and one **coach UI**; a game only
   contributes a *script* (steps, texts) and a *fixed start position*.
2. All 20 games: 11 puzzle games, 4 card games, 5 arcade games plus Tilt Maze.
3. Learning by doing: each step names one idea, highlights where it happens and continues
   when the player has done it (or taps *Next* for a pure explanation).
4. Safe: a tutorial never touches the saved game, the statistics, records, streaks or the
   daily puzzle. Mistakes cost nothing (no lives, no crash penalty).
5. Short: 4–8 steps, about one to two minutes. *Skip* and *Exit* are always available.
6. Accessible: operable by keyboard and screen reader, works with reduced motion.

**Non-goals**

- No video, no images or animations beyond what the board already draws.
- No teaching of advanced strategy (that stays with the hints of Sudoku, Stars etc.).
- No server, no tracking of tutorial use.

## 1. Feasibility

**Feasible, medium-to-large effort, spread over many small pieces.** The building blocks
exist:

| Building block | Reuse from | New work |
| --- | --- | --- |
| Play views, input, boards | every game's play view and board component | a `tutorial` mode per view |
| Session life cycle | `usePuzzleSession`, `useArcadeSession`, `CardGameView` | a "no save, no stats" path |
| Highlighting a place on the board | the hint highlights (Arrows, Sudoku, Stars, cards, Pipes …) | a `coach` target prop where a board has none |
| Explanation card | `HintPanel.vue` (title, text, action, `aria-live`) | `TutorialCoach.vue` (step counter, *Next*, *Skip*) |
| Deterministic play | seeded generators, pure rules, fixed-step loops of the real-time games | fixed tutorial positions |
| Texts | per-game i18n namespaces, `en` + `de` | `<id>.tutorial.*` keys |

**Risks**

1. *Scripted positions break* when rules or generators change. Positions are hand-written
   data, not seeds, and every script is replayed by a test (§8).
2. *Real-time games* do not wait for the player. The arcade tutorials slow the game down and
   **freeze** at step boundaries (§5.3); the loops are fixed-step and deterministic, so this
   is a flag in the loop, not a rewrite.
3. *Twenty scripts* is a lot of content. Phased roll-out with one pilot per family first
   (§9), and a shared step vocabulary so a script is mostly data.
4. *Bundle size*: scripts and their texts load with the game's play view chunk only; the
   size budgets in CI stay green.

## 2. Player experience

### 2.1 Entry points

- **Lobby – always:** the *How to play* card (`RulesCard`) gets a *Play the tutorial* button
  at the top of its body, in every lobby (puzzle, arcade, card games, Tilt Maze). That is the
  one place where the tutorial can be started again at any time – there is no settings switch.
- **Play view:** the rules button (ⓘ) dialog gets the same button.
- **First start of a game (§10.1):** the first tap on a difficulty of a game whose tutorial is
  not done asks once *"Play a short tutorial first?"* – *Tutorial* / *Skip*. Both answers
  mark it as done (§10.3); the prompt never comes again for that game.
- Route: `/<id>/tutorial` (named `<id>-tutorial`), a play view in tutorial mode. Opened from
  outside (a link), it works like any page – it never discards a saved game.

### 2.2 During the tutorial

```
┌──────────────────────────────┐
│  ← Tutorial · Arrows   2 / 6 │  app bar: exit, step counter
│                              │
│      [ board, the target     │  everything but the target is dimmed;
│        glows / pulses ]      │  the target is the place of the step
│                              │
│ ┌──────────────────────────┐ │
│ │ ① Tap an arrow whose way │ │  coach card (aria-live)
│ │   to the edge is free.   │ │
│ │          [Skip] [Next →] │ │  Next only on explanation steps
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

- **Action steps** continue by themselves once the expected action happened (a small
  confirmation – a tick, a short text "Exactly!" – then the next step).
- **Explanation steps** ("This counter shows the arrows left") continue with *Next*.
- **Wrong input:** the action is not applied, the target stays marked and the coach adds one
  short line ("That arrow is still blocked by the one in its way."). No lives lost.
  Some steps deliberately *let* a mistake happen to teach it (Arrows: a blocked arrow costs a
  heart; Cave Flyer: touching a wall) – then the position is put back.
- **End:** a small result card "Tutorial done" with *Play Easy* (the game's first variant)
  and *Back to the menu*. The tutorial is marked as done (§6).
- Leaving mid-way (back, *Exit*) asks nothing – nothing is lost.
- **Leaving never leaves the tutorial in the history** (§11.4): *Back to the menu* and *Skip*
  return to the lobby the tutorial came from, *Play* replaces the tutorial's entry.
- **Frozen = visible:** while the game waits for *Next*, a large see-through pause sign lies
  in the middle of the board (§11.3).

### 2.3 Look

The coach card uses the game's accent (like `RulesCard`). Targets are marked with the board's
own hint highlight in the shared **mark colour** `--color-mark` (amber; §11.1) – never in the
game colour, which card backs, arrows and pieces already use. Marks are steady outlines, not
pulsing ones (a fading line drops below 3:1 contrast). The pilots got by without a dimming
layer; add one only where a mark alone is not clear enough.

## 3. Tutorial engine (`src/core/tutorial.ts`)

Pure, framework-free, unit-tested. A tutorial is a script over the game's own state and moves:

```ts
interface TutorialScript<S, M> {
  /** The fixed start position (hand-written, validated by the game's own guards). */
  start: () => S
  steps: TutorialStep<S, M>[]
}

type TutorialStep<S, M> =
  | {
      kind: 'explain'
      text: MessageKey
      /** Places to highlight (game-specific ids: cells, piles, HUD items, controls). */
      target?: CoachTarget[]
    }
  | {
      kind: 'act'
      text: MessageKey
      target?: CoachTarget[]
      /** Is a move the one this step asks for? Other moves are refused (`nudge`). */
      expects: (move: M, state: S) => boolean
      /** Optional: a move that is allowed but not the one asked for (free play inside a step). */
      allows?: (move: M, state: S) => boolean
      /** Line shown after a refused move. */
      nudge?: MessageKey
      /** Done when the state satisfies this (for steps of several moves, e.g. "clear the row"). */
      doneWhen?: (state: S) => boolean
    }
  | {
      kind: 'event'
      text: MessageKey
      target?: CoachTarget[]
      /** Real-time games: done when the game reports this event (fruit eaten, flag reached …). */
      until: (event: GameEvent) => boolean
      /** The game runs slowed down (0…1) during this step; frozen between steps. */
      pace?: number
    }

type CoachTarget =
  | { kind: 'cell'; index: number }
  | { kind: 'cells'; indexes: number[] }
  | { kind: 'pile'; id: string; from?: number }
  | { kind: 'control'; id: string } // toolbar button, HUD item, stock …
  | { kind: 'area'; x: number; y: number; w: number; h: number } // canvas games, world units
```

`createTutorial(script)` returns a small state machine: `step`, `index`, `offer(move)` →
`'accept' | 'refuse'`, `report(event)`, `next()`, `skip()`, `done`. The play view asks it
before applying a move and tells it after; nothing else in the game changes.

## 4. Coach UI

### 4.1 `components/TutorialCoach.vue`

Built like `HintPanel.vue`: title (*Tutorial · step n of m*), the step text, *Next* on
explanation steps, *Skip tutorial* (link style). `role="status"`, `aria-live="polite"`, the
text includes a spoken form of the target ("row 3, column 4"). Placed where each game shows
its hint card (under the board; beside it in landscape).

### 4.2 Highlighting the target

Two ways, chosen per board:

1. **DOM boards** (grid boards, card table, toolbar buttons): a shared directive /
   `useCoachSpotlight()` that finds elements by `data-coach="<id>"` (cells already have
   `data-index`, piles `data-pile`), and draws a dimming layer with a cut-out and a pulsing
   outline. Clicks outside the cut-out are swallowed while an action step waits.
2. **Canvas boards** (Shapes, Blocks, Bubbles, Snake, Cave Flyer, Tilt Maze): the renderer
   gets an optional `coach` input (area or cells) and draws the dimming and the outline
   itself – the same way it already draws hints or markers (e.g. Cave Flyer's friend
   marker).

Many boards already take a hint highlight (`hint` on `CardTable`, Arrows, Sudoku …); the
`coach` target reuses that path where it fits.

## 5. Integration per family

### 5.1 Puzzle games (`usePuzzleSession`)

- New option `tutorial?: TutorialScript` (or a separate `useTutorialSession` with the same
  return shape, decided in the pilot): `create` returns `script.start()`; **no slot** (nothing
  saved), **no stats**, no stopwatch, no daily, no share. Win → tutorial result card.
- Each game adds `logic/tutorial.ts`: the start position and the steps. Positions are small
  (Sudoku 4×4 mini, Stars 5×5, Nonogram 5×5, Arrows 5×5, Mines 6×6 …).
- Moves: the views already funnel input through a few functions (`onCellTap`, `place`,
  `rotate`, `pour` …); those ask the tutorial first.

### 5.2 Card games (`CardGameView`)

- `CardRules` gets the start position from the script instead of `deal(seed)`: a **stacked
  deal** (the order of the cards written down), checked by `isValid` and solvable by the
  solver (test).
- `CardGameView` gets a `tutorial` prop; moves go through `tutorial.offer` before `play`.
  Hints (`hint`, `hintMoved`) and the `CardTable` highlight are already there.

### 5.3 Arcade games (`useArcadeSession`) and Tilt Maze

- The fixed-step loops (`frameLoop.ts`, Cave Flyer's and Tilt Maze's loops) get a
  `pace` (time scale) and a `frozen` flag. Between steps the scene is frozen with the coach
  card on top; a step starts the game at a slower pace until its event arrives.
- Engines report events they already know (`MazeEvent`, Cave Flyer crash / drop, Snake eat,
  Bubbles pop, Blocks line clear, Merge merge, Shapes match).
- **Practice worlds**: a hand-made short course instead of the generated one – Snake on a
  small board with the fruit placed, Cave Flyer on a straight stretch, then one root, then one
  drop (a `world` / seed reserved for the tutorial, or a course table), Tilt Maze on a 3×4
  maze with one hole and one flag.
- A crash or fall in an *event* step puts the position back to a **checkpoint** – the step's
  start or the last success inside it (Snake: the last fruit eaten) – no game over, and
  progress inside a step is never lost (§11.3).

## 6. Storage, statistics, i18n

- `riddles:tutorial:done` – the ids of games whose tutorial was finished or skipped (§10.3);
  it only decides whether the first-start prompt appears. Included in export/import (`storage.ts`), cleared with *Delete all data*.
- No statistics, no "days played", no records, no stopwatch.
- Texts: `<id>.tutorial.title`, `<id>.tutorial.steps.<key>`, `<id>.tutorial.nudge.<key>`
  in `i18n.ts` / `i18n.de.ts`; shared ones (*Next*, *Skip tutorial*, *Tutorial done*, *Play
  Easy*) in `common.tutorial.*`. The key-parity test covers them.

## 7. Content per game (outline)

Each script: 4–8 steps on a small hand-made position. **A** = action step, **E** = explanation.

| Game | Steps (outline) |
| --- | --- |
| Sudoku (mini 4×4) | E rows/columns/boxes · A fill the only number missing in a row · A … in a box · A use notes on a cell (toggle) · A finish · E Check and hints |
| Stars | E one star per row, column, region · A place a star in a one-cell region · A mark cells that can no longer hold a star (×) · E stars never touch, also diagonally · A finish |
| Links | E connect equal colours, fill the board · A draw a short link · A draw a link around a corner · E paths never cross · A finish |
| Nonogram (5×5) | E clues = blocks in order · A fill a full row (5) · A mark empty cells · A overlap: a 4 in 5 cells · A finish |
| Arrows | E an arrow leaves in its direction · A tap a free arrow · A *tap a blocked one* → a heart is lost, the reason shown · A free it by removing the blocker first · A finish |
| Mines | E numbers count mines around · A open a safe cell · A flag a sure mine · A chord / open the rest · E no guessing needed |
| Pipes | E all pipes connected to the source · A rotate a pipe · E water flows · A lock a pipe (long press) · A finish |
| Water Sort | E one colour per tube · A pour onto the same colour · A pour into the empty tube · E only on top of the same colour · A finish · E undo / extra tube |
| Code Breaker | E guess the code · A enter a first guess · E the pegs: right place / right colour · A a guess that uses the feedback · A solve |
| Merge | E slide all tiles · A swipe to merge two equal tiles · E new tile after every move · A make the next larger tile · E goal / game over |
| Blocks | E place the three pieces · A drag a piece onto the board · A complete a row → cleared · E rows and columns · E game over when nothing fits |
| Shapes | E swap neighbours to match three · A a match of three · A a match of four → special piece · E the mode's goal (Zen/Time/Levels) |
| Snake | E steer with swipes / arrows / pad · A turn towards the fruit · A eat it → longer · E walls and own tail end the run · E the speeds and the calm step mode |
| Bubbles | E aim and shoot · A pop a group of three · A a bounce shot off the wall · E falling bubbles, the ceiling comes down |
| Cave Flyer | E hold to rise, let go to sink · A fly through a gap (slow) · A collect a glow drop · E walls and hazards end the flight · E biomes, dark flight |
| Tilt Maze | E tilt (or drag / arrow keys) · A roll to the flag · E holes put you back to the last flag · A roll to the goal |
| Solitaire (Klondike) | E build down in alternating colours, foundations up by suit · A move a card onto another · A move an ace to a foundation · A turn a card from the stock · A move a run · E kings into empty columns, hints, auto-finish |
| Spider | E build down regardless of suit; runs of one suit move together · A move a card · A move a same-suit run · E a mixed run cannot be lifted (the question from this conversation) · A deal from the stock · E K→A of one suit leaves |
| FreeCell | E all cards face up, free cells, foundations · A use a free cell · A move to a foundation · E how many cards can move at once · A finish a short endgame |
| TriPeaks | E one higher or lower than the waste card · A play a card · A a chain · A draw from the stock · E peaks and the end of the stock |

Scripts are written in the order of §9; each lands with its test (§8).

## 8. Testing

- **Engine:** unit tests for `core/tutorial.ts` (accept / refuse / nudge, multi-move steps,
  events, skip, done).
- **Every script** (`games/<id>/__tests__/tutorial.test.ts`): the start position passes the
  game's guard (`isArrowsPuzzle` etc.); a **replay** applies, for every action step, a move
  that `expects` accepts (taken from the script's own `solution` list) and reaches the end;
  the puzzle / deal is solved at the end; every text key exists in `en` and `de`.
- **Card deals:** the stacked deal is valid and the solver solves it.
- **Arcade:** a bot (Cave Flyer and Tilt Maze already have bots) plays each event step at the
  tutorial pace and reaches the event.
- **No side effects:** a test per family runs a whole tutorial and checks that the save slot,
  the statistics and the daily results are unchanged.
- **E2E (Playwright):** one tutorial per family, keyboard only; plus an a11y check of the
  coach card (axe, as in the existing e2e tests).

## 9. Roll-out

| Phase | Content | Done when |
| --- | --- | --- |
| 1 – Engine & pilots | `core/tutorial.ts`, `TutorialCoach.vue`, spotlight (DOM + canvas), storage, routes, entry in *How to play*, first-start prompt; pilots **Arrows** (puzzle), **Solitaire** (cards), **Snake** (arcade) | pilots playable, tests green, review of feel and length |
| 2 – Puzzle games | Sudoku, Stars, Links, Nonogram, Mines, Pipes, Water Sort, Code Breaker | all scripts with replay tests |
| 3 – Card games | Spider, FreeCell, TriPeaks | stacked deals solver-checked |
| 4 – Arcade & Tilt Maze | Merge, Blocks, Shapes, Bubbles, Cave Flyer, Tilt Maze | pace / freeze in the loops, practice courses |
| 5 – Polish & docs | `docs/tutorials.md`, game docs, release notes, CHANGELOG | release |

Each phase is one or more PRs; the pilots decide the final API before the other 17 scripts
are written.

## 10. Decisions

1. **First start:** the tutorial is offered once before the first game of a game, with
   *Skip*.
2. **Wrong moves** are refused with a nudge (Arrows' heart and Cave Flyer's crash are taught on
   purpose).
3. **Skip = done:** skipping marks the tutorial as done – no more prompts.
4. **No settings switch:** the tutorial stays reachable at any time from the *How to play*
   card in the lobby (and the rules dialog of the play view) instead.
5. **Pilots:** Arrows (puzzle), Solitaire (cards), Snake (arcade).

## 11. Pilot feedback (applies to all further scripts)

Collected while trying the three pilots; each point is implemented in the pilots and is a
checklist item for every script of phases 2–4.

### 11.1 Marks must stand out

- **One mark colour for all games:** `--color-mark` (amber; light `#d97706`, dark `#fbbf24`).
  The game colour failed: Solitaire's mark was red on red card backs and hardly visible.
- **Contrast ≥ 3:1** against the board and the marked piece (light: 3.2:1 on white, 3.6:1 on
  the arrows; dark: ~10:1). Check both themes with a screenshot. Where a mark sits next to a
  surface of similar brightness (amber vs. Solitaire's red card back, ~2:1), set it apart by
  hue and a glow as well.
- **Apart from the piece, not only on it:** card marks are a ring a little off the card, so the
  table shows between ring and card (TriPeaks' yellow card back in dark mode is close to
  amber); the card table keeps room around the cards for that ring.
- **Steady, not pulsing:** a pulsing mark spends half its time below the contrast minimum.
- **Mark the whole thing that moves:** an outline around the full shape (Arrows: shaft *and*
  head, not a bar behind it), all cards of a run that moves (`hintMoved`), not just one.

### 11.2 The board leaves room for marks

- A mark must never be cut off at the board's edge: boards get a margin around the cells
  (Arrows: a quarter cell) and draw marks into it.
- Pieces keep a uniform margin to the edge and to each other (Arrows: tip and tail end the
  same distance before their cell's edge; slimmer heads).
- **A tap that hits no cell does nothing** – the shared grid pointer measures the cells
  without the board's padding, so a tap on the margin is ignored, never mapped to a
  neighbouring cell.

### 11.3 Enough practice, clear pauses (real-time games)

- **Practise, don't just touch:** a step that teaches a control asks for it several times
  (Snake: four turns, then three more fruit after the first one) – one action is over before
  the player has a feel for it.
- **Checkpoints:** a crash goes back to the last success inside the step, not to its start.
- **Don't move what the player is aiming at:** a new step keeps objects already on the board
  (Snake: the fruit stays where it is); only a step's *first* object is placed by the script.
- **Show when the game is frozen:** a large see-through pause sign in the middle of the board
  while only *Next* is possible; gone as soon as the player may act again.

### 11.4 Flow and navigation

- Leaving a tutorial uses `returnTo` / `router.replace`, so the lobby's back arrow goes home
  and never into the finished tutorial again.
- **The game's own conveniences work in the tutorial too:** Solitaire's free-play step offers
  *Finish* (auto-collect) once every card is face up, and the step text mentions it. Check
  each game for such helpers (auto-finish, undo, hints) and keep them where they belong.
- **Same input as the real game:** dragging and tapping must behave alike. The Solitaire pilot
  showed a drop going to the foundation above a column instead of the column under the
  pointer (overlapping drop zones; fixed in `CardTable` – the nearest pile vertically wins).
  Every script's test or e2e run should try its moves by drag *and* by tap where both exist.
