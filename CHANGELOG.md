# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the
project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.26.0] – 2026-12-27

Nonogram gets a picture mode: 100 hand-drawn pictures to uncover.

### Added

- Nonogram: **Pictures**, a fourth entry in the menu – 10 × 10 puzzles that each hide one of
  100 hand-drawn pictures (animals, food, things, weather, vehicles …). Every picture has
  exactly one solution and is solved by logic alone; its name is revealed in the result
  dialog. A new game picks a picture not found yet, and the lobby counts the pictures found.
  Statistics of their own; sharing a picture works like any shared puzzle.

### Changed

- Size budget for all JavaScript and CSS: 600 kB gzip (the pictures with their names).

## [0.25.0] – 2026-12-09

Cave Flyer gets a livelier grotto: a corridor that strays up and down, and ledges at the wind
currents.

### Changed

- Cave Flyer: the corridor strays further up and down instead of keeping to the middle, and
  at many holes of the up and down currents the wall steps to another level behind the hole –
  an edge the current helps over. New flights only (cave version 3); flights in progress keep
  their cave. Generator version 5, so shared Cave Flyer links from 0.24 offer a new grotto.
- Lint: `vue/no-deprecated-html-elements` is on (no `<marquee>`, `<center>` and the like; not
  in the presets of eslint-plugin-vue 10.13).

### Security

- Dependencies: vue-router 5.5.3, Vite 8.4.0, ESLint 10.16.0, eslint-plugin-vue 10.13.0, knip
  6.49.0, @axe-core/playwright 4.14.1, @types/node 26.6.11, CodeQL Action 4.39.5 (Dependabot).

## [0.24.1] – 2026-12-07

Ships 0.24.0, whose deployment stopped at a network error of the code analysis, together with
a change to Crates that missed it.

### Changed

- Crates: no crate starts on a platform any more (Medium, Hard and Expert used to start with
  one); generator version 2, so shared Crates links from 0.23 offer a new room. Rooms already
  prepared on the device that start with a crate home are made anew.

## [0.24.0] – 2026-12-07

Crates gets a second kind of room: **Way out**.

### Added

- **Crates: Way out** – a second kind of room, chosen with a switch in the lobby. There are no
  platforms: crates block the gallery to the exit, where daylight falls into the mine. Push
  them out of the way and walk out. Four difficulties (small to very large rooms), rooms
  generated on the device and always solvable, hints that lead out, its own running game,
  statistics, shared rooms and a second choice for the daily room.

### Fixed

- Crates: Ctrl/⌘+Z took back two steps instead of one.
- Search and app descriptions counted 20 games instead of 21; a test now ties the number to
  the games.

## [0.23.0] – 2026-12-07

New game **Crates**: push ore crates onto the loading platforms of a mine.

### Added

- New game **Crates**: push the ore crates onto the loading platforms of a mine – push, never
  pull. Four difficulties (2–5 crates), rooms generated on the device by playing backwards from
  the solved room (always solvable, rated by a solver), daily room and shared rooms. Walk by
  swipe, arrow keys, a tap on the floor or optional arrow buttons; tap a crate and then a
  platform to push it there. Unlimited undo, *Undo push*, hints with footprints that also find
  the way back from a dead end. Stuck crates tilt and gather dust (setting: Easy & Medium,
  always, never). A tutorial, a screen-reader grid with cell names and push announcements, and
  a dark-gallery and a sandstone look.

## [0.22.2] – 2026-12-06

Cave Flyer: wind blows out of real holes, and the night forest gets fuller and twistier.

### Changed

- **Cave Flyer, wind:** every current blows out of a real hole as wide as itself – the floor
  or the ceiling opens to the edge of the screen, its walls curving away softly. Along the line
  where the wall was, the air rushes through in bright strands: crossing it, the current
  carries the firefly away. Nothing stands or hangs over a hole; the great cavern keeps about
  as many pillars as before.
- **Cave Flyer, night forest:** about twice as many bushes, mushrooms and flytraps on the
  ground, and taller. The lane between them and the owls and branches above wanders up and
  down with the floor and narrows now and then. Shared grotto links of 0.22 offer a new grotto
  (generator version 4).

## [0.22.1] – 2026-12-06

Cave Flyer gets harder and livelier: rivers, springs and driftwood at the waterfalls, Venus
flytraps and owls on a wave in the night forest, twice as many pillars in the great cavern,
icicles that fall in view, marked lava pools and wind that blows out of the cave itself. On
phones it is flown upright.

### Changed

- **Cave Flyer, great cavern:** twice as many gaps to fly through – pillars are about half
  of its obstacles, and two pillars may stand close together where their gaps line up.
- **Cave Flyer, night forest:** harder – owls fly on a wave, from just under the sky down to
  the middle lane, and come more often; new **Venus flytraps** lie open on the ground and snap
  up when the firefly comes near (they twitch first, in view). The middle lane stays free.
- **Cave Flyer, ember depths:** as wide as the grotto (it was 6 % narrower). Where a lava
  blob jumps is clearly marked on the floor: a glowing pool ringed with stones, bubbling harder
  before a jump, its smoke rising about as high as the blob jumps; the other pools are gone.
- **Cave Flyer, ice cave:** icicles fall in view – early ones start falling at most 5 units
  ahead (a portrait field shows 6.4), late ones fall right behind the firefly.
- **Cave Flyer, wind:** easier to see where a current comes from, in every biome – it blows out
  of an opening in the floor or the ceiling, in the biome's own look (a fissure, a frosted
  crack, a glowing vent, a pool, a hollow in the ground), and what it carries fans out from
  there. The still arrows of reduced motion (which pointed the wrong way) are gone.
- **Cave Flyer, waterfalls:** more going on – **rivers** in floor basins rise and fall as
  you fly over them (the water is as solid as the floor; wet rock and a foam line show high
  water), **springs** boil in pebble-ringed pools and shoot a column of water up, and some
  curtains carry **driftwood or a stone** that wobbles loose in the cleft and falls with the
  water.
- **Cave Flyer on phones:** flown upright only – the game and the tutorial ask for portrait,
  and where the browser does not allow it, a note asks to turn the phone and the flight
  pauses. Shared grotto links of the old version offer a new grotto (generator version 3).

### Fixed

- **Cave Flyer:** the moon over the night forest no longer jumps back every so often on long
  flights (Endless). It drifted with the distance flown and wrapped around; now it stays put.
- **Tests:** hooks get the same 30 s as tests – the coverage job sometimes failed when a lobby's
  dynamic import of the game registry took longer than the default 10 s on a busy runner.

### Security

- Dependencies: minimatch 11.0.10 (dev; GHSA-3924-r96c-gp9w, low), taken one day before the
  7-day release-age cooldown.

## [0.22.0] – 2026-12-06 [YANKED]

