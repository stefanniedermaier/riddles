# 27 – Tilt Maze

**Status:** decided (see *Decisions*), first version implemented (see *Notes on the implementation*).
Docs to add: `docs/games/tiltmaze.md`.

The tilt-maze genre: a ball lies in a maze seen from above. The player **tilts the phone**
and the ball rolls the way gravity pulls it – along the corridors, around holes, into the
goal. Name of the genre only – rules details, artwork and colours are original. Riddles'
20th game and its third continuous real-time game after Snake and Cave Flyer, and the first
one that reads a **device sensor**.

## 0. Feasibility

**Feasible, medium effort – a little smaller than Cave Flyer** (no scrolling world, no
biomes), plus a new, shared sensor module. No new runtime dependency, no backend, fits the
game API (`module.ts`) unchanged.

The browser reports the device's attitude through the `deviceorientation` event
(`beta` = front/back tilt, `gamma` = left/right tilt, in degrees). It works in browser tabs
and in the installed PWA on iOS and Android. The strict CSP (`vite.config.ts`) does not
affect it, and no `Permissions-Policy` header blocks it (GitHub Pages sends none).

| Building block                      | Reuse from                                                    | New work                                          |
| ----------------------------------- | ------------------------------------------------------------- | ------------------------------------------------- |
| Module, routes, lobby, result, i18n | every game (`playProps`, `LobbyHero`, `ResultDialog`)         | –                                                 |
| Statistics `time`, best times       | puzzle games (`core/stats.ts`, `core/records.ts`)             | –                                                 |
| Seeds, share links, daily puzzle    | `core/rng.ts`, `core/seeded.ts`, `core/daily.ts`, `core/share.ts` | `seeded` entry in the descriptor, golden test |
| Fixed-step loop, pause rules        | `caveflyer/useFlyerLoop.ts`, `core/dialogs.ts`, `core/touchGuard.ts` | adapt (no scrolling, timer instead of score) |
| Particles, reduced motion           | `core/particles.ts`, `core/theme.ts` (`motionEnabled`)        | goal sparkle, fall-into-hole effect               |
| Orientation                         | `core/orientation.ts` (`preferPortrait`)                      | map sensor axes to the screen rotation            |
| **Tilt sensor**                     | –                                                             | new `core/tilt.ts`: permission, calibration, filter, fallback detection |
| **Maze generator**                  | –                                                             | new: seeded perfect maze + holes, fairness checks |
| **Ball physics and collision**      | –                                                             | new: pure, deterministic                          |
| **Canvas renderer**                 | renderer structure of Cave Flyer                              | new: maze board, ball with shading, holes         |

**Risks**

1. *iOS permission* – Safari (iOS 13+) only delivers sensor events after
   `DeviceOrientationEvent.requestPermission()`, which must run **inside a user gesture**
   (the *Start* tap). If the player declines, iOS remembers that until the site data is
   cleared – the game must then explain the touch controls clearly instead of looking broken.
2. *No sensor / no data* – desktop browsers often expose the event but never fire it, or
   fire it with `null` values. Detection by timeout (§4.3) and a full fallback control.
3. *Screen rotation while tilting* – tilting hard sideways makes the phone rotate the
   screen. The app requests portrait (`preferPortrait`), but iOS and most browser tabs
   ignore locks. Axes are therefore mapped through `screen.orientation.angle`, and a rotation
   during a run pauses and recalibrates (§4.2).
4. *Feel* – sensor noise makes the ball jitter, too much smoothing makes it sluggish. A low
   pass filter, a small dead zone, a sensitivity setting and all physics constants in one
   table (`logic/physics.ts`).
5. *Tunnelling* – a fast ball could skip through a thin wall. The speed is clamped so the
   ball never moves more than a third of its radius per sub-step (§3.3).
6. *Screen dims* – nobody touches the screen while tilting, so it would go dark after
   the system timeout. A Screen Wake Lock while a run is active (§5).
7. *Accessibility* – motion control excludes players who cannot tilt a device (WCAG 2.5.4
   *Motion Actuation*: every function operated by motion must also be operable by a
   conventional control, and motion actuation must be possible to switch off). See §8.

## 1. Rules

- The board is a rectangular maze of cells. The ball starts in the **start** cell, the
  **goal** is a marked hole in another cell (the cell farthest from the start along the
  maze, see §2).
- Tilting accelerates the ball; it rolls, bounces off walls a little and slows down by
  rolling friction.
- **Holes** (from Medium on): if the ball's centre rolls over a hole, it falls in and comes
  back at the **last checkpoint** (start, or the last flag it passed) after a short
  animation. A fall costs time, nothing else – the run never ends by failure.
- **Win:** the ball rolls into the goal hole. Score = time (lower is better), statistics kind
  `time` like the puzzle games.
