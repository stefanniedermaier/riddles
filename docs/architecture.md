# Architecture

Riddles is a single-page application built with Vue 3, TypeScript and Vite, packaged as a
PWA with vite-plugin-pwa. There is no backend: the app is a set of static files on GitHub
Pages, and all state lives in the browser's `localStorage`.

```
┌──────────────────────────────── Browser ────────────────────────────────┐
│                                                                         │
│  App shell (src/App.vue, router.ts, views/)                             │
│    ├─ Home · Settings · Statistics · Privacy · Imprint                  │
│    └─ Game routes ── src/games/<id>/routes.ts (lazy-loaded chunks)      │
│                                                                         │
│  Games (src/games/<id>/)                                                │
│    ├─ *.vue            rendering + input                                │
│    ├─ logic/           pure TypeScript: rules, generators, solvers      │
│    └─ *.worker.ts      generator running in a Web Worker                │
│                                                                         │
│  Core (src/core/)  game state: rng · storage · settings · stats · pool  │
│                      · worker RPC · timer · save slots · history        │
│                    sharing & daily: seeded · daily · share · records    │
│                    UI & focus · effects · platform (i18n, theme, PWA)   │
│                    cards/: shared engine of the card games              │
│                                                                         │
│  localStorage  "riddles:*"          Service worker (Workbox precache)   │
└─────────────────────────────────────────────────────────────────────────┘
```

## Guiding principles

From the kick-off (plan 01) and still in force:

1. **Pure, testable game logic.** Everything in `src/games/*/logic/` is framework-free
   TypeScript with unit tests (Vitest). Vue components only render state and forward input.
2. **Deterministic generation.** All generators take a seed (`core/rng.ts`). The same seed
   gives the same puzzle – bugs are reproducible, tests stable, and shared links and the daily
   puzzle work without a server.
3. **Never block the UI.** Expensive generation runs in a Web Worker, and the next puzzle per
   difficulty is prefetched (`core/pool.ts`), so *New game* is instant.
4. **Mobile first.** Touch targets of at least 44 px, safe-area insets, no accidental zoom or
   pull-to-refresh, offline after the first visit.
5. **Small footprint.** Few runtime dependencies (Vue, Vue Router), no UI kit, no web fonts,
   no external assets; icons and game art are inline SVG. Size budgets are checked in CI.
6. **Local data only.** `localStorage` with namespaced, versioned keys; export/import as JSON.
   No accounts, no backend, no tracking.

Lasting decisions: the app speaks German and English (device language by default, switchable);
code comments and all documentation are in English; MIT licence. The games use well-known,
generic puzzle mechanics – names, artwork, colours and layouts are original, nothing is copied
from commercial titles.

## Directory layout

| Path                    | Content                                                         |
| ----------------------- | --------------------------------------------------------------- |
| `src/main.ts`           | Bootstraps theme, i18n, router and the app                      |
| `src/App.vue`           | `<RouterView>`, PWA update banner, What's new dialog, toast host |
| `src/router.ts`         | Core routes + routes contributed by the games (history mode, see *Addresses*) |
| `src/core/`             | Framework-light building blocks shared by all games             |
| `src/components/`       | Shared UI components (app bar, buttons, dialogs, icons …)       |
| `src/views/`            | Home, settings, statistics, privacy, imprint, not-found         |
| `src/i18n/`             | Shell texts (`en.ts`, `de.ts`) and the merged message catalogue |
| `src/games/`            | One folder per game + `modules.ts` (the list) + `registry.ts`   |
| `src/styles/`           | Design tokens (CSS custom properties) and base styles           |
| `public/`               | Logo, favicon, generated PWA icons and link preview images (`og/`) |
| `scripts/`              | Build checks, the search engine pages (`seo.ts`, `prerender.ts`) and asset generators |

## Core modules

One line per module, from its header comment. Grouped by purpose:

**Game state**