Tagged on the wrong commit (the one of 0.21.0), so it was never built or deployed; tags
cannot be moved. Its changes ship as 0.22.1.

## [0.21.0] – 2026-12-02

Every game now teaches itself: an interactive tutorial on a real board. Also a real puzzle in
Arrows, a larger Tilt Maze Expert, a reworked night forest in Cave Flyer, *Show mistakes right
away* in Sudoku and Stars, and *End game* in the card games.

### Added

- **Interactive tutorials for all 20 games:** a short round on the game's real board – a coach
  card explains one idea per step, marks where it happens in amber and waits for you to do it;
  wrong moves are refused with a short hint and cost nothing. *Play the tutorial* sits at the
  top of *How to play* in every lobby and in the rules dialog (ⓘ) of every play view; before the
  very first game of a game it is offered once (*Skip* counts as done). The real-time games
  freeze between the steps with a large pause sign, run slower and go back to a checkpoint after
  a crash. A tutorial saves nothing – no game, no statistics, no streaks, no daily result.
  New storage key `tutorial:done` (part of the backup).
- **Sudoku:** the daily puzzle can be played on the 9×9 or the 6×6 grid; the day keeps the first
  one solved and shares the right grid later. The lobby lists the running games of both grids
  above the grid switch, each with its size.
- **Sudoku:** *Show mistakes right away* – wrong digits turn red and are counted as they are
  written, and the *Check* button is gone (as in Nonogram and Mines).
- **Card games:** *End game* – the flag button in the toolbar gives up a deal without starting a
  new one (after a confirmation); with no move left it is a primary button without one. The
  saved game goes, so the lobby no longer offers to continue it.

### Changed

- **Arrows is a real puzzle now:** Expert used to start with about 19 free arrows, most of them
  on the edge pointing straight out. New heads now block arrows placed before, arrows rarely
  point straight out of the edge, at most 3 / 4 / 5 / 6 arrows are free at the start, and holes
  are filled by longer tails, and two heads side by side never point the same way – no more
  blocks of parallel arrows that all leave alike. Expert starts with about 5 free arrows and
  longer chains, and is faster to generate. Generator version 2: shared links from before offer
  a new puzzle.
- **Arrows:** every arrow end keeps the same margin to its cell's edge, the heads are a little
  slimmer, and the board has a margin so a hint's outline is never cut off. A tap on that margin
  hits no cell (in every grid board).
- **Hint marks in amber** (new token `--color-mark`): a hinted arrow gets an outline around
  shaft and head; cards are marked with an amber ring a little off the card instead of the game
  colour, which matched the card backs. A card hint marks every card the move picks up, not
  only the top one.
- **Stars:** *Show conflicts right away* became *Show mistakes right away* – stars and marks
  that contradict the solution turn red and are counted; the *Check* button is gone with it.
- **Tilt Maze:** the goal is a golden cup with a star (the logo shows it too) instead of a hole
  with a glowing ring. **Expert** is larger and harder: 12 × 19 instead of 11 × 17, about 40
  holes instead of 27, a slightly larger ball and holes that pull harder. Easy, Medium and Hard
  are unchanged; shared links to Expert mazes from before offer a new maze (generator version 3).
- **Cave Flyer, night forest:** branches reach in at a flat angle with many leaves, owls fly in
  from the right with beating wings, and from the ground grow bushes and mushrooms on a stalk
  instead of spikes. The moon stays in the background. Generator version 2: shared links to
  grottos from before offer a new one.
- **Cave Flyer, dark flight:** the light comes from the firefly's lantern and shines all
  round, turning with it; outside it the cave is close to black. Snowflakes fall in the ice
  cave, drops fall from the hanging spikes of the waterfalls and the ember depths (decoration
  only), and lava pools follow the slope of the floor.
- The app's link preview names 20 games of three kinds instead of 17 puzzle games.

### Fixed

- **Card games:** a drop goes to the pile under the pointer – in Solitaire, a card let go over
  the top of a column could land on the foundation above it (dragging the Q♠ onto the K♥ was
  refused while a tap played it).
- **Cards:** no square shadow at the rounded corners (it added up to a dark frame in the stock);
  dragged cards stay inside the table, so they are no longer cut off and the table no longer
  scrolls.
- **Sudoku lobby:** the grid switch no longer sits right under *How to play*.

### Internal