- The timer starts with the first movement of the ball, not with the page.

## 2. Difficulties and maze generator

| Difficulty | Maze (cols × rows, landscape) | Holes                 | Checkpoints | Notes                          |
| ---------- | ----------------------------- | --------------------- | ----------- | ------------------------------ |
| Easy       | 8 × 5                         | none                  | –           | wide corridors                 |
| Medium     | 11 × 7                        | 5, off the main path  | 1           |                                |
| Hard       | 14 × 9                        | 10, 2 on the path with a way around | 2 |                          |
| Expert     | 17 × 11                       | 16, 4 on the path with a way around | 3 | smaller ball             |

- **Perfect maze** (exactly one path between any two cells) by the recursive backtracker on
  a seeded RNG (`core/rng.ts`), then a few walls are removed (Hard, Expert: 5–10 %) to create
  loops – so a hole on the main path can always be avoided via a detour.
- Start in a corner cell; goal = the cell with the greatest maze distance from the start
  (BFS), so every maze uses most of the board.
- **Holes** sit in cell centres or on the line between two cells. Rules checked by the
  generator: a hole never touches the start, goal or a checkpoint cell; a corridor never
  becomes fully blocked (a free passage of at least 1.6 × ball diameter remains); the goal
  stays reachable (BFS on the free space at ball-diameter resolution).
- **Checkpoints** (flags) on the main path, evenly spaced by path length.
- `generate(seed, difficulty) → Maze` is pure and fast (< 5 ms), no Web Worker needed.
- `seeded`: version 1, daily variant **Medium**. Shared links play the same maze.

```ts
interface Maze {
  cols: number; rows: number
  walls: Uint8Array          // per cell: bit 0 north, 1 east, 2 south, 3 west
  start: Cell; goal: Cell
  holes: { x: number; y: number }[]      // world units (cell = 1)
  checkpoints: Cell[]
  solution: Cell[]           // main path, for tests and the bot
}
```

## 3. Physics (`logic/physics.ts`, pure and deterministic)

### 3.1 State and input

```ts
interface Tilt { x: number; y: number }   // −1 … 1 each, already calibrated and filtered

interface MazeRun {                // storage key tiltmaze:current:<difficulty>:v1
  difficulty: Difficulty
  seed: number
  x: number; y: number             // ball centre, world units (cell = 1)
  vx: number; vy: number
  checkpoint: number               // index, −1 = start
  falls: number
  ticks: number                    // fixed steps since the first movement
  started: boolean
  won: boolean
}

newRun(seed, difficulty) → MazeRun
step(run, maze, tilt) → { run, events: ('wall' | 'fall' | 'checkpoint' | 'goal')[] }
```

- The engine only sees the `Tilt` vector – sensor, keyboard and touch stick all produce one,
  so the physics is the same for every control and can be tested and replayed.
- Acceleration `a = G · tilt` (the tilt is the sine of the angle, mapped and clamped in the
  sensor module), rolling friction `v *= FRICTION` per step, speed clamped to `V_MAX`.

### 3.2 Collision

- Ball = circle (radius 0.28 cell, Expert 0.24). Walls = thin axis-aligned rectangles
  (thickness 0.1 cell) including the rounded wall ends (circles at the corners), so the
  ball does not catch on joints.
- Per sub-step: find the closest point on each nearby wall (only the walls of the current
  and neighbouring cells), push the ball out along the normal, and reflect the normal part
  of the velocity with restitution `BOUNCE` (≈ 0.35); the tangential part keeps rolling.
- **Holes:** centre within `HOLE_R` → fall. A soft pull near the rim (≈ 1.3 × `HOLE_R`) gives
  the familiar "wobbling over the edge" feel and makes holes feel fair.
- **Goal:** same as a hole, but wins.

### 3.3 Steps

- Fixed step 1/60 s, **4 sub-steps** per step. `V_MAX` is chosen so that one sub-step moves
  less than a third of the ball radius – no tunnelling.
- All constants in one table; a "feel" test only checks that they stay within safe bounds.

## 4. Tilt sensor (`core/tilt.ts`, shared)

A small, game-independent module, so later games can use it too.

### 4.1 Permission and start

```ts
tiltSupport() → 'needs-permission' | 'available' | 'unavailable'
requestTilt() → Promise<'granted' | 'denied' | 'unavailable'>   // call in a click handler
startTilt(onTilt: (t: Tilt) => void) → stop()
calibrate() // current attitude becomes "flat"
```

- `needs-permission`: `typeof DeviceOrientationEvent.requestPermission === 'function'`
  (iOS). The lobby's *Start* button calls `requestTilt()` directly in its click handler.
- The result is remembered in the settings (`tilt:permission`) only to choose the right
  text – the browser decides anyway.

