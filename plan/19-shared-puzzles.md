# 19 – Shared puzzles (seed links) – evaluation & plan

**Status:** done (see *Notes on the implementation* at the end). Builds on the result sharing that shipped with this
plan's evaluation (win dialog → "Share result" → challenge link into the lobby).
**Updated** for the games added since (Snake, Bubbles, Cave Flyer – plans 22–24) and for
history routing with language prefixes (plan 21). Scope decided by the owner (see
*Decisions*): logic puzzles, card games and **Cave Flyer** – no seed links for Merge, Blocks,
Shapes, Snake or Bubbles. The **daily puzzle** is part of this plan.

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

The last column says whether the game is in scope (decision of the owner).

| Game | Reproducible from a seed? | Notes | In scope |
| --- | --- | --- | --- |
| Sudoku (9×9, 6×6) | yes | Expert generation is slow → needs the worker + loading overlay, not the pool. | yes |
| Stars, Links, Nonogram | yes | Same: generate in the worker on demand. | yes |
| Arrows, Mines, Pipes, Water Sort, Code Breaker | yes | Fast enough on the main thread or in their workers. Mines' pre-opened start is part of the puzzle, so it is identical. | yes |
| Solitaire, Spider, FreeCell, TriPeaks | yes | `deal(variant, solvable)` may retry for a solvable deal – the **final** seed must be shared, plus the `solvable` flag is irrelevant once the seed is fixed. | yes |
| Merge, Blocks | partly | Same start and same RNG; the spawned tiles / pieces depend on the RNG sequence, which is consumed identically **only if every move draws the same number of random values**. To be checked per engine; otherwise derive spawns from `(seed, move number)`. | no – too much randomness in the spawns |
| Shapes (Zen / Time) | partly | Refills consume the RNG depending on how many pieces were cleared → games diverge after the first different move. Acceptable for "same start", or switch refills to a per-column sequence derived from the seed. | no |
| Shapes (Levels) | already fixed | Levels use a fixed seed per level (`def.seed`); sharing "level 23" already means the same board. | no – would make solved or future levels playable |
| Snake (classic, open, maze) | partly | Same start: the first food and – in *maze* – the obstacle layout come from the seed. Later food is drawn from the free cells with the run's `rngState`, so it depends on where the snake is → diverges after the first meal. For a fair duel derive food from `(seed, eaten)` as a fixed cell sequence, skipping cells the snake covers. The **speed** setting must be part of the link (`slow` / `normal` / `fast` / `calm` are not comparable). | no |
| Bubbles (Endless, Time) | partly | Same start field from the seed. Shot colours are drawn only from colours still on the field (`drawShot`) and *Hold* draws too, so the sequence diverges after the first different shot. *Time* additionally drops rows on the clock. Acceptable as "same start"; deterministic shots would need a per-shot sequence from `(seed, shot number)` mapped onto the present colours. Speed (Time) goes into the link. | no |
| Bubbles (Levels) | already fixed | Level *n* is built from `hashSeed('bubbles-level', n, attempt)`; sharing "level 12" already means the same field. | no |
| Cave Flyer (endless, dark) | **yes, fully** | Walls, obstacles, glow drops and wind are pure functions of `(seed, speed, x)`, independent of the player's input – everyone flies **exactly the same grotto**. Best candidate of all real-time games. The speed is part of the puzzle (obstacle spacing depends on it), so `speed` goes into the link. Decoration only uses `Math.random` for particles, which does not affect play. | **yes** |

## The main risk: generator changes

A seed only reproduces a puzzle while the generator code stays the same. Any change to a
generator (bug fix, new technique, tuning) silently turns old links into different puzzles.

**Mitigation**

- A **generator version** per game (`GENERATOR_VERSION` in each `logic/generator.ts`),
  included in the link: `…&gv=3`.
- **Golden tests** per game: a few fixed seeds → hash of the generated puzzle. A failing
  golden test forces a conscious version bump. For Cave Flyer: hash of `caveAt` /
  `obstacleIn` / `dropsIn` / `windAt` sampled over the first few hundred metres per speed.
  Only games in scope get a version and golden tests.
- Physics constants of Cave Flyer (`logic/engine.ts`) count as part of the "generator":
  changing lift, gravity or scroll speed changes the run even with the same cave.