| Module               | Responsibility                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `rng.ts`             | Seeded PRNG (mulberry32). `createRng(seed)`, serialisable state, `hashSeed(...)` to derive seeds. |
| `storage.ts`         | Prefixed, fault-tolerant JSON storage, `usePersistentRef`, export/import of all data, persistent-storage request. |
| `settings.ts`        | Global settings (language, theme, motion) and `useGameSettings()` for per-game options.          |
| `migrations.ts`      | One-off, idempotent migrations of stored data at start-up; games add steps via `GameDescriptor.migrate`. |
| `saveSlot.ts`        | A storage slot for one running game: key and validation in one place (home, lobby, play view).   |
| `stats.ts`           | Started/finished counters, best and total times, best scores per game and variant; days played.  |
| `pool.ts`            | Keeps one pre-generated puzzle per difficulty so new games start instantly.                      |
| `worker.ts`          | Promise-based Web Worker RPC with main-thread fallback.                                          |
| `timer.ts`           | `useStopwatch` / `useCountdown`, automatically paused while the app is hidden.                   |
| `history.ts`         | Undo history for cell boards (only the changed cells per step, small enough to persist); histories are kept out of Vue's reactivity (`rawHistory`, `pushStep`, `dropLastStep`). |
| `usePuzzleSession.ts`| The life cycle of a puzzle game's play view: new / resume / shared seed, saving, timer, win, daily result.         |
| `useArcadeSession.ts`| The life cycle of an arcade game's play view (endless runs): new / resume, saving after the first move, records, pause, menu and result state. |
| `arcadeStore.ts`     | Arcade records and settings: level progress, the speed of a mode's best score, the speed setting of new runs. |
| `grid.ts`, `bits.ts` | Square-grid helpers (rows, columns, neighbours, arrow-key cursor `gridCursorTarget`) and bit helpers for candidate masks. |
| `guards.ts`          | Small type guards for validating persisted data.                                                 |
| `check.ts`           | Toast text after *Check*: no mistakes, one or several.                                           |
| `tutorial.ts`        | Interactive tutorials: steps over a game's own state and moves (offer / after move / event / next), finished tutorials. See [tutorials](tutorials.md). |

**Sharing and the daily puzzle**

