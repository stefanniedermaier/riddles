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

| Size   | Maze (always landscape) | Holes                       | Flags | Ball radius |
| ------ | ----------------------- | --------------------------- | ----- | ----------- |
| Easy   | 8 × 5                   | –                           | –     | 0.30        |
| Medium | 11 × 7                  | 5, off the way              | 1     | 0.30        |
| Hard   | 14 × 9                  | 10, 2 of them on the way    | 2     | 0.28        |
| Expert | 17 × 11                 | 16, 4 of them on the way    | 3     | 0.27        |

## Generator (`logic/maze.ts`)

Seeded (`core/rng.ts`) and deterministic – shared links and the daily maze (Medium) are the
same maze everywhere (`seeded.version` 1, golden test).

1. Recursive backtracker → a perfect maze.
2. Medium 4 %, Hard 8 %, Expert 10 % of the inner walls removed → loops.
3. Start in a random corner, the goal in the cell with the greatest maze distance (BFS).
4. Holes in dead ends off the way first, then other cells off the way, then (Hard, Expert)
   cells on the way – each only if a way around remains. Holes never touch start, goal or
   each other.
5. Flags evenly along the final way (`solution`: the shortest way around all holes).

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
- **Always landscape:** the app asks for a landscape lock (installed Android app). Where the
  screen stays portrait, the board and its HUD are drawn turned by 90° – the player turns the
  phone to the left – and the tilt, the touch stick and the arrow keys are mapped through
  that turn (`screenTilt(device, screenAngle, 90)`). Turning the screen during a game pauses it.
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
| `tiltmaze:current:v1` | `{ run, elapsedMs }` – the ball's run (the maze follows from `run.seed`), saved on every pause, when hidden and when leaving |
| `tiltmaze:settings`   | `control`, `sensitivity`, `vibration`                       |
