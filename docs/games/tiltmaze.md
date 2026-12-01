# Tilt Maze

The tilt-maze genre: a steel ball lies in a wooden box with a maze. The player **tilts the
phone** and the ball rolls downhill – along the corridors, around holes, into the goal. Only
the genre is shared; rules details, artwork and colours are original. Riddles' third
real-time game after Snake and Cave Flyer and the first that reads a device sensor.
Plan: [27 – Tilt Maze](../../plan/27-tilt-maze.md).

## Rules and sizes

- The ball starts in a corner (engraved ring); the goal is the hole with the glowing ring in
  the cell farthest from the start along the maze.
- From Medium on there are **holes**. A ball whose centre comes over a hole falls in and
  comes back at the **last flag** it passed (or the start) after 0.7 s. The clock runs on.
- The clock starts with the first tilt; statistics kind `time` (best time per size).

| Size   | Maze (always portrait) | Holes                                      | Flags | Ball radius |
| ------ | ---------------------- | ------------------------------------------ | ----- | ----------- |
| Easy   | 5 × 8                  | –                                          | –     | 0.30        |
| Medium | 7 × 11                 | 5, off the way                             | 1     | 0.30        |
| Hard   | 9 × 14                 | 10, 2 of them on the way, + up to 8 traps  | 2     | 0.28        |
| Expert | 11 × 17                | 16, 4 of them on the way, + up to 14 traps | 3     | 0.27        |

**Traps** (Hard, Expert) are holes right beside the way with no wall between – mostly straight
ahead where the way turns, so a ball that comes too fast or bounces off the wall it expects
falls in. About a quarter of the way's turns have one.

## Generator (`logic/maze.ts`)

Seeded (`core/rng.ts`) and deterministic – shared links and the daily maze (Medium) are the
same maze everywhere (`seeded.version` 2, golden test; version 2 added the traps, Easy and
Medium are the mazes of version 1).

1. Recursive backtracker → a perfect maze.
2. Medium 4 %, Hard 8 %, Expert 10 % of the inner walls removed → loops.
3. Start in a random corner, the goal in the cell with the greatest maze distance (BFS).
4. Holes in dead ends off the way first, then other cells off the way, then (Hard, Expert)
   cells on the way – each only if a way around remains. Holes never touch start, goal or
   each other.
5. Flags evenly along the final way (`solution`: the shortest way around all holes).
6. Traps (Hard, Expert): more holes in cells next to the way, the wall between removed –
   first the cell straight ahead of a turn, then other cells beside the way. Not on the way
   (the way stays as it is), never next to a flag (where the ball comes back) and never next
   to another hole. This step comes last and uses the random numbers only on Hard and Expert,
   so Easy and Medium (the daily maze) did not change.
7. Steps 1–6 build the maze lying (landscape, as up to v0.19); `transpose` stands it up by
   mirroring it at its diagonal. So a seed still gives the same maze – shared links, the daily
   maze and best times from before stay comparable (the golden test lays it back down).

## Physics (`logic/physics.ts`)

Pure and deterministic, a fixed step of 1/60 s in 4 sub-steps; the only input is a tilt
vector (−1 … 1 per axis), whichever control made it.

| Constant  | Value       | Meaning                                                |
| --------- | ----------- | ------------------------------------------------------ |
| `ACCEL`   | 9 cells/s²  | acceleration at full tilt                              |
| `FRICTION`| 0.45 / s    | rolling friction (speed factor per second)             |
| `V_MAX`   | 6.5 cells/s | speed limit – a sub-step moves < 0.03 cells: no tunnelling |
| `BOUNCE`  | 0.35        | share of the speed into a wall that comes back         |
| `HOLE_R`  | 0.22        | the ball falls once its centre is this close           |
| `PULL_R` / `PULL` | 0.45 / 7 | the floor slopes into holes and the goal       |

Walls are capsules (round ends) of half-thickness 0.06 on the cell borders. A bot
(`logic/bot.ts`, tests only) follows the solution with a simple steering controller and
must reach the goal in 25 mazes of every size – the fairness check of generator and physics.

## Controls

| Input                           | Effect                                                     |
| ------------------------------- | ---------------------------------------------------------- |
| Tilting (motion sensor)         | the ball rolls downhill; the attitude at the tap is level  |
| Drag on the board (touch stick) | the ball rolls the way you drag (full tilt at 56 px)       |
| Arrow keys / WASD (held)        | tilt that way (ramps up in 0.15 s)                         |
| Tap, Space, Enter               | start / continue (with tilt: calibrates)                   |
| P / Escape, pause button        | pause                                                      |

- **Settings:** control *Automatic* (tilt on touch devices with the sensor event, else touch)
  / *Tilt* / *Touch & keys*; tilt sensitivity (full tilt at 35°, 25° or 16°); vibration on
  hard wall hits, falls and the goal (on by default, only where `navigator.vibrate` exists).
- **Sensor** (`core/tilt.ts`): `deviceorientation` → direction of gravity in the device frame
  (continuous where the Euler angles jump) → rotated so that the calibrated attitude is level
  → x/y as the sines of the tilt, dead zone 1.5°, low-pass ≈ 70 ms. iOS asks for permission on
  the first tap (`DeviceOrientationEvent.requestPermission`); refused or no readings within
  1.2 s → touch control with a note.
- **Always portrait:** the play view asks for portrait while it is open and lifts the lock
  when it closes (`lockPortrait` in `core/orientation.ts`; honoured by installed Android apps –
  the rest of the app follows the device's rotation, WCAG 1.3.4). The board
  takes the whole space: the HUD above it, or as a column beside it where that gives a larger
  board (a wide window). On a **phone** whose screen turned to landscape anyway (browser tab,
  iOS) the board and its HUD are turned back by the screen angle (`rotate(270deg)` at 90°,
  `rotate(90deg)` at 270°), so they stay upright on the phone; the tilt, the touch stick and the
  arrow keys are mapped through that turn (`screenTilt(device, screenAngle, rotation)`, which is
  then the identity). On a low landscape screen (< 600 px high) the app bar is left out and the
  board gets the whole page; pause and rules are in the HUD's pause menu. Tablets (shorter side
  ≥ 600 px) are not turned. Turning the screen during a game pauses it.
- **Screen Wake Lock** while the ball rolls (`core/wakeLock.ts`), released on pause.
- Pauses by itself: app hidden, window blur, a dialog, a second finger, the screen turning.

## Look

A wooden box: a dark frame with grain, a light floor with grain lines, raised walnut walls
with a lit edge and a shadow, holes as dips with a lit lower rim, the goal with a pulsing
golden ring, red flags that turn green, a steel ball with a fixed highlight and a shadow. The
box is drawn once per maze, size and theme into a cached canvas. Dark theme: dark wood with
light walls. Reduced motion: no pulse and no rings at the goal.

## Storage

| Key                   | Content                                                     |
| --------------------- | ----------------------------------------------------------- |
| `tiltmaze:current:v2` | `{ run, elapsedMs }` – the ball's run (the maze follows from `run.seed`), saved on every pause, when hidden and when leaving. A v1 game (landscape board) is stood up once (x ↔ y) |
| `tiltmaze:settings`   | `control`, `sensitivity`, `vibration`                       |