### 4.2 Calibration and axes

- **Calibration:** on start (and with a *Recalibrate* button in the pause menu) the current
  `beta` / `gamma` become the neutral attitude. Players hold the phone at about 30°, not flat.
- **Axes:** `screen.orientation.angle` (0 / 90 / 180 / 270, fallback `window.orientation`)
  rotates the (gamma, beta) vector into screen coordinates, so "down on the screen" is always
  "down" for the ball.
- **Rotation during a run:** `screen.orientation` `change` → pause, then the continue overlay
  ("Hold the phone comfortably and touch to continue") recalibrates.
- Tilt range: ±25° (setting *sensitivity*: 15° / 25° / 35°) maps to −1 … 1; beyond that clamped.
- **Dead zone** 1.5° and a **low pass filter** (exponential, ≈ 80 ms) against jitter.

### 4.3 Fallback detection

- After `startTilt`, if no event with numeric values arrives within 1 s → `unavailable`;
  the game switches to touch controls and shows a short toast.

## 5. Loop (`useMazeLoop.ts`)

- Derived from `useFlyerLoop`: one `requestAnimationFrame` loop, fixed 60 Hz steps, catch-up
  limited to 250 ms, the renderer interpolates.
- **Pauses automatically** on hidden page, blur, dialogs and orientation change. Continuing
  needs a touch (and recalibrates with tilt control).
- **Screen Wake Lock** (`navigator.wakeLock.request('screen')`) while running; released on
  pause and when leaving, re-requested on `visibilitychange`. Unsupported → ignored.
- Saved on every pause and when leaving (not per frame); winning clears the save.

## 6. Controls

| Control            | How                                                                   | Default where             |
| ------------------ | --------------------------------------------------------------------- | ------------------------- |
| **Tilt**           | device sensor (§4)                                                    | phones with a sensor      |
| **Touch stick**    | press anywhere on the field and drag: the offset from the press point is the tilt (max at 60 px), a faint ring shows it | no sensor, permission denied, or chosen |
| **Keyboard**       | arrow keys / WASD; holding ramps the tilt up within 150 ms; P / Escape pause | always active            |

- Setting *Control*: **Automatic** (tilt if possible) / **Tilt** / **Touch** – the switch-off
  required by WCAG 2.5.4. Also reachable in the pause menu.
- `touch-action: none` on the field; a second finger pauses (as in Cave Flyer).
- Optional haptics on hard wall hits (`navigator.vibrate`, Android only) – see *Decisions*.

## 7. UI and look

- **Lobby** (`/tiltmaze/`): four difficulties with best times, daily maze, *Continue*,
  how-to, control hint ("Tilt your phone" or "Drag on the field").
- **Play:** board centred, fits width and height; always landscape (see *Decisions* 6). HUD: time,
  falls, pause. Before the first movement: "Tilt to roll".
- **Result:** time, falls, best, *New maze*, share link (seed), daily streak.
- **Theme proposal** (to decide): a wooden box with a steel ball – warm wood floor, darker
  raised walls with a soft drop shadow, holes as deep dark circles with a rim, the goal as a
  hole with a glowing ring in the accent colour. The ball gets a highlight that stays in
  place while the ball moves, so it looks like it rolls. Dark theme: dark walnut, the same
  contrast rule as Cave Flyer (everything the ball can hit has a clear rim).
- Reduced motion: no shake on falls, no sparkle; ball movement itself is gameplay and stays.

## 8. Accessibility

- Touch stick and keyboard as full alternatives; tilt can be switched off (WCAG 2.5.4).
- No time limit; the run can always be paused (WCAG 2.2.2) and starts only with the
  player's first movement.
- Ball, walls, holes and goal differ in brightness and shape, not only colour.
- `ACCESSIBILITY.md`: the maze itself is not usable with a screen reader; lobby, result and
  settings are.

## 9. Privacy

- Sensor values are only used in memory for the running game – never stored or sent.
  `docs/privacy.md` gets a sentence about motion sensors, the in-app privacy text too.

## 10. App integration

- `src/games/tiltmaze/` – `index.ts`, `routes.ts`, `module.ts`, `i18n.ts`, `i18n.de.ts`,
  `settings.ts`, `store.ts`, `Logo.vue`, `MazeLobby.vue`, `MazePlay.vue`,
  `MazePlayRoute.vue`, `MazeField.vue`, `MazeRules.vue`, `MazeSettings.vue`,
  `useMazeLoop.ts`, `render.ts`, `logic/{generator,physics,bot,types}.ts`;
  shared: `src/core/tilt.ts`, `src/core/wakeLock.ts`.
- Register in `src/games/modules.ts`, both text catalogues, accent colour `--game-tiltmaze`
  (light and dark), backdrop motif, logo, OG images, SEO texts (game count +1), docs,
  e2e page list, golden seed test, this plan in `plan/README.md`.