| Module               | Responsibility                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `seeded.ts`          | Shared puzzles: seeds in links (base 36) with the generator version, the origin of the running puzzle. |
| `daily.ts`           | The daily puzzle: seed from the local date, results and streaks, the home screen's row.          |
| `share.ts`           | Sharing the app link and a result as a challenge link (Web Share API or clipboard).              |
| `useResultShare.ts`  | Sharing a result with text, challenge link and image (result dialog, lobby's daily card).        |
| `records.ts`         | Personal records of a game (best time / high score per variant) from the statistics.             |
| `useRecordsShare.ts` | Sharing the personal records as an image in the game's look.                                     |
| `shareImage.ts`      | Renders the 1080 × 1080 result / records image in the game's look.                               |
| `resultThemes.ts`    | The look of a game's result (dialog and image): colours, scene and motif tile per game.          |

**UI and focus**

| Module               | Responsibility                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `dialogs.ts`         | Stack of open modal dialogs: Escape closes the topmost, focus trap, page `inert` behind.               |
| `routeFocus.ts`      | After a route change: focus the new page's heading and set the document title.                   |
| `rovingFocus.ts`     | Arrow-key navigation for radio groups and tab lists (roving tabindex).                           |
| `navigation.ts`      | Returns to a target route without piling up history entries.                                     |
| `dragScroll.ts`      | Horizontal strips usable with a mouse (wheel scrolls sideways, drag to scroll).                  |
| `touchGuard.ts`      | Counts fingers on a board, so a two-finger gesture (pinch to zoom) never counts as a move.       |
| `useGridPointer.ts`  | Pointer input of the grid boards: cell under the pointer, tap / long press / right click, strokes across cells. |
| `input.ts`           | Arrow keys / WASD as directions, ignoring keys typed into form fields, swipe detection.         |
| `gameAccent.ts`      | The app's accent colour follows the game while its lobby or play view is shown.                  |
| `toast.ts`           | Short non-blocking notifications (rendered by `ToastHost.vue`).                                  |
| `format.ts`          | Durations, numbers and dates, locale-aware.                                                      |

**Effects**

| Module               | Responsibility                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `particles.ts`       | A tiny 2D particle system on a `<canvas>`: juice drops, sparks, stars, confetti; `useParticleLayer` wires it to a board. |
| `frameLoop.ts`       | The `requestAnimationFrame` loop of the real-time games; long frames count as 250 ms at most.    |
| `ripple.ts`          | Material ripple for the app's UI controls (one delegated listener).                              |
| `stillness.ts`       | "Still" mode (`<html data-still>`) that pauses decorative endless animations while a dialog is open or the player is idle. |
| `svgDefs.ts`         | Shared SVG gradients defined once in the document and referenced by id.                          |

**Platform**

| Module               | Responsibility                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `i18n.ts`            | Typed `t(key, params)`; locale from settings, page or device language; loads only that language's texts; keeps `<html lang>` in sync. |
| `theme.ts`           | Resolves light/dark and reduced motion; sets `data-theme` / `data-motion` and the theme-color meta. |
| `orientation.ts`     | Portrait lock only where essential (Tilt Maze's play view); everything else follows the device. |
| `framing.ts`         | Clickjacking protection: inside another page's frame the app does not start but links to itself. |
| `install.ts`         | *Install app*: keeps `beforeinstallprompt` (Chromium), instructions elsewhere (iOS).             |
| `update.ts`          | App updates via the service worker (prompt strategy, *Check for updates*).                       |
| `whatsNew.ts`        | Remembers the last seen version and lists the release notes since then.                         |
| `releaseNotes.ts`    | Player-facing release notes per version, newest first.                                          |
| `site.ts`            | The public structure of the site: base path, language prefix, links of older versions.           |
| `pageMeta.ts`        | Keeps title, description, canonical and `hreflang` in step while navigating.                     |
| `legal.ts`           | Provider details shown in the privacy notice and the imprint.                                    |

**Card games** (`core/cards/`, see [cards.md](games/cards.md))

| Module               | Responsibility                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `cards/cards.ts`     | Playing cards: decks, seeded shuffle, compact pile slots (face up / face down).                  |
| `cards/game.ts`      | The `CardRules` contract: a game is a pure state machine `deal → apply(move)`; save key, replay, points. |
| `cards/solver.ts`    | Generic patience solver: depth-first search with transposition table and node budget.           |
| `cards/worker.ts`    | Worker requests of all card games: a solvable deal, a solution from the current position.       |

## How a game plugs in

A game lives entirely in `src/games/<id>/`. Its `module.ts` is the **game API**: a
`GameModule` (`src/games/module.ts`) created with `defineGame({ id, descriptor, routes })`,
built from two files; the texts sit next to them:

| File         | Exports                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------- |
| `index.ts`   | `descriptor: GameDescriptor` – variants, stat kind, `hasSavedGame()`, optional settings panel  |
| `routes.ts`  | `routes: RouteRecordRaw[]` – usually a lobby (`/<id>`) and a play view (`/<id>/play`)          |
| `i18n.ts`    | `en` message object (namespace `<id>`); German in `i18n.de.ts` (`de`, same keys)             |

Texts are bundled **per language**, not per game: `src/i18n/locales/messages.<lang>.ts`
collects the shell texts and every game's texts of one language into a chunk of its own.
The app loads only the active language before it mounts (`loadLocale` in `core/i18n.ts`; the
pages preload the file), and the other one when the language changes – until it is there,
the previous language stays on screen. The service worker precaches both.

The start page's code is one chunk (`codeSplitting` group `$initial` in `vite.config.ts`);
without it the bundler splits off every module that lazy chunks share into a tiny file.

Play views never read the route themselves: their route record passes the path params and
`?new=<variant>` as props (`playProps` in `src/games/routes.ts`; `newGame`, plus e.g. `variant`
or `mode`). Tests can mount a play view with `props: playProps(route)`.
`?new=`, `?seed=` and `?daily=` are honoured only when navigating inside the app: opened
directly from outside (a link, a bookmark), a play view URL with `?new=` goes to the game's
lobby instead (`guardNewGameLink`), so no link can discard a saved game. Arcade play views
are created afresh per mode with `keyedBy(param, loader)` (`src/games/keyedView.ts`).

**Shared building blocks of the views.** Puzzle games: `usePuzzleSession` +
`components/PuzzleLobby.vue` (Sudoku included, its grid switch in the lobby's `header` slot).
Card games: `components/cards/CardGameView.vue` + `CardGameLobby.vue`. Arcade games:
`useArcadeSession` + `components/ArcadeLobby.vue`, with `ArcadeBar.vue` (rules and pause
buttons), `PauseMenu.vue`, `ArcadeHud.vue`, `ArcadeMain.vue` and `DirectionPad.vue`.
Tutorials: `components/TutorialCoach.vue`, `TutorialOffer.vue`, `useLobbyTutorial.ts` and, for
the card games, `cards/CardTutorialView.vue`; each game adds `logic/tutorial.ts`, a
`<Game>Tutorial.vue` and the route `tutorialRoute(...)` – see [tutorials](tutorials.md).

`src/games/modules.ts` is the **only list of games**. Everything else is derived from it:

```
games/<id>/module.ts ──▶ games/modules.ts ──┬─▶ GameId type
                                            ├─▶ registry.ts (descriptors, routes) ──▶ router, views
                                            └─▶ i18n/index.ts (texts, typed keys)  ──▶ t()
```

The home screen, statistics and settings views are generated from the registry – they
contain no game-specific code. A game's settings are rendered by
`components/GameSettingsPanel.vue`: the game's own panel (`settingsComponent` in the
descriptor) followed by the options every game shares – today the *Daily puzzle on the home
screen* toggle for games with `seeded`. `games/settingsPanels.ts` loads the panel
(`ownSettingsPanelOf`) and decides whether a game has settings at all (`hasSettings`: an own
panel or `seeded`); the settings view (*Settings → Game settings*) and the settings button in
each lobby (`GameSettingsButton.vue`) both use it, so Pipes shows a settings button although it
has no options of its own. Message keys stay fully typed (`t('sudoku.name')`), and
`defineGame` rejects German texts whose keys differ from the English ones. The text
catalogue is built on first use, because game descriptors import `t` (building it while
the modules load would be an import cycle). `src/games/__tests__/modules.test.ts` checks
that ids are unique, match the descriptors and that routes stay under `/<id>`.

`src/games/layout.ts` holds the player's choice of **which games are shown and in which
order** (Settings → Games, drag & drop). `visibleGames` drives the home screen, statistics
and settings sections; games added in an update are appended (enabled) automatically.
Hidden games keep their saves and statistics.

## Puzzle generation flow

```
Lobby ──"Hard"──▶ Play view ──pool.take('hard')──▶ cached puzzle? ── yes ──▶ start
                                    │                    │
                                    │                    no
                                    ▼                    ▼
                          refill in background   worker: generate(difficulty, seed)
                          (Web Worker)                   │
                                                         ▼
                                                       start
```

- Generators are pure functions of `(difficulty, seed)`, so every puzzle can be reproduced
  from its seed (handy for bug reports and tests).
- Generation runs in a module Web Worker (`new Worker(new URL(...), { type: 'module' })`); if
  workers are unavailable it falls back to the main thread.
- `pool.ts` stores one ready puzzle per difficulty in `localStorage`, so after the first
  game a new puzzle is usually available instantly – also offline.

## Shared puzzles and the daily puzzle (plan 19)

Games whose puzzle follows from a seed – the logic puzzles, the card games, Cave Flyer and
Tilt Maze – declare `seeded` in their descriptor: the **generator version**, the variant of the daily
puzzle and the play route of a given puzzle.

- **Links:** after a win, the share button sends a challenge link into the lobby with the
  puzzle's seed and the generator version (`?challenge=hard&result=4:12&kind=time&seed=k3j2&gv=1`,
  plus `daily=<date>` for the daily, `d=<metres>&speed=<speed>` for Cave Flyer). The lobby
  (`components/LobbyShared.vue`) offers *Play this puzzle*; a link of another generator version
  offers a new puzzle of the same difficulty instead. Nothing starts by itself, and a running
  game is only replaced after a confirm.
- **Origin:** before the play view starts the puzzle (`?new=<variant>&seed=<base 36>`), the
  lobby stores where it came from (`core/seeded.ts`, `shared:origin:v1`: the friend's result,
  the daily's date, Cave Flyer's speed). It is matched by seed, so it is forgotten as soon as
  another puzzle is played. The result dialog shows the friend's result to compare and the
  daily streak.
- **Daily:** `core/daily.ts` – the seed is `hashSeed('daily', game, variant, date)` with the
  device's local date; results per game and day in `daily:v1` (a time counts once, a score
  keeps the best of the day, both with the puzzle's seed – for card games the final deal – so
  the lobby's daily card can still share it later); streaks for the statistics view; the home
  screen lists the games whose daily is still open, the longest current streak first, without
  the games whose daily is switched off in their settings (`daily:home:v1`; the toggle is added
  to every seeded game's settings by `GameSettingsPanel.vue`). Card games grow the daily seed
  into a solvable deal with their solver (`dealFrom`), deterministically, so everyone gets the
  same deal.
- **Sharing** (`core/useResultShare.ts`): text, challenge link and result image, used by the
  result dialog and the lobby's daily card. **Personal records** (`core/records.ts`: best time /
  high score per variant from the statistics) are shared as an image in the game's look – the
  result card with one row per variant (`renderResultCard({ records })`) – with "Can you beat
  them?" and a link to the game (`core/useRecordsShare.ts`, `components/ShareRecordsButton.vue`):
  from the trophy button in each lobby's app bar and per game in the statistics view.
- **Golden tests** (`games/__tests__/seeded.golden.test.ts`) hash the puzzles of fixed seeds
  per game: a generator change fails them until the game's `seeded.version` is bumped (old
  links then offer a new puzzle).