- A link with an unknown/old version opens the lobby with a note ("this puzzle was made
  with an older version") and offers a new puzzle of the same difficulty instead
  (**decided**; old generators are not kept around).

## Link format

```text
https://…/riddles/[de/]<slug>/play?seed=<base36>&v=<variant>&gv=<version>
                                  &speed=<speed>                        (real-time games only)
                                  &result=<formatted>&kind=time|score   (optional, the sender's result)
```

- `seed` base36 (≤ 7 characters for 32 bit), `v` the statistics variant (`hard`, `mini-easy`,
  `draw3`, `4x4`, `maze`, `dark`, …).
- `speed` for Cave Flyer only: the receiver plays at the sender's speed – it **overrides** the
  receiver's speed setting for this run (the setting itself is not changed), so results are
  always compared at the same speed.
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
- **Cave Flyer:** the play view starts paused with the "shared grotto" chip and the sender's
  speed (no surprise start); the friend's score is shown as a target in the HUD and a marker
  at the friend's crash distance in the grotto.

## Daily puzzle

Every game in scope offers **one puzzle per day** that is the same for everyone – no backend,
the seed comes from the date.

- **Seed:** `hashSeed('daily', <game>, <variant>, 'YYYY-MM-DD')` (`core/rng.ts`), with the
  **local** date of the device: the daily changes at the player's midnight, and the same date
  gives the same puzzle worldwide. A new module `core/daily.ts` holds the date key, the seed
  and the per-game records.
- **Variant per game** (one daily per game, fixed so results are comparable):

  | Game | Daily variant |
  | --- | --- |
  | Sudoku | 9×9 Medium |
  | Stars, Links, Nonogram, Arrows, Mines, Pipes, Water Sort, Code Breaker | Medium |
  | Solitaire | Draw 1, solvable deal |
  | Spider | 2 suits, solvable deal |
  | FreeCell, TriPeaks | standard, solvable deal |
  | Cave Flyer | *endless* at speed *normal* (the daily grotto) |

  Games without a *Medium* use their middle size/difficulty; the table is a proposal and can
  be tuned before the release.
- **Generation:** like a seed link – on demand in the game's worker with the loading overlay,
  cached for the day; pools are not touched. Card games retry for a solvable deal from the
  daily seed (deterministic, so everyone ends up with the same final deal).
- **Entry points:** a *Daily* card in each lobby (with ✓ and the own result once solved) and
  a small "Today" row on the home screen listing the games whose daily is still open.
  Route: `/<slug>/play?daily=YYYY-MM-DD`; only today's date is accepted from the lobby,
  older dates only via a shared link (then it is a normal seed link of that day).
- **One attempt counts:** the first finished attempt of the day is the daily result
  (Cave Flyer: the best flight of the day, since runs are short). Replays are allowed but do
  not change the daily result. A running daily is saved in its own slot
  (`<game>:daily:v1`) so it never replaces a running normal game.
- **Statistics:** daily games also count in the normal statistics of their variant. In
  addition per game: days played, current and longest **streak** (consecutive days solved),
  last 30 daily results – shown in the statistics view. Included in export/import.
- **Sharing:** the result dialog of a daily offers *Share today's puzzle* – the link carries
  `daily=YYYY-MM-DD` plus the result (no seed needed, the receiver derives it). A friend who
  opens it on the same day plays the same puzzle as their own daily; on a later day it opens
  as a challenge for that past puzzle (does not count as their daily).
- **Versioning:** the daily uses the same `GENERATOR_VERSION`. An app update that bumps a
  generator changes the daily of that day for updated devices only; acceptable, the version
  is stored with the daily result and a daily link with an old `gv` offers today's daily
  instead.
- **No notifications** (no push, no reminders) – the home screen row is the only nudge.

## Optional follow-ups
- **Comparing more than time:** moves, mistakes, hints used (already recorded) as part of the
  result in the link.
- **QR code** in the share dialog for playing side by side.

## Non-goals / limits

- No leaderboard, no server, no accounts – results are whatever the sender put in the link
  (no cheat protection; the link is a friendly challenge).
- No seed links for Merge, Blocks, Shapes, Snake and Bubbles: their spawns, refills, food and
  shot colours depend on the player's moves, so a shared seed would only give the same start.
  Shapes and Bubbles levels are not shared by number either – that would unlock solved or
  future levels. These games keep the plain result sharing.
- No ghost runs (replaying the friend's flight in Cave Flyer) – too much for the benefit.
- iOS does not open links in an installed web app (no link capturing for home-screen apps):
  links open in Safari. Android/Chromium installs open them in the app.

## Work packages

1. `GENERATOR_VERSION` + golden tests for every game in scope (seed → hash) – **prerequisite**.
2. Play-view entry `?seed=&v=&gv=` for the puzzle games (generate on demand in the worker,
   confirm before replacing a running game, version check).
3. Card games: share the final deal seed; same entry.
4. Win dialog: *Challenge with this puzzle*; result comparison when playing a shared puzzle.
5. Cave Flyer: seed + `speed` in the link (overrides the setting for this run), start paused,
   target score in the HUD and crash marker in the grotto. No engine change needed; golden
   test over cave, obstacles, drops and wind plus the physics constants.
6. Daily puzzle: `core/daily.ts` (date key, seed, records, streaks, export/import),
   daily slot per game, lobby card, "Today" row on the home screen, daily statistics, share
   *today's puzzle*. Tests with a fixed clock (midnight change, streak across days, time zones
   only via the local date).
7. Docs (`docs/games/*.md` link section, daily puzzle, privacy note: links contain only game data) and
   tests (link round trip per game, version mismatch, running-game confirmation, speed
   override in Cave Flyer). README: remove "Daily puzzle" from *Not in scope (v1)*.

## Decisions

| Question | Decision |
| --- | --- |
| Which games get seed links? | Logic puzzles, card games and **Cave Flyer** (identical grotto for both players). Not Merge, Blocks (too much randomness), Shapes (incl. levels – no access to solved or future levels this way), Snake and Bubbles. |
| Shared speed in real-time games | The link's speed **overrides** the receiver's speed setting for that run. |
| Ghost runs (Cave Flyer) | Not wanted – too much. |
| Daily puzzle | Part of this plan (see *Daily puzzle*). |
| Version-mismatch link | Offer a new puzzle of the same difficulty; old generators are not kept. |

## Notes on the implementation

- **Links go into the lobby**, not straight into the play view: the existing challenge link
  carries the puzzle (`?challenge=<variant>&result=…&kind=…&seed=<base 36>&gv=<version>`, plus
  `daily=<date>` and for Cave Flyer `d=<metres>&speed=<speed>`). The lobby shows the friend's
  result and *Play this puzzle* (`components/LobbyShared.vue`) – this keeps the rule that a link
  never starts or replaces a game by itself; a running game is replaced only after the usual
  confirm. The play view then gets `?new=<variant>&seed=…` (and `daily=` for card games).
- **One share button:** the win dialog's existing *Share* sends the seed link whenever the game
  has seeded puzzles (the friend can still choose any other puzzle in the lobby), so there is no
  second *Challenge with this puzzle* action; for the daily it says "today's puzzle".
- **Origin** (`core/seeded.ts`, `shared:origin:v1`): the lobby stores where the next puzzle
  comes from (friend's result, daily date, Cave Flyer speed); it is matched by seed, so it
  ends with the next other puzzle. No separate daily save slot: a daily uses the game's normal
  slot (a running game is only replaced after the confirm), and the origin tells the session
  that the win is the daily's.
- **Generator versions** live in each game's descriptor (`seeded.version`, all 1 now); the
  golden test hashes two seeds per game (card games: the solvable deal a seed grows into; Cave
  Flyer: cave, obstacles, drops, wind and a flight). A version mismatch offers a new puzzle of
  the same difficulty; a friend's daily of today made with an older version offers today's
  daily of the current version.
- **Card games:** a shared link carries the final deal; the own daily grows the daily seed
  into a solvable deal with the solver (`CardGameDef.dealFrom`, the pool's generator).
- **Cave Flyer:** *Fly again* after a shared or daily grotto flies the same grotto again (the
  daily keeps the best flight of the day); the friend's score is a "To beat" panel in the HUD,
  the crash point a dashed line with a flag.
- **Daily variants** as proposed (Medium; Solitaire Draw 1, Spider 2 suits, FreeCell 4 cells,
  TriPeaks Medium, Cave Flyer Endless at the normal speed). Home: a *Today's puzzles* row with
  the games still open (or a "see you tomorrow"); statistics: days, streak, longest streak.
- **Not done:** comparing more than the time (moves, mistakes) and QR codes stay follow-ups.