- Lazy chunk; the start bundle only grows by descriptor, logo and texts.

## 11. Tests

- **Generator:** same seed → same maze; perfect maze before loops (cells = edges + 1);
  goal = farthest cell; holes never in start / goal / checkpoint cells; always a free path
  at ball-diameter resolution; golden seeds.
- **Physics:** acceleration and friction; speed clamp; bounce off a wall and a corner; no
  tunnelling at `V_MAX` against every wall direction; fall into a hole → back at the
  checkpoint; goal → won; same inputs → same run; `parseRun`.
- **Bot** (`logic/bot.ts`, tests only): follows `solution` with a simple steering controller
  (tilt towards the next cell centre, brake before turns) and must reach the goal on many
  seeds per difficulty within a time bound – the fairness and "feel" check.
- **Tilt module:** axis mapping for all four screen angles; calibration; dead zone; filter;
  clamp; `unavailable` after the timeout; `requestTilt` with a stubbed iOS API (granted,
  denied, throws).
- **Loop:** fixed steps independent of the frame rate, pause on orientation change, wake lock
  requested and released (stubbed).
- **Components:** lobby, play view (start note, pause, keyboard, control switch), result.
- **E2E:** lobby and play page in the page list (axe); one test dispatches synthetic
  `deviceorientation` events (`page.evaluate`) and checks that the ball moves.
- **Manual device check** before release: iPhone Safari (tab and installed PWA, granting and
  denying), Android Chrome (tab and installed), one tablet in landscape.

## 12. Order of work

1. `core/tilt.ts` with tests, plus a tiny debug page in dev only to tune filter and range on a
   real phone (`npm run dev` over HTTPS – see below).
2. Generator and physics with tests, bot fairness test.
3. Loop, input (tilt, touch stick, keyboard), canvas renderer.
4. Lobby, play view, result, settings, texts, seeds and daily maze.
5. Logo, backdrop, accent colour, OG images, SEO, docs, privacy and accessibility pass.

**Dev note:** sensors only work in a secure context. `vite --host` over plain HTTP on the
phone delivers no events; use a local HTTPS certificate (e.g. `@vitejs/plugin-basic-ssl` as a
dev dependency) or a deployed preview for device tests.

## Decisions

1. **Name:** "Tilt Maze" in both languages (neutral, descriptive, like "Cave Flyer"). A look
   into TMview / DPMA before the release is still advised (not a legal check).
2. **Theme:** wooden box with a steel ball.
3. **Modes:** the four difficulties + daily maze; levels, time attack and a zen maze are ideas.
4. **Holes from Medium on.**
5. **Haptics:** a short vibration on hard wall hits and falls, **switchable off in the game's
   settings** (on by default; only where `navigator.vibrate` exists, i.e. not on iOS).
6. **Always landscape:** the maze is always wider than tall. Where the screen is portrait
   (rotation lock, browser tab, iOS) the board is drawn turned by 90° – the player turns the
   phone to the left (top of the phone to the left, like `landscape-primary`) – and the tilt is
   mapped through that turn as well (`content angle = screen angle + 90°`). The app asks for a
   landscape lock while the game is open (best effort, installed Android app) and goes back to
   portrait when leaving. §7's "transposed maze in landscape" is replaced by this.

## Notes on the implementation

- **Sensor maths:** instead of using `beta` / `gamma` directly (they jump where `gamma` passes
  ±90°), `core/tilt.ts` turns them into the direction of gravity in the device frame and
  measures the tilt against the calibrated direction by the smallest rotation between the
  two (Rodrigues). So the sensitivity is the same however steeply the phone is held.
- **Axis mapping:** `screenTilt(device, screenAngle, contentAngle)` = rotation by
  −(screen angle + content angle). A portrait screen with the board turned by 90° behaves
  exactly like a screen turned to the left (`landscape-primary`); both are tested. The signs
  of `screen.orientation.angle` on iOS still need a check on a real iPhone (manual device
  check in §11).
- **Holes:** in cell centres; a hole blocks its cell, so "on the path with a way around"
  means the shortest way changes. Holes never touch each other, the start or the goal.
- **Loop:** Cave Flyer's fixed-step loop moved to `core/useFixedLoop.ts` and is shared.
- **Tuning:** with `ACCEL` 9, `FRICTION` 0.45, `V_MAX` 6.5 the steering bot needs about 9 s
  (Easy), 13 s (Medium), 16 s (Hard) and 20 s (Expert) and never falls – people will be slower
  and fall now and then.
- **Not done yet:** the debug page for tuning on a real phone (§12 step 1), HTTPS for the dev
  server (`@vitejs/plugin-basic-ssl`) – device tests run on a deployed preview instead.

