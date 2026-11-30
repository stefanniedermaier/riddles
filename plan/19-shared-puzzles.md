# 19 – Shared puzzles (seed links) – evaluation & plan

**Status:** evaluated, not started. Builds on the result sharing that shipped with this
plan's evaluation (win dialog → "Share result" → challenge link into the lobby).
**Updated** for the games added since (Snake, Bubbles, Cave Flyer – plans 22–24) and for
history routing with language prefixes (plan 21).

## Goal

Let players send a friend **the exact same puzzle** (or the same deal / the same piece
sequence) and compare results – without a backend, account or tracking. A link reproduces
the game on the friend's device; the friend's result can be shared back the same way.

## What exists today

| Building block | State |
| --- | --- |
| Result sharing | **Done.** Win dialog → *Share result* → `…/riddles/[de/]<slug>/?challenge=<variant>&result=…&kind=…` (`challengeUrl` / `parseChallenge` in `core/share.ts`). The lobby shows a challenge note and marks the variant; it never starts a game by itself. |
| Seeded RNG | `core/rng.ts` (mulberry32). All generators take an `Rng`; a seed always produces the same puzzle **with the current generator code**. |
| Seeds stored | Puzzle games store `puzzle.seed` (Sudoku, Stars, Links, Nonogram, Arrows, Mines, Pipes, Water Sort, Code Breaker). Card games store the deal `seed`. Merge, Blocks, Shapes, Snake and Bubbles start runs from a seed (`newRun(…, seed)` / `createRun(mode, seed)`) and keep an `rngState`. Cave Flyer stores only `seed`: the whole grotto is a pure function of `(seed, speed, x)`. |
| Pools | Slow generators pre-generate puzzles in a worker (`core/pool.ts`); pooled puzzles carry their seed. |
| PWA links | History routing with a language prefix (plan 21: `/riddles/<slug>/play`, `/riddles/de/<slug>/play`), in-scope links; manifest has `handle_links: preferred` and `launch_handler` so supporting browsers open links in the installed app. |
| Real-time loops | Snake (`useSnakeLoop.ts`), Bubbles *Time* (`useCeilingClock.ts`) and Cave Flyer (`useFlyerLoop.ts`, fixed 60 Hz physics step) – the engines are pure and deterministic; only the player's timing differs. |

## Findings per game

| Game | Reproducible from a seed? | Notes |
| --- | --- | --- |
| Sudoku (9×9, 6×6) | yes | Expert generation is slow → needs the worker + loading overlay, not the pool. |
| Stars, Links, Nonogram | yes | Same: generate in the worker on demand. |
| Arrows, Mines, Pipes, Water Sort, Code Breaker | yes | Fast enough on the main thread or in their workers. Mines' pre-opened start is part of the puzzle, so it is identical. |
| Solitaire, Spider, FreeCell, TriPeaks | yes | `deal(variant, solvable)` may retry for a solvable deal – the **final** seed must be shared, plus the `solvable` flag is irrelevant once the seed is fixed. |
| Merge, Blocks | partly | Same start and same RNG; the spawned tiles / pieces depend on the RNG sequence, which is consumed identically **only if every move draws the same number of random values**. To be checked per engine; otherwise derive spawns from `(seed, move number)`. |
| Shapes (Zen / Time) | partly | Refills consume the RNG depending on how many pieces were cleared → games diverge after the first different move. Acceptable for "same start", or switch refills to a per-column sequence derived from the seed. |
| Shapes (Levels) | already fixed | Levels use a fixed seed per level (`def.seed`); sharing "level 23" already means the same board. |
| Snake (classic, open, maze) | partly | Same start: the first food and – in *maze* – the obstacle layout come from the seed. Later food is drawn from the free cells with the run's `rngState`, so it depends on where the snake is → diverges after the first meal. For a fair duel derive food from `(seed, eaten)` as a fixed cell sequence, skipping cells the snake covers. The **speed** setting must be part of the link (`slow` / `normal` / `fast` / `calm` are not comparable). |
| Bubbles (Endless, Time) | partly | Same start field from the seed. Shot colours are drawn only from colours still on the field (`drawShot`) and *Hold* draws too, so the sequence diverges after the first different shot. *Time* additionally drops rows on the clock. Acceptable as "same start"; deterministic shots would need a per-shot sequence from `(seed, shot number)` mapped onto the present colours. Speed (Time) goes into the link. |
| Bubbles (Levels) | already fixed | Level *n* is built from `hashSeed('bubbles-level', n, attempt)`; sharing "level 12" already means the same field. |
| Cave Flyer (endless, dark) | **yes, fully** | Walls, obstacles, glow drops and wind are pure functions of `(seed, speed, x)`, independent of the player's input – everyone flies **exactly the same grotto**. Best candidate of all real-time games. The speed is part of the puzzle (obstacle spacing depends on it), so `speed` goes into the link. Decoration only uses `Math.random` for particles, which does not affect play. |

## The main risk: generator changes