## State & persistence

All keys are prefixed with `riddles:`. Versioned keys (`…:v1`) are ignored after an
incompatible format change instead of crashing the app.

| Key                          | Content                                     |
| ---------------------------- | ------------------------------------------- |
| `settings`                   | Language, theme, motion                     |
| `stats:v1`                   | Statistics of all games                     |
| `activity:v1`                | Days with at least one game (streaks in the statistics, at most 400 days) |
| `gameLayout:v1`              | Order of the games and hidden games         |
| `daily:v1`                   | Daily puzzle results per game and day (with seed and generator version) |
| `daily:home:v1`              | Games whose daily is not listed on the home screen |
| `shared:origin:v1`           | Origin of the puzzle being played (friend's result, daily date, Cave Flyer speed), matched by seed |
| `app:seenVersion`            | Last app version the player saw (*What's new*) |
| `tutorial:done`              | Games whose tutorial was finished or skipped (only decides the first-start question) |
| `<game>:settings`            | Game-specific options                       |
| `sudoku:current:v1`          | Running Sudoku game                         |
| `sudoku:pool:v1`             | Pre-generated Sudoku puzzles                |
| `sudoku:mini:current:v1`     | Running Mini-Sudoku game (pool: `sudoku:mini:pool:v1`) |
| `crowns:current:v1`          | Running Stars game (formerly Crowns; the keys keep the id `crowns`) |
| `crowns:pool:v1`             | Pre-generated Stars puzzles                 |
| `links:current:v1`           | Running Links game                          |
| `links:pool:v1`              | Pre-generated Links puzzles                 |
| `nonogram:current:v1`        | Running Nonogram game (pool: `nonogram:pool:v1`) |
| `arrows:current:v1`          | Running Arrows game (pool: `arrows:pool:v1`, settings: `arrows:settings`) |
| `merge:current:<variant>:v1` | Running Merge game per variant; `merge:records:v1` = highest tiles |
| `blocks:current:v1`          | Running Blocks game                         |
| `snake:current:<mode>:v1`    | Running Snake game per mode; `snake:records:v1` = speed of the best score, settings: `snake:settings` |
| `caveflyer:current:<mode>:v3` | Running Cave Flyer flight (saved on every pause); `caveflyer:records:v1` = speed of the best score, settings: `caveflyer:settings` |
| `tiltmaze:current:v2`        | Running Tilt Maze game: the ball's run (the maze follows from its seed) and the clock, saved on every pause; settings: `tiltmaze:settings` |
| `bubbles:current:<mode>:v1` | Running Bubbles game per mode; `bubbles:progress:v1` = next level, `bubbles:records:v1` = speed of the best time score, settings: `bubbles:settings` |
| `mines:current:v1`           | Running Mines game (pool: `mines:pool:v1`, settings: `mines:settings`) |
| `pipes:current:v1`           | Running Pipes game                          |
| `watersort:current:v1`       | Running Water Sort game (settings: `watersort:settings`) |
| `crates:current:v1`          | Running Crates game: room with its solution and the move list (pool: `crates:pool:v1`, settings: `crates:settings`); *Way out* rooms: `crates:exit:current:v1` (pool: `crates:exit:pool:v1`) |
| `codebreaker:current:v1`     | Running Code Breaker game (settings: `codebreaker:settings`) |
| `<card game>:current:v1`     | Running Solitaire / Spider / FreeCell / TriPeaks game: seed, variant, moves (pool: `<game>:pool:v1`, settings: `<game>:settings`) |
| `shapes:current:levels:v3`   | Running Shapes level (other modes: `shapes:current:<mode>:v1`, settings: `shapes:settings`) |
| `shapes:progress:v3`         | Shapes: the level to play next              |

Settings → *Your data* exports all keys into one JSON file and imports it again
(see [privacy](privacy.md)).

## Addresses and search engines

- **Real paths** (`createWebHistory`): `/` (home), `/<slug>/` (game lobby),
  `/<slug>/play`, `/settings` … The slug is the game id unless the game was
  renamed (`src/games/slugs.ts`: Stars lives at `/stars`, id `crowns`; `/crowns` redirects).
- **German pages** run the same app under `/de/…` (`core/site.ts`: router base per
  page). While the language setting is *system*, the page language decides the app language
  (`i18n.ts`), so search engines get German content there; otherwise the setting wins.
- **Old hash links** (`#/sudoku?challenge=…`, used up to v0.13) are rewritten to paths in
  `main.ts` before the router starts (`rewriteLegacyHash`).
- **Prerendered pages:** `scripts/seo.ts` builds, from the app's own catalogues, the head
  (title, description, canonical, `hreflang`, Open Graph, Twitter card, JSON-LD) and a short
  static body (heading, game description, rules, links to all games) for every public page
  in both languages. The Vite build fills the English home page – the app shell – and
  `scripts/prerender.ts` writes all other pages, `404.html` (shell for unknown paths) and
  `sitemap.xml` after the build. The static body is hidden while JavaScript starts the app
  (`.js .prerender`) and replaced when it mounts. App pages (settings, statistics, privacy,
  imprint) are `noindex`.
- **In the app** `core/pageMeta.ts` keeps title, description, canonical and `hreflang` in
  step when navigating (home and game pages only).
- **Link preview images** (`public/og/<lang>/<game>.jpg`, 1200 × 630) are rendered from the
  real game logos by `npm run og-images` and committed.

## PWA

- `vite-plugin-pwa` generates the web manifest and a Workbox service worker that precaches
  every build asset (JS, CSS, icons, worker chunks) and the app shell `index.html`, which it
  serves for every navigation – any page, in either language, opens offline. The
  prerendered pages and preview images are for crawlers and are not precached.
- Updates use the *prompt* strategy: when a new service worker is waiting, the app shows
  an update banner; tapping *Update* activates it and reloads. Running games are saved
  continuously, so nothing is lost.
- *What's new* (`src/core/whatsNew.ts`, `WhatsNewDialog.vue`): the app stores the last
  version the player saw (`app:seenVersion`). After an update it lists the release notes
  (`src/core/releaseNotes.ts`) of every version since then; a fresh install shows nothing.
- iOS specifics: Apple touch icon, `apple-mobile-web-app-*` meta tags, `viewport-fit=cover`
  with safe-area insets, and a `navigator.storage.persist()` request to reduce the risk of
  storage eviction.

## i18n

- English (`en`) is the source of truth; German (`de`) objects are typed with
  `Messages<typeof en>`, so a missing or extra key is a type error.
- Keys are dotted paths and typed (`MessageKey`), e.g. `t('difficulty.hard')`.
- Templates import `t` directly; because `t` reads the reactive locale, switching the
  language re-renders immediately.
- The active language: the setting; with *system* the page language (`/de/…`),
  otherwise the device language.

## Theming

Colours, spacing, radii and durations are CSS custom properties in `src/styles/tokens.css`,
overridden for `[data-theme='dark']`. Reduced motion sets all duration tokens to `0ms`;
JavaScript-driven animations read `motionEnabled` from `core/theme.ts`.