- Docs: [tutorials](docs/tutorials.md) (engine, coach, marks, adding a tutorial), a *Tutorial*
  section on every game's page, marks in the design guide; game pages brought up to date
  (Arrows' generator, Tilt Maze Expert, Cave Flyer, Sudoku, Stars, card games). Plan 28 is done;
  its open test items are in `docs/open-items.md`.
- Tests skip local agent worktrees under `.claude/`; Sudoku's settings have an explicit type.
- The 20 reliability and security findings of SonarQube Cloud on `main` are fixed: sorts state
  their order (`core/compare.ts`), `reduce()` calls get a start value, Sudoku's hint text key
  `then` became `thenStep` (an object with `then` is a thenable), `SwitchControl` names its input
  explicitly (`id`, `label`), and the build scripts accept only a directory inside the project.
- Less duplicated code: shared steps for the card games' tutorials (`core/cards/tutorial.ts`),
  Blocks' keyboard and board geometry in `useBlocksPlacement.ts`, Tilt Maze's controls in
  `useMazeInput.ts` (play view and tutorial), `gridAreaOf` in `core/grid.ts`. SonarQube Cloud
  leaves the translations out of its copy detection (they mirror each other by design).
- Dependencies: terser 5.51.4 (dev; fixes GHSA-6jpm-p5cq-9q44, source maps leaking their
  input – the build ships no source maps).
- e2e: the tutorial offer and the Arrows tutorial (`e2e/tutorial.spec.ts`, with axe checks); the
  gameplay tests answer the offer beforehand.
- Size budgets: all JavaScript and CSS 560 kB gzip (was 458; the tutorial views, their texts
  and the boards shared by play and tutorial views), the initial load 106 kB (was 100).
- CI: SonarQube Cloud analyses every pull request and `main` (code quality, security hotspots,
  unit test coverage via `@vitest/coverage-v8`), secretless via GitHub OIDC; its quality gate is
  a required check and gates the deployment. New script `npm run test:coverage`.
- Docs: the implementation plans (`plan/`) are an archive now. Open items from the plans and the
  backlog are collected in `docs/open-items.md`; the release QA checklist moved to
  `docs/deployment.md`, the guiding principles to `docs/architecture.md`.

## [0.20.2] – 2026-12-01

The right label on the share button in the statistics.

### Fixed

- **Statistics:** the button that shares personal records showed the privacy notice's long
  text about sharing instead of "Share personal records"; the privacy notice now shows that
  updated text (with the result image, the daily's date and Cave Flyer's distance and speed)
  instead of the older one. Both mix-ups came with 0.20.0.

## [0.20.1] – 2026-12-01

A much harder Tilt Maze on Hard and Expert.

### Changed

- **Tilt Maze Hard and Expert are much harder:** up to 8 / 14 more holes lie right beside the
  way with no wall in between, mostly straight ahead where the way turns – a ball that comes
  too fast or bounces off the wall falls in. About a quarter of the turns have one (before:
  2–3 %). Easy and Medium – and the daily maze – are unchanged; shared links to Hard and Expert
  mazes from before offer a new maze (generator version 2).

## [0.20.0] – 2026-12-01

Accessibility for more players, safer backups and a leaner code base – and the switches that
show and hide games in the settings work again.

### Changed

- **Daily puzzle on the home screen** is now switched on and off in each game's settings
  (*Settings → Game settings* and the settings button in the game's menu); the separate list of
  all games under *Settings → Daily puzzles* is gone.
- **Links never discard a saved game:** a link that would start a new game opens the game's
  menu instead.
- **Colours:** the light theme's Stars, Sudoku, Links, Nonogram, Blocks, Shapes, TriPeaks and
  Cave Flyer colours and the success green are a little darker, so all text reaches 4.5 : 1.
- **No orientation lock:** the app follows the device's rotation everywhere; only Tilt Maze
  asks for portrait while a maze is open.
- **Sudoku** now works like the other puzzles: a new game replaces the saved one right away,
  the result opens shortly after the win, and the menu's confirm button says *Start*.
- **Page titles** name the game and the mode (e.g. "Snake · Classic").
- German: the rules heading of Merge, Blocks and Shapes is "So wird gespielt" like everywhere.
- Persistent storage is requested after the first finished game (or a backup export), not at
  every start – Firefox no longer asks without context.

### Added

- **Draw Links by tapping:** tap a dot, then cell after cell; dragging still works.
- **Merge:** direction buttons below the board, and a screen reader hears the rows and the
  score after every move.
- **Game order** in the settings has move-up / move-down buttons next to dragging.
- **Screen readers** hear the cell under the cursor in Stars, Arrows, Links and Nonogram;
  Nonogram cells name their state and clues.
- **Imprint and privacy notice** are part of every page, also without JavaScript, and the
  privacy notice has its own section on the right to object (Art. 21 GDPR).
- **Protection against embedding:** inside another site's frame the app does not start but
  offers to open itself in its own window.

### Fixed

- **Settings → Games:** the switches that show and hide a game react to a click or tap again
  (the drawn switch covered the actual control).
- **Sudoku:** cells can be selected with Space and by screen readers; one Tab stop for the
  board, and the focus follows the arrow keys. Digit pad names start with the digit.
- **TriPeaks:** the keyboard no longer starts on a hidden face-down card.
- **Board cells and overlapped cards** are at least 24 × 24 px (Mines Expert, Nonogram Hard,
  FreeCell on small phones).
- **Nonogram:** the cursor is visible on filled cells in the dark theme.
- **Water Sort:** a tube's name starts with its visible number (voice control).
- **Backup import** checks size, keys and storage space and restores the previous data if
  writing fails; damaged statistics in a backup no longer break a game's statistics.
- A game in progress is also saved when the page is closed (`pagehide`) in the arcade games.

### Performance

- **Snake** no longer re-renders the whole play view every frame; **Cave Flyer** stops drawing
  behind the pause menu and dialogs; the **Bubbles** clock no longer re-renders the HUD per
  frame; particles and storage writes are batched.
- **Undo histories** are kept out of Vue's reactivity: a move with a long history costs about
  a tenth of the time it did (Stars, Nonogram, Links, Pipes, Water Sort, Sudoku).

### Internal

- Shared building blocks instead of copies: `useArcadeSession`, `ArcadeLobby`, `PauseMenu`,
  `ArcadeHud`, `ArcadeBar`, `ArcadeMain`, `DirectionPad` for the arcade games;
  `useGridPointer` and `gridCursorTarget` for the grid boards; `PauseMenu` also in Sudoku and
  Tilt Maze; `common.rules` / `common.variantLabel` instead of eight copies each; Sudoku on `usePuzzleSession`
  and `PuzzleLobby`; `frameLoop`, `input`, `arcadeStore`, `useParticleLayer`, `keyedBy`.
- CI: the attestation runs in its own tag-only job; the build job has read-only permissions.
- e2e: axe checks the play view of every game.
- Size budget for all JavaScript and CSS: 458 kB gzip (about 2 kB for the privacy notice,
  framing protection, safe import and Merge's controls).
- Docs: core module table, storage keys, daily puzzle per game, debugging tips, plan status.

## [0.19.1] – 2026-12-01

Tilt Maze in portrait over the whole page, and a much harder Bubbles Endless.

### Changed

- **Tilt Maze** is now always **portrait**: the phone is held upright, and the board takes
  the whole page – the HUD above it, or beside it in a wide window. On a phone whose screen
  turns to landscape anyway, the board turns back with it and the app bar is left out. The
  mazes are the same as before, only stood up (mirrored at the diagonal), so shared links,
  the daily maze and best times stay comparable; a game in progress is carried over.
- Tilt Maze: the logo shows a maze that can actually be solved.
- **Bubbles, Endless** is much harder: a new row comes in every 8 shots (a miss counts twice),
  one shot sooner every 8 rows down to every 3 shots; the sixth colour comes with the 6th
  row (was the 10th) and asteroids are more frequent (4 %, was 2.5 %).

## [0.19.0] – 2026-12-01

A new game, Tilt Maze, and a new address: <https://riddles.niedermaier.bayern/>.

### Added

- **Tilt Maze** – a new game: tilt your phone and roll a steel ball through a wooden maze into
  the goal. Four sizes (always landscape), holes from Medium on that send the ball back to the
  last flag, a new maze every time, shared mazes and a daily maze. Without tilting: drag on
  the board or use the arrow keys. Settings: control, tilt sensitivity, vibration (can be
  switched off). Where the screen stays upright, the board is drawn turned so the phone is
  held sideways.

### Changed

- Riddles now lives at its own address, <https://riddles.niedermaier.bayern/> (base path `/`
  instead of `/riddles/`). Canonical URLs, sitemap, share links and the share image show
  the new address; `robots.txt` points to the sitemap. The old address redirects there.
  Saved games stay with the old address: export a backup there (*Settings → Backup*) and
  import it at the new one; installed apps need to be installed again from the new address.
- **Size budget** for all JavaScript and CSS: 455 kB gzip (Tilt Maze, about 16 kB).

## [0.18.3] – 2026-11-30

The release of the 0.18.2 changes: the release workflow of `v0.18.2` failed at the registry
signature check (see *Fixed*), so v0.18.2 was never published.

Share the daily puzzle later and your personal records as an image; choose and sort the
daily puzzles on the home screen.

### Added

- **Share the daily puzzle later:** once today's puzzle is solved, its card in the game's menu
  has *Share result* – the same link to today's puzzle with your result (and the same image) as
  the result dialog sends, for when the dialog was closed without sharing.
- **Daily puzzles on the home screen** can be switched off per game (*Settings → Daily
  puzzles*); the daily stays in the game's menu.
- **Share personal records:** the trophy button in each game's menu and *Share personal records*
  in the statistics share an image in the game's look with your best times or high scores per
  difficulty, plus "Can you beat them?" and a link to the game. Where the device cannot share
  images, the records go into the text.

### Changed

- *Today's puzzles* on the home screen lists the games with the longest current daily streak
  first and shows the streak on each entry.

### Fixed

- **Release workflow:** the registry signature check (`npm audit signatures`) retried a broken
  registry response from npm's local cache, so every retry failed the same way; each attempt
  now uses a fresh cache and asks the registry again.

## [0.18.1] – 2026-11-30

The first release of the 0.18 changes: the tag `v0.18.0` was set on a commit before the
version bump, so its release check failed and v0.18.0 was never published.

Shared puzzles and a daily puzzle in every logic puzzle, card game and Cave Flyer; Cave Flyer
biomes – cavern, waterfalls, ice cave, ember depths and night forest; Shapes levels on shaped
boards with garden obstacles; a choice of controls in Bubbles; *What's new* after an update.

### Added

- **Shared puzzles:** after a win, sharing sends a link to **the very same puzzle** – in all
  logic puzzles, the card games (the same deal) and Cave Flyer (the same grotto, flown at the
  same speed). The friend's lobby shows the result to beat and a *Play this puzzle* button;
  after solving it, the result dialog compares both results. A link made with an older version
  of a game's generator offers a new puzzle of the same difficulty instead. In Cave Flyer the
  friend's score is shown in the HUD and a flag marks where they crashed.
- **Daily puzzle:** every one of these games has one puzzle per day, the same for everyone
  (from the date, no server): a card in each lobby, a *Today's puzzles* row on the home screen
  with the games still open, days played and streaks in the statistics, and *Share* sends
  today's puzzle. A time counts for the first finished attempt of the day, Cave Flyer's daily
  grotto keeps the best flight of the day.

- **Cave Flyer – biomes:** a flight starts with a short stretch (10 seconds) in the grotto and
  then goes straight into a random biome; after that the surroundings change every 40 seconds,
  in a random order: the firefly grotto, the **great cavern** (wide, with pillars to fly
  through), the **waterfalls** (water curtains push you down), the **ice cave** (icicles fall
  early – fly over them – or late, behind you – fly under them), the **ember depths** (lava
  blobs jump out of their pools, heat lifts you) and the **night forest** – out of the cave
  under an open sky that stops you softly, with trees, branches and owls, and back in through
  another cave mouth. Each has its own sky, colours, hazards and wind; the name shows when a
  new one starts (and is announced to screen readers), and the result shows the biomes seen.
  Flights saved before keep their grotto-only cave.

- **Shapes – shaped boards:** levels are no longer always an 8×8 square. From level 4 on,
  many levels use boards of 6–9 × 6–10 cells and 18 shapes with gaps – diamond, heart, ring,
  hourglass, mushroom, twin towers, window and more. Pieces fall through the gaps, rockets
  fly over them, and drop items are collected in the basket at the bottom of their column.
  Goals and move limits are scaled with how many cascades a shape allows (measured per
  shape with the tuning bot). Zen and Time keep the classic board.
- **Shapes – garden obstacles:** *frost beds* (target tiles with an ice layer: clear the
  piece twice, level 11), *flower pots* (only a match of their fruit next to them breaks
  them, level 14), *weeds* (spread after two moves without weeding, level 17), *beehives*
  (matches next to them fill them, full hives burst like dynamite, level 20) and *conveyor
  belts* (loops that move their pieces one step after every move, level 24), each with
  artwork, goal card, particles and a rules entry. Layouts that would need more than 40
  moves are rebuilt with fewer obstacles.

- **Bubbles – choice of controls** (*Settings → Bubbles → Aiming*): *Pull down* is the
  slingshot as before (press, pull down, the bubble flies the opposite way); *Point above*
  aims where the finger touches the field above the turret – a tap shoots right there,
  sliding down to the turret cancels. Rules and the hint below the field follow the choice.

- **What's new after an update:** once the app has updated, a dialog lists the new
  features of every version since the one that was running before (in English and German).
  It shows once per update – not on a fresh install – and can be opened again under
  *Settings → What's new*. The player-facing notes live in `src/core/releaseNotes.ts`;
  `npm run release:check` and a test require an entry for every released version.

### Changed

- **Shapes levels start again at level 1:** the levels were rebuilt for the new board shapes
  and obstacles, so the level progress and a running level of an older version are reset
  (`shapes:progress:v3`, `shapes:current:levels:v3`). Zen and Time games and all statistics
  are kept; the *What's new* notes mention it.

- **Bubbles Endless:** a new row also comes in when the field is almost empty (fewer than
  five bubbles left), and clearing the field brings in a single new row instead of six.
- **Cave Flyer – Dark flight:** a glow drop's wider light lasts 2 instead of 4 seconds and
  shrinks steadily over that time, so the grotto gets dark again soon. The firefly's lantern
  blazes white right after a drop and dims as the light runs out.
- **Bubbles lobby:** a *Continue* button for the running game played last (like Blocks), and
  the levels entry reads just "Level 12" instead of "Levels · Level 12".
- **Snake, Bubbles, Cave Flyer:** the speed is chosen in the game settings only (gear button
  in the lobby's top bar, now also in Snake and Cave Flyer), no longer in the lobby.
- **Result dialog:** the share button is a square in the corner in the primary call-to-action
  colours, readable on every game's banner.
- **Size budget** for all JavaScript and CSS: 435 kB gzip (Shapes boards, Cave Flyer biomes,
  shared and daily puzzles).

### Security

- Dependencies: Vue 3.5.46, knip 6.48.0, npm-run-all2 9.1.0, CodeQL Action 4.39.4, zizmor
  1.33.1 (Dependabot).
- CI: `npm audit signatures` retries a registry fetch error (the attestation endpoint
  sometimes answers "OK" instead of JSON, at times for minutes) up to four times with growing
  pauses (about 5 minutes in all); a signature that does not verify still fails at once.

### Fixed

- **Shapes on shaped boards:** growing and falling pieces are no longer cut off at the edge of
  the board shape (the piece layer is masked instead of clipped), and the specials goal has its
  own icon.

- **Bubbles on narrow phones** (e.g. Galaxy S21 FE): the page could be scrolled in every
  direction. The particle layer reaches 40 px past the board and widened the page, so the
  browser zoomed out; the app now cuts off anything wider than the screen.

## [0.17.0] – 2026-11-29

Cave Flyer gets the Dark flight, spiders, spider webs on threads and wind currents, a gentler
flight and clearer obstacles; win and game over dialogs and shared images in each game's
look; Bubbles levels without stars.

### Added

- **Cave Flyer – Dark flight:** a second mode in which only the firefly's light shows the
  grotto; glow drops make it shine wider for a few seconds. Walls and hazards keep a faint
  outline in the dark, and glowing mushrooms, crystals and spider eyes shine through.
- **Cave Flyer – new elements in every mode:** spiders swinging on their threads (a passage
  always stays below them), spider webs hanging on one to three threads like real ones (only
  the web itself catches the firefly, not its threads) and wind currents that push up or
  down – shown as drifting streaks.

### Changed

- **Win and game over dialogs in each game's look:** a banner in the game's colour with its
  own motif (Sudoku grid, stars, paths, scales, flags, pipes, bubbles, pegs …) and its logo,
  a medal and confetti in the game's colours; Bubbles, Cave Flyer, Shapes and the card games
  turn the whole dialog into their scene – neon console, inked grotto, garden, felt table.
- **Bubbles levels without stars:** the win dialog and the lobby no longer show stars; the
  lobby shows the best level score instead.
- **Shared result images** match: the game's colour or scene with its motif and horizon,
  the medal in the game's colours and, for scene games, a panel in the scene's colours.
- **Cave Flyer flight:** gentler – the firefly sinks more slowly (falling at most 5 instead of
  7.5 units/s) and a fall is caught within a third of a second, so there is more time between
  presses. The grotto's walls wave more gently to match, and obstacles on opposite sides are
  further apart at higher speeds. Flights saved with the old cave are dropped.
- **Cave Flyer obstacles** are easier to see: brambles and stalagmites now share a dark body
  with a bright contour all round and a pale halo, and are drawn exactly as large as they hit;
  the background silhouettes are fainter so they are not mistaken for obstacles.

## [0.16.1] – 2026-11-29

Cave Flyer as the 19th game, Bubbles with slingshot controls, a hold slot, a reload
animation, clearer goals and fewer specials.

### Added

- **Cave Flyer** – the 19th game, a one-button cave flight: hold to rise, let go to sink and
  guide a firefly through an endless, winding grotto; dodge thorny brambles, stalagmites and
  spider webs and collect glow drops. Seeded, always passable caves (checked by a bot in the
  tests), three speeds including a calm one, portrait and landscape, a canvas renderer with
  a hand-inked look in deep blues – misty parallax layers, light shafts, glowing mushrooms,
  rim-lit walls, thorny brambles, crystal stalagmites, silk webs – and a round firefly with
  big eyes and a glowing lantern. Plan 24.
- **Bubbles hold slot:** put the current bubble aside on the left and take it back later (tap
  the slot or press C); a held bubble stays through shots and is saved with the run.
- **Bubbles reload animation:** after a shot the next orb slides from the pod into the chamber,
  the chamber ring flashes and a new orb pops into the pod.
- **Bubbles goal feedback:** a progress bar under the goal, and every step towards it flashes
  the panel, makes the count jump and shows the gain ("+3"); reaching the goal flashes green.

### Changed

- **Bubbles controls:** aiming works like a slingshot – press, pull down to aim (the shot goes
  the opposite way), let go to shoot; push back up above the press point to cancel.
- **Bubbles:** fewer specials – a nova mine every 12 hits in a row (was 8), a prism orb for 14
  bubbles in one shot (was 10), fewer asteroids in Endless and in the levels.
- **Bubbles:** the colour goal counts fallen bubbles too ("Bring down 5 green bubbles").

## [0.15.0] – 2026-11-28

Bubbles as the 18th game, full screen for the installed app on Android, smoother Snake and
Shapes.

### Added

- **Bubbles** – the 18th game, a bubble shooter: drag to aim, let go to shoot, bounce off the
  walls and pop three or more of a colour; everything that no longer hangs on the ceiling
  falls. Three modes: *Endless* (a new row after a few misses), *Levels* (generated levels
  with a goal, a shot limit and 1–3 stars – every level checked solvable by a bot) and
  *Against the clock* (the ceiling comes down on a clock, three speeds, pauses by itself).
  Earned bombs and rainbow bubbles, stones that only fall. Colour and symbol on every bubble
  (symbols can be switched off), an aim line in three lengths, full keyboard control and
  reduced motion. Plan 23.
- **Bubbles look:** a sci-fi scene – space backdrop with planet and neon horizon, the field
  as a holo panel, energy orbs with glyphs, a turning turret with a laser sight, nova mines,
  prism orbs and asteroids, particle bursts, shockwaves, rising points, praise words and
  console panels for score and goals.

### Changed

- Installed app on Android: full screen – the status and navigation bars are hidden (a swipe
  from the top or bottom edge shows them for a moment). Takes effect once Chrome has updated
  the installed app (usually within a day) or after reinstalling it. iPhone and iPad keep the
  normal view: Safari has no full screen for web apps.
- Shapes: gaps below a crate or chain are now filled by pieces sliding in diagonally from
  the neighbouring columns, instead of new pieces appearing there. Only cells no piece can
  reach still get new pieces in place.
- Shapes: an acorn can no longer be swapped with the piece below it without making a
  match. Like every other piece, it moves only through a swap that creates a match, and it
  falls when the pieces below it are cleared. Levels with acorns give a few more moves
  (about 4 to 5) to make up for it.

### Fixed

- Snake, open mode: the snake no longer seems to freeze for a moment when it comes out on
  the other side – head and tail now glide through the border.
- Snake: swipes are recognised more reliably – a quick flick counts even when it ends
  before the finger "moved" far enough, a swipe that starts diagonally waits for its clear
  direction instead of taking the wrong one, and a shorter swipe (18 px) is enough.
- Shapes: new pieces in cells no piece can reach popped up without animation. They now grow
  in their cell.

## [0.14.1] – 2026-11-26

Hotfix: the sitemap and other files open directly again in a browser that has the app.

### Fixed

- Files opened directly in a browser that already has the app (the sitemap, the licence
  notices, a preview image) showed the app's not-found page until the page was reloaded:
  the service worker answered every address with the app. It now leaves addresses with a
  file extension to the network.

## [0.14.0] – 2026-11-26

Snake as the 17th game, real addresses and German pages for search engines and link
previews, a faster start and fixes for players with zoom and reduced motion.

### Search engines and link previews (plan 21)

- **Real addresses:** every game has its own page – `/riddles/sudoku/` instead of
  `#/sudoku` – and every page exists in German too (`/riddles/de/…`). Old links (`#/…`,
  shared challenges, bookmarks, installed apps) keep working and are rewritten on start.
- **Stars** lives at `/stars/`; `/crowns` redirects.
- Every page is prerendered with its own title, description, canonical address, language
  alternates, link preview (image and text) and structured data, plus a short readable
  description and the rules – visible to search engines and link previews without
  JavaScript. A sitemap lists all pages.
- Shared challenge links point to the page in the sharer's language and show a preview
  with the game's logo.
- New description of the app (17 games instead of "Sudoku, Crowns and Shapes").
- Google Search Console verification.

### Added

- **Snake** – the 17th game and the first in real time: steer the snake, eat and grow
  without biting yourself. Three modes (Classic, Open with walls that lead to the other
  side, Maze with stones), three speeds that pay more points the faster they are, and a
  *Calm* speed that moves one step per input – no time pressure, with screen reader
  announcements. Swipe, direction buttons (on by default on touch screens) or keys; the game
  pauses by itself and never moves on without you. Reduced motion moves the snake cell by
  cell.
- Community files: [Code of Conduct](CODE_OF_CONDUCT.md) (Contributor Covenant 2.1),
  [Contributing guide](CONTRIBUTING.md), [Accessibility statement](ACCESSIBILITY.md) and an
  issue template for accessibility barriers; the bug report lists every game.

### Changed

- Faster start: the app loads only the texts of the language it shows (the other language
  follows when you switch, also offline), and the start page's code is one file instead of
  thirty small ones – 80 instead of 97 kB to load on the first visit.
- Shapes: rockets and the bomb no longer cover their fruit. A rocket is drawn in the colour
  and texture of its fruit (seeds, pores, the lemon tip, veins, petals, berries) and points
  the way it clears; the bomb is now a bundle of dynamite in the fruit's look, with black
  tape, fuse and flame. The kind to match stays visible at a glance, also without colour
  vision.
- Result dialog: "Share" is an icon button in the top right corner; "Game menu" and "Home"
  are icon buttons side by side in the same look in every game (named for screen readers),
  below the game's own actions. The menu is offered in every result, also after a lost
  round and after a mine hit.
- The header at the top is fully opaque; nothing scrolling underneath shows through.
- Installed app on Android: the manifest has dark system-bar colours (`color_scheme_dark`), so
  the navigation bar can turn dark while the phone is in dark mode – where the browser
  supports it, after Chrome updates the installed app (or after reinstalling it).
- Play views get their route values (`?new=`, variant / mode) as props instead of reading the
  route themselves.

### Fixed

- Shapes with reduced motion (e.g. Android's "Remove animations"): a move is shown step by
  step – the swap, the matched pieces fading, the refill – instead of jumping straight to
  the final board, which made one swap look as if half the board changed by itself.
- All games: a second finger on the board (e.g. a pinch to zoom in) no longer plays – no
  swap in Shapes, no move in Merge, no tap or long press in Mines, Pipes and Arrows, no
  stroke in Links, Nonogram and Stars, no drag in Blocks and the card games. Two-finger zoom
  now works on the boards too.
- "Share result" after a Blocks or Merge game (and Shapes Zen / Time) also without a new
  personal best: these games simply end with a score.
- Statistics no longer scroll sideways on narrow phones (e.g. Galaxy S21 FE); a wide table
  scrolls on its own.

## [0.13.2] – 2026-11-25

Hotfix release with the app-wide QA and cleanup (plan 20): accessibility, lifecycle fixes,
battery and performance, keyboard play in Links and Shapes.

### Changed

- The puzzle games share one lobby; "New game", the replace-game question and its buttons now
  read the same in every game (also in the card games, Sudoku and Blocks).
- Dialogs: Tab stays inside an open dialog and the page behind it can no longer be reached
  (also not by screen readers); Escape closes only the topmost dialog; every dialog has an
  accessible name (also the result and untitled confirm dialogs).
- Dark mode: text and icons on a game colour are dark (rules icon, Blocks banner were white on
  a light game colour).
- Touch targets of at least 44 px for the dialog and hint close buttons, the Mines and
  Nonogram tools and segmented buttons.
- Sudoku: leaving while a puzzle is being generated no longer counts a started game or saves
  it.
- Stars, Links, Nonogram, Shapes: a result dialog or score update still pending when leaving
  the game no longer fires afterwards.
- Pipes and Water Sort: Ctrl/⌘+Z undoes, like in the other games.
- Stars, Links, Nonogram, Sudoku: merely opening a puzzle no longer saves it or counts it as
  started – like in the other games, a game counts (and the menu offers *Continue*) only after
  the first move. The started/solved numbers in the statistics are now comparable.
- Home no longer shows *Continue* for a stored game that the game itself cannot load (e.g.
  from an old version).
- Battery: Water Sort's liquid only moves in the picked-up tube and briefly after a pour; the
  garden behind Shapes and its special pieces rest while a dialog is open or nobody plays;
  game clocks redraw once per second instead of five times; puzzle generators are shut down
  after 30 s without work.
- Smoother dragging of cards (no re-render of the table per pointer move) and Blocks pieces;
  the app bar no longer blurs the page scrolling under it.
- A puzzle generator that hangs is replaced after 60 s and the puzzle is made on the main
  thread instead.
- Installed app: also looks for a new version when it comes back to the foreground (at most
  every 30 minutes).
- Correct singular forms: "1 card", "1 mine left", "1 deal left", "1 block" and so on (also
  in German).
- Shapes: the result dialog offers *Share result* again.
- Card games turn to the landscape layout when the phone is rotated, also in the installed
  app on Android (the manifest no longer locks portrait; portrait is requested at runtime).
- Theme "System": browser and status bar colours follow the phone's dark mode right from
  the start (one theme colour per system theme).
- The win dialog fits on a phone screen without scrolling: results in two columns, actions
  side by side, the shared image is no longer shown in it (it is still shared along).
- Keyboard play in Links (arrow keys move a cursor, Enter or Space starts and ends a line,
  arrows draw) and Shapes (arrow keys move a cursor that reads out the piece, Enter or Space
  picks a piece and swaps it with a neighbour).
- Radio groups and tabs (segmented buttons, the Mines and Nonogram tools, the game picker in
  the settings) are one tab stop; arrow keys, Home and End choose.
- After a page change the keyboard focus moves to the page heading (screen readers read it)
  and the browser tab shows the page name.
- Mines and Nonogram tools look like the other segmented buttons.
- Sudoku and Stars share one hint card.
- Reduced motion also stops animations that lacked their own switch.
- Snackbars (e.g. after *Share result*) appear above an open dialog instead of behind its
  dimmed backdrop.
- The home page draws the gradients of the 16 game logos once instead of once per logo
  (12 instead of ~200 gradient definitions); Stars and Shapes obstacles likewise.
- Sudoku keeps at most 500 undo steps in the save (it grew without bound before).

## [0.13.1] – 2026-11-25

The tag `v0.13.0` was set before the release was prepared and never published; 0.13.1 is
the first release with these changes.

### Added

- *Share result* in the win dialog of every game: shares a challenge link (game, difficulty,
  time or points). The link opens the game's lobby with a challenge note and the difficulty
  marked – it never replaces a running game. Installed apps open such links where the browser
  supports it (`handle_links`, `launch_handler`).
- The shared result comes with an image (1080 × 1080): golden trophy, game logo, difficulty,
  result and a "personal best" badge; shown as a preview in the win dialog.
- Plan 19: evaluation of shared puzzles via seed links.
- Design guide (`docs/design-guide.md`) for the app and all games.
- Shapes in a garden look: glossy pieces, a garden scene behind the board, a wooden board
  frame and a game-style HUD. Particles when pieces pop and obstacles break, pieces squash when
  they land, the board shakes for bombs, praise for cascades ("Great!"). Garden-bed target
  tiles, chains with a padlock; after a lost level the pieces tumble off the board. The rules
  show every special and obstacle with a label.
- End of a game: wins are celebrated with confetti, rays and popping stars; a lost game gets
  a little rain cloud and a soft shower.
- Every lobby has a banner in its game's colour and a matching background motif.
- Water Sort: test tubes with a lip, shaded liquid with wavy, moving borders between the
  colours, an animated pour (the tube flies over, tilts and pours) and a cork on finished tubes.
- Inside a game (lobby and play view) buttons, selections and highlights use the game's colour
  instead of the app's violet. One "Continue" bar for all lobbies; square mode cards with a
  plain play triangle.
- Mines: glossy meadow tiles on sand (higher contrast), new flag and mine artwork.
- Stars: glossy golden stars on flat region tiles, a sparkle when a star is placed and a
  livelier win animation.
- Game logos share one look (square tiles with a glaze; Stars, Mines, Water Sort, Code
  Breaker, Blocks and Shapes redrawn in their game's style; Solitaire, Spider and FreeCell got
  their own motifs). Square corners on the home screen, mode cards, rules and switches.
- Water Sort: when several layers are poured, they fill up one after the other, bottom up.

### Changed

- Material Design with square corners for the whole UI (games' boards and pieces excepted):
  elevation levels, state layers and a ripple on all controls, Material 3 buttons (filled,
  outlined, text), switches, segmented buttons with a check mark and a snackbar.
- Settings → Games: hidden games move into a collapsible "Hidden games" list below the
  sortable list (shorter page); showing a game again puts it back at its old place.

### Fixed

- Settings on desktop: the game picker under *Game settings* scrolls with the mouse wheel and
  can be dragged with the mouse; reordering games scrolls the page when dragging near the
  edge or with the wheel.

## [0.12.0] – 2026-11-25

### Added

- Four card games on a shared card engine: **Solitaire** (draw 1 or 3, unlimited or limited
  passes), **Spider** (1, 2 or 4 suits), **FreeCell** (4, 3 or 2 free cells) and **TriPeaks**.
  Original card design, drag & drop or tap, full keyboard support, unlimited undo, hints from a
  solver, *Only solvable deals*, scoring by **time or points**, optional four-colour suits.
- Statistics show best time and high score for the card games.
- Card games in landscape: a wide layout with stock and foundations beside the columns, card
  size also fitted to the height (no page scrolling), status and toolbar at the side on low
  screens; long columns are squeezed further before the table scrolls. The installed app may
  rotate to landscape in the card games (elsewhere it stays in portrait).

### Changed

- Pipes: Expert is now a 7×8 board with **three sources** – each network has its own colour
  and number, and networks must not connect. The old 10×12 board was too fiddly on phones;
  saved 10×12 games are discarded.
- Size budget for all JavaScript/CSS raised from 280 to 360 kB (gzip) for the card games.

## [0.11.0] – 2026-11-24

### Added

- New game **Mines**: reveal every cell without a mine, numbers count the mines around a
  cell. Every board is generated so that it can be solved by logic alone – no guessing.
  Four difficulties (8×10 to 12×18), pre-opened start area, *Reveal*/*Flag* tool with long
  press for the other action, chord on numbers, hints that explain the next logical step,
  *Check* for wrong flags, and *Undo move* after a mine hit (counts as a mistake).
- New game **Pipes**: turn the tiles until the water reaches every pipe without open ends.
  5×5 to 10×12, lock tiles with a long press, undo and hints.
- New game **Water Sort**: pour coloured water between tubes until every tube holds one
  colour. 4 to 12 colours, every level checked by a solver, unlimited undo, hints that always
  lead to the goal, letters on the layers (can be turned off).
- New game **Code Breaker**: find the hidden colour code from the dots after each guess.
  Four difficulties (4–6 pegs, 6–8 colours), every colour with its own shape, hints that fill
  in a code fitting all clues, optional guess check and count of possible codes.

## [0.10.0] – 2026-11-23

### Added

- Imprint page (home screen footer and Settings → About)
- Settings → About → *Third-party licences*: licence notices of all bundled open-source
  packages (`licenses.txt`, generated at build time and checked by `check-dist`)

### Changed

- *Crowns* is now **Stars**: stars instead of crowns, vivid and clearly distinguishable
  region colours in both themes (stars and marks keep at least 4.5:1 contrast), new star tile
  in the app icon. Saved games and statistics are kept.
- Privacy notice: legal basis for storing data on the device (§ 25 TDDDG), transfer of
  connection data to the USA (GitHub) and storage duration

## [0.9.1] – 2026-11-23

Version 0.9.0 was not released (its tag was pushed before the version bump).

### Added

- Privacy notice: controller details (name, postal address, email) as required by the GDPR,
  legal basis of the hosting and the data subject rights incl. the right to lodge a complaint

### Changed

- Nonogram: the 15×15 and 15×20 grids are gone (too small to tap on phones); *Hard* is now
  10×15 (portrait), *Expert* is no longer offered. Running games of the removed sizes are
  discarded.
- Links: new 12-colour palette with clearly distinguishable colours in both themes
  (letters A–L), fewer colours per puzzle (Hard 7–9, Expert 10–12)
- Shapes: the home screen no longer shows *Continue* for a running Zen game

## [0.8.0] – 2026-11-23

### Added

- Settings → About: *Check for updates* looks for a new version right away and installs it
  directly (or reports that the app is up to date)

- CI: end-to-end and accessibility tests (Playwright + axe, WCAG 2.2 AA) of the production
  build on desktop and mobile, in light and dark mode, including an offline start
- CI: workflow lint (actionlint, shellcheck) and workflow security audit (zizmor),
  `.editorconfig` check, secret scan of the full history (gitleaks), OSV-Scanner as a second
  vulnerability database, unused code and dependencies (knip), build output checks (CSP, no
  source maps or `eval`, size budgets) and a weekly scheduled run

### Fixed

- Accessibility: higher text contrast for game taglines and the *Delete all data* button
  (light theme), label for the backup file input

### Security

- CI: no dependency caches in jobs that build release artifacts (cache poisoning)

## [0.7.0] – 2026-11-23

### Changed

- The share button uses the share icon of the operating system: a box with an upward arrow on
  Apple devices, three connected nodes on Android, Windows and others.
- Sudoku: "How to play" describes the selected grid (9×9 with 3×3 boxes or 6×6 with 2×3 boxes).
- Arrows: a freed arrow now slides out along its own path – the head flies ahead, the tail follows
  the bends and the arrow leaves the board as a straight line.

## [0.6.0] – 2026-11-23

### Added

- Statistics: overview (games played, completion rate, days played, day streak, solving
  time, favourite game) and per game an icon, last-played date and key figures; average score
  for score games
- Privacy notice in the app (Settings → Your data, link on the home screen)
- Share button on the home screen (share sheet or copy link)
- Rules button in Sudoku, Shapes, Merge and Blocks games, like in the other puzzles

### Changed

- Game rules are shown in a collapsible card (collapsed by default) – above the menu before
  the first game, below it afterwards – in all games, including Sudoku, Shapes and Blocks
- Mini Sudoku: the info text in the menu was removed

### Security

- CSP build plugin: robust inline-script detection (CodeQL js/bad-tag-filter)
- Web Worker RPC: origin and message-shape check (CodeQL js/missing-origin-check)

## [0.5.0] – 2026-11-22

### Added

- New game **Blocks**: place three pieces at a time on an 8×8 board and clear full rows and
  columns; combos, board-clear bonus, drag & drop with preview, tap-to-place and keyboard
- **Check** button in Sudoku, Nonogram and Crowns: highlights wrong entries and counts each
  mistake once; mistakes are shown in the result
- Settings button on every game's start page (not shown while a game is running)
- Settings → Game settings: pick a game, then change its options (deep link `?game=<id>`)
- Arrows: option *Colour by direction*
- Shapes: juice splashes, rocket beams and bomb shockwaves; points fly to the score

### Changed

- Shapes: new fruit-and-garden pieces (strawberry, orange, lemon, leaf, flower, grapes) in
  more saturated colours, rocket / bomb / rainbow-ball specials, wooden crates, acorn items
- Mistakes are no longer shown right away in Nonogram and Crowns (instant mode is an option,
  off by default)
- Arrows: all arrows share one colour by default (colours per direction gave the order away)
- Icons: Links endpoints aligned, Arrows icon redrawn without overlapping arrows
- Games plug in through one module list (`src/games/modules.ts`): registry, routes, texts
  and the `GameId` type are derived from it

## [0.4.0] – 2026-11-20

### Added

- New game **Arrows**: tap arrows in the right order so they slide off the board (6×6 to
  12×12, always solvable, 3 lives, hints, statistics)
- New game **Merge**: slide and merge number tiles on 3×3, 4×4 or 5×5 (targets 256 / 2048 /
  4096, keep playing afterwards), swipe and keyboard control, best score and highest tile
- New game **Nonogram**: 5×5 to 15×20, every puzzle unique and solvable by line logic,
  optional mistake check, explained hints, undo, statistics
- Settings → Games: show/hide games and change their order by drag & drop (keyboard: arrow
  keys on the handle); home screen, statistics and game settings follow the selection

## [0.3.1] – 2026-11-20

### Fixed

- Shapes: opening a mode without playing no longer leaves a permanent *Continue* on the home
  screen; Zen can be ended from the pause menu (*End game* records the score)

## [0.3.0] – 2026-11-20

### Security

- Patched `minimatch`/`glob` in build tooling via npm `overrides` (GHSA-g3hv-75wg-m249,
  GHSA-3g3m-2fjr-6pw4; development dependencies only, not shipped)

### Added

- New game **Links**: connect pairs of coloured dots, fill every cell (5×5 to 11×11,
  unique solutions, hints, undo, move counter with *perfect* rating)
- Sudoku: **Mini 6×6** mode (digits 1–6, 2×3 boxes) with its own difficulties, saves and
  statistics
- Sudoku and Crowns: **undo** (unlimited, saved with the game, Ctrl/Cmd+Z)
- Shapes levels: **obstacles and objectives** – chains, crates (1–2 hits), target tiles and
  drop items that have to reach the bottom row
- *Home* button in the result dialogs of all games

### Changed

- Shapes levels are played in a row: each won level unlocks the next one; no level select,
  stars or replays. Clearer level HUD (moves left, goal cards with progress)
- Game rules move below the menu once a game has been played (Crowns, Shapes)
- Home screen without the tagline

### Fixed

- Toasts no longer stack up or cover dialog buttons (only the newest is shown, below dialogs)
- Back button sometimes needed two taps (duplicate history entry after a finished game, and a
  late navigation after leaving a game while a puzzle was being generated)

## [0.2.0] – 2026-11-20

### Added

- *Install app* button on the home screen (native install dialog on Android/Chromium,
  step-by-step instructions on iOS/iPadOS); hidden when the app is already installed

### Changed

- Deployment is driven by the version number: only a signed tag `vX.Y.Z` (matching
  `package.json` and the changelog, on `main`) deploys and creates a GitHub Release with SBOM

### Fixed

- Crowns: crowns and marks no longer change the cell size and distort the board
- Crowns: taps and drags always hit the cell under the finger (browser hit testing instead
  of geometry that ignored the board border and uneven rows)
- Sudoku: grid rows and columns stay equal regardless of cell content

### Security

- CI deploys only after supply-chain checks (lockfile sources/integrity/licenses, registry
  signatures, npm audit), CodeQL and all tests pass; dependency review on pull requests
- GitHub Actions pinned to commit SHAs, least-privilege permissions
- Dependabot for npm and GitHub Actions with release cooldown; `min-release-age` and
  `engine-strict` in `.npmrc`
- CycloneDX SBOM (`/sbom.cdx.json`) and signed build-provenance/SBOM attestations per deployment
- Strict Content-Security-Policy and `no-referrer` policy in the production build
- SECURITY.md with private vulnerability reporting, security documentation incl. voluntary
  CRA alignment, issue/PR templates, CODEOWNERS
- Repository configuration as code (`scripts/github/configure-repo.sh`, `.github/rulesets/`)

## [0.1.0] – 2026-11-20

### Added

- Installable, offline-capable PWA shell (Vue 3, TypeScript, Vite, Workbox) for GitHub Pages
- Home, settings and statistics screens; German and English; light and dark theme;
  reduced-motion support
- Local persistence with resume, statistics and JSON backup export/import
- **Sudoku** with four difficulties, unique solutions, notes and explained hints
- **Crowns** (one crown per row, column and region) from 6×6 to 10×10
- **Shapes** match-3 with Zen, Time and Levels modes, special pieces and combos
- CI and deployment workflow for GitHub Pages