A seed only reproduces a puzzle while the generator code stays the same. Any change to a
generator (bug fix, new technique, tuning) silently turns old links into different puzzles.

**Mitigation**

- A **generator version** per game (`GENERATOR_VERSION` in each `logic/generator.ts`),
  included in the link: `…&gv=3`.
- **Golden tests** per game: a few fixed seeds → hash of the generated puzzle. A failing
  golden test forces a conscious version bump. For Cave Flyer: hash of `caveAt` /
  `obstacleIn` / `dropsIn` sampled over the first few hundred metres per speed; for Snake and
  Bubbles: hash of the start state (and of the food / shot sequence if made deterministic).
- Physics constants of Cave Flyer (`logic/engine.ts`) count as part of the "generator":
  changing lift, gravity or scroll speed changes the run even with the same cave.
- A link with an unknown/old version opens the lobby with a note ("this puzzle was made
  with an older version") and offers a new puzzle of the same difficulty instead.

## Link format

```text
https://…/riddles/[de/]<slug>/play?seed=<base36>&v=<variant>&gv=<version>
                                  &speed=<speed>                        (real-time games only)
                                  &result=<formatted>&kind=time|score   (optional, the sender's result)
```

- `seed` base36 (≤ 7 characters for 32 bit), `v` the statistics variant (`hard`, `mini-easy`,
  `draw3`, `4x4`, `maze`, `dark`, …).
- `speed` for Snake, Bubbles *Time* and Cave Flyer: the receiver plays at the sender's speed
  (it overrides the game setting for this run only); results are only compared at the same speed.
- Never auto-starts over a running game: if a save exists, the play view first asks
  ("Replace your running game?") – same rule as the lobby today.
- The sender's result is display-only and validated like today (`parseChallenge`).

## UX

- **Win dialog:** two actions – *Share result* (today: same difficulty, new puzzle) and
  *Challenge with this puzzle* (seed link). On card games: *Share this deal*.
- **Receiving:** "A friend solved **this puzzle** in 4:12 – can you beat it?" with *Play*;
  the play view shows a small "shared puzzle" chip and the friend's result next to the timer.
- **After solving a shared puzzle:** the result dialog compares ("You: 3:58 · Friend: 4:12")
  and offers to share back (same seed, own result).
- **Statistics:** shared puzzles count normally (they are real games); pools are not touched.
- **Real-time games:** the play view starts paused with the "shared run" chip (no surprise
  start); the friend's score / distance is shown as a target line in the HUD – for Cave Flyer
  a marker at the friend's crash distance in the grotto.

## Optional follow-ups

- **Daily puzzle:** seed derived from the date (`YYYYMMDD` + game) – everyone gets the same
  puzzle per day, no backend. Needs the same versioning.
- **Comparing more than time:** moves, mistakes, hints used (already recorded) as part of the
  result in the link.
- **QR code** in the share dialog for playing side by side.
- **Ghost run (Cave Flyer):** with a fixed physics step a run is fully described by the seed,
  speed and the ticks where *hold* starts/ends. A compact input log (run-length encoded,
  base64) fits into a link for typical runs and could show the friend's firefly as a ghost.
  Also a light cheat check (the score is replayed, not trusted). Snake (calm mode) could do the
  same with its move list.

## Non-goals / limits

- No leaderboard, no server, no accounts – results are whatever the sender put in the link
  (no cheat protection; the link is a friendly challenge).
- iOS does not open links in an installed web app (no link capturing for home-screen apps):
  links open in Safari. Android/Chromium installs open them in the app.

## Work packages

1. `GENERATOR_VERSION` + golden tests for every game (seed → hash) – **prerequisite**.
2. Play-view entry `?seed=&v=&gv=` for the puzzle games (generate on demand in the worker,
   confirm before replacing a running game, version check).
3. Card games: share the final deal seed; same entry.
4. Win dialog: *Challenge with this puzzle*; result comparison when playing a shared puzzle.
5. Merge / Blocks / Shapes / Snake / Bubbles: decide "same start" vs. deterministic spawns
   (food, shot colours) per move; implement.
6. Real-time games: `speed` in the link, start paused, target marker in the HUD. Cave Flyer
   first – it needs no engine change.
7. Docs (`docs/games/*.md` link section, privacy note: links contain only game data) and
   tests (link round trip per game, version mismatch, running-game confirmation).

## Open questions for the owner

1. Should shared puzzles also be possible for the score games (Merge, Blocks, Shapes) and the
   real-time games (Snake, Bubbles, Cave Flyer), or only for the logic puzzles and card
   games? Cave Flyer is the cheapest of them (already fully deterministic).
2. Daily puzzle: wanted as part of this or later?
3. What should a version-mismatch link do: offer a new puzzle of the same difficulty (as
   proposed) or try the old generator if it is kept around?
4. Real-time games: should the shared speed override the receiver's speed setting, or should
   the link only be offered when the receiver plays at that speed anyway?
5. Ghost runs for Cave Flyer: wanted, and if so as part of this plan or later?
