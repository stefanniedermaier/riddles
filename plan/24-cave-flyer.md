# 24 – Cave Flyer (working title)

**Status:** proposal. Open questions at the end (theme, name, modes); nothing implemented yet.

The one-button cave-flying genre: a small craft flies through an endless, winding cave that
scrolls from right to left. **Hold** to rise, **let go** to sink. The cave narrows, obstacles
hang from the ceiling and grow from the floor; touching a wall ends the run. Name of the
genre only – rules details, artwork, colours and sounds are original. Riddles' 19th game and
its second continuous real-time game after Snake (Bubbles only has the ceiling clock).

## 0. Feasibility

**Feasible, medium effort – about the size of Snake.** No new runtime dependency, no
backend, fits the game API (`module.ts`) unchanged.

| Building block                      | Reuse from                                         | New work                                     |
| ----------------------------------- | -------------------------------------------------- | -------------------------------------------- |
| Module, routes, lobby, result, i18n | every game (`standardRoutes`, `PuzzleLobby`, `ResultDialog`) | –                                  |
| Statistics `score`, best per mode   | Snake, Bubbles                                     | –                                            |
| Fixed-step loop, pause rules        | `snake/useSnakeLoop.ts`, `bubbles/useCeilingClock.ts`, `core/dialogs.ts`, `core/touchGuard.ts` | a loop with a fixed **physics** step (60 Hz) and interpolation |
| Particles, reduced motion           | `core/particles.ts`, `core/theme.ts` (`motionEnabled`) | exhaust trail, crash burst               |
| Seeded RNG, save slots, share links | `core/rng.ts`, `core/saveSlot.ts`, `core/share.ts`  | –                                            |
| **Cave generator**                  | –                                                  | new: seeded, random access per segment        |
| **Flight physics and collision**    | –                                                  | new: pure, deterministic                      |
| **Canvas renderer**                 | particle canvas of Bubbles / Shapes                | new: scrolling cave, parallax, the craft      |

**Risks**

1. *Feel* – the genre lives from a precise, "floaty but fair" rise and fall. Mitigation:
   physics constants in one table, a debug overlay in dev builds, tuning on a real phone
   early (step 2 of *Order of work*). Collision is slightly forgiving (hitbox ≈ 80 % of the
   drawn craft).
2. *Fairness of the cave* – a generated cave must never be impossible. Mitigation: the gap
   is never narrower than a minimum, and the change of the gap centre per segment is limited
   by what the craft can climb or dive at the current speed (checked by a test that flies a
   simple bot through thousands of segments).
3. *Performance* – drawing every frame at 60 fps (Snake only steps 5–13 times a second).
   Mitigation: **Canvas 2D** instead of SVG for the field, pre-rendered background layers
   (offscreen canvas per parallax layer), no DOM changes per frame; HUD stays in the DOM and
   only updates when the numbers change. Check on a low-end Android early.
4. *Accessibility* – a reaction game cannot be made fully accessible; see §8 (calm speed,
   assist, no flashing).

## 1. Rules

- The craft stays at a fixed x position (about a quarter from the left); the cave scrolls.
- **Holding** (finger, mouse button, Space / ↑) accelerates upwards; **releasing** lets
  gravity pull it down. Vertical speed is clamped both ways, so the craft never shoots off.
- The run starts paused: the craft hovers in the middle of a wide, straight entry tunnel and
  the cave starts moving with the first touch.
- **Crash:** the craft touches the ceiling, the floor or an obstacle → the run ends (except
  with a shield, see *Pick-ups*).
- **Distance** (metres) is the main score; the cave speeds up slowly with distance.

### Cave

- The cave is a chain of **segments** (fixed width, e.g. 1 craft length). Each segment has a
  gap centre and a gap height; ceiling and floor are smooth curves through these points
  (Catmull-Rom or cosine interpolation).
- Difficulty grows with distance: the gap narrows (from ~55 % to ~28 % of the screen
  height), the centre wanders more, obstacles get more frequent.
- **Obstacles** (from ~150 m on): stalactites from the ceiling, stalagmites from the floor,
  and later free-floating rocks in the middle of the gap. Never two in a row closer than the
  craft can steer between.
- **Random access:** segment *n* is computed from `hash(seed, n)` only, so the cave never has
  to be stored and a saved run regenerates exactly the same cave.

### Pick-ups

| Pick-up  | Effect                                                     | From      |
| -------- | ---------------------------------------------------------- | --------- |
| Crystal  | +10 points (shown next to the distance), streaks give a multiplier | start |
| Shield   | absorbs one crash: the craft bounces off and blinks for 1 s | ~300 m, rare |
| Slow-mo  | 3 s at 60 % speed                                          | ~500 m, rare |

Score = distance in metres + crystal points. Pick-ups always lie inside the safe corridor.

## 2. Modes (statistics variants)

| Variant     | Course                                    | Notes                                         |
| ----------- | ----------------------------------------- | --------------------------------------------- |
| `endless`   | endless, random seed                      | the standard; best distance and best score    |
| `levels`    | fixed-length courses (500 m … 2 km) with 1–3 stars for crystals collected | checkpoints every 250 m: a crash restarts at the last checkpoint, three lives per level |
| `daily`     | (optional) one seed per day, same cave for everyone | depends on plan 19 (*Shared puzzles*); share the distance as a challenge link |

Statistics kind `score`, one best per mode. Speeds as in Bubbles' *Time* mode (setting and
lobby): **Calm / Normal / Fast** – Calm halves the scroll speed and widens the gap, so the
game is playable without fast reactions.

## 3. Engine (`logic/`, pure and deterministic)

```ts
interface Segment { centre: number; gap: number; obstacle: Obstacle | null; pickup: Pickup | null }
segmentAt(seed, index, difficulty) → Segment        // random access, no state
caveBounds(seed, x) → { top: number; bottom: number } // smooth curve at any x

interface FlyerRun {               // storage key caveflyer:current:<variant>:v1
  variant: Variant
  speed: Speed                     // fixed at the start of a run
  seed: number
  x: number                        // distance flown (world units)
  y: number; vy: number            // craft position and vertical speed
  score: number; crystals: number; streak: number
  shield: boolean; slowMs: number
  level: number; checkpoint: number; lives: number  // levels only
  taken: number[]                  // pick-ups collected in the current window
  ticks: number
  over: boolean; won: boolean
}

newRun(variant, seed, options) → FlyerRun
step(run, holding: boolean) → { run, events: FlyerEvent[] }  // one fixed 1/60 s physics step
```

- `step` is the only rule function (thrust, gravity, scrolling, collision, pick-ups,
  checkpoints). Fixed time step → the same inputs give the same flight on every device.
- Collision: the craft is a circle (or two circles for a longer craft) against the cave
  curves sampled at the craft's x range, and against obstacle shapes (triangles / circles).
- A **bot** (`logic/bot.ts`, tests only) holds and releases to follow the gap centre; it
  checks that the generator never builds an impossible passage at any speed.

## 4. Loop (`useFlyerLoop.ts`)

- One `requestAnimationFrame` loop; time accumulates and `step` runs at a fixed 60 Hz
  (several steps per frame on slow frames, at most 250 ms of catch-up). The renderer
  interpolates between the last two states, so 90/120 Hz screens stay smooth.
- **Pauses automatically** on hidden page, blur, dialogs and a second finger (same rules
  as Snake and Bubbles). Continuing shows "Ready – touch to fly"; the cave never moves
  without the player.
- Saved on every pause, every checkpoint and when leaving (not per frame).

## 5. Rendering

- **Canvas 2D** for the field (see *Risks*), sized to the device pixel ratio; HUD (distance,
  best, crystals, pause) in the DOM above it.
- Layers: far backdrop and mid parallax layer pre-rendered once into offscreen canvases and
  scrolled; the cave walls drawn as filled paths per frame; obstacles, pick-ups and the
  craft on top; particles (exhaust trail, crystal sparkle, crash burst) via
  `core/particles.ts`.
- **Landscape and portrait:** the field keeps an aspect of about 16:10 in landscape; in
  portrait it fills the width with a taller cave (more reaction time). Not locked to an
  orientation.
- Crash: a short burst and a screen shake (no flashing: at most 2 flashes, ≤ 3 per second –
  WCAG 2.3.1); with reduced motion no shake, no parallax, a simple fade.
- The look depends on the chosen theme (see *Themes*).

## 6. Input

- **Touch / mouse:** press anywhere on the field = hold, release = let go. `touch-action:
  none` on the field while flying. The pause button in the HUD is excluded.
- **Keyboard:** Space or ↑ hold to rise; P / Escape pause.
- Multi-touch guard as in every game: a second finger pauses instead of counting as input.

## 7. UI

- **Lobby** (`/caveflyer/`): modes with best distance/score, speed picker, *Continue* when a
  run is saved, level map for `levels`, short how-to.
- **Play:** HUD (distance, crystals, best, pause), field, "Hold to rise, let go to sink" hint
  until the first touch.
- **Result:** distance, crystals, score, new best, *Fly again*, share link (as Snake).

## 8. Accessibility

- **Calm speed** (half speed, wider cave) and an **assist** setting: one free shield per run
  and a larger safety margin – for players with motor impairments or slow reactions.
- Can always be paused (WCAG 2.2.2); starts only on the player's touch.
- Craft, walls, obstacles and pick-ups differ in brightness and shape, not only in colour.
- Screen readers: the result and the lobby are fully accessible; `ACCESSIBILITY.md` states
  honestly that the flight itself is not usable with a screen reader (as for Snake's
  real-time modes).

## 9. App integration

- `src/games/caveflyer/` with `index.ts`, `routes.ts`, `module.ts`, `i18n.ts`, `i18n.de.ts`,
  `settings.ts`, `options.ts`, `store.ts`, `Logo.vue`, `FlyerLobby.vue`, `FlyerPlay.vue`,
  `FlyerField.vue` (canvas), `FlyerRules.vue`, `useFlyerLoop.ts`,
  `logic/{cave,engine,bot,types}.ts`.
- Register in `src/games/modules.ts`, both text catalogues, accent colour `--game-<slug>`
  (light and dark), backdrop motif, logo, OG images, SEO texts ("13 more" → "14 more"…),
  docs (`docs/games/<slug>.md`, README, CHANGELOG, `ACCESSIBILITY.md`), this plan in
  `plan/README.md`.
- Lazy chunk; the start bundle only grows by descriptor, logo and texts.

## 10. Tests

- **Cave:** same seed → same segments; random access equals sequential generation; gap never
  below the minimum; centre change per segment within the climb/dive limit; obstacles leave
  a passage; pick-ups inside the corridor.
- **Engine:** thrust/gravity and clamping, collision with ceiling, floor and each obstacle
  shape, shield bounce, slow-mo, crystal streaks, checkpoints and lives (levels), score.
- **Bot:** flies 5 km at every speed without crashing (seeds 1 … 50) – the fairness check.
- **Loop** (fake timers, stubbed `requestAnimationFrame`): fixed steps independent of the
  frame rate, catch-up limit, pause rules, saves on pause.
- **Components:** HUD, start hint, result dialog, keyboard control.
- **E2E** (desktop and mobile, with axe): start, fly a few seconds with Space, pause,
  reload and continue, crash, result dialog.

## 11. Order of work

1. Cave generator and engine with tests, bot fairness test.
2. Loop, input and a plain canvas renderer – **tune the feel on a real phone**.
3. Theme artwork: craft, walls, parallax, pick-ups, particles; reduced motion.
4. Lobby, play view, result, settings, texts; levels mode.
5. Logo, backdrop, accent colour, OG images, SEO, docs, accessibility pass, e2e.

## Themes (proposal – one to be chosen)

Bubbles already has a space / neon look, so a different mood keeps the games apart.

| # | Theme | Craft | Cave and obstacles | Pick-ups | Mood / colours |
| - | ----- | ----- | ------------------ | -------- | -------------- |
| 1 | **Deep sea** | small submarine with a headlight cone and a bubble trail | rock walls with corals and kelp; jellyfish and anglerfish lights as obstacles | pearls; shield = air bubble | dark teal to black, bioluminescent cyan and magenta; "hold = buoyancy" fits the physics |
| 2 | **Crystal cave** | mining drone with a lantern | violet rock, glowing crystal clusters as stalactites, dripping water | gems; shield = crystal shell | deep violet and ice blue, light comes from the crystals and the lantern |
| 3 | **Lava mine** | steampunk ornithopter with flapping wings | basalt walls, glowing lava veins and a lava lake below, old mine beams | gold nuggets; shield = brass dome | black, orange and gold, heat shimmer; dramatic, warm |
| 4 | **Firefly grotto** | a firefly whose glow is the only light | roots, mushrooms, moss, hanging vines; spider webs as obstacles | dew drops; shield = leaf | cosy, dark green and amber; calm, also good for the *Calm* speed |
| 5 | **Paper cave** | origami paper plane | layered cut-paper walls with soft shadows (parallax depth), paper stalactites | paper stars | light, pastel; the only bright theme – works especially well in the light app theme |

Recommendation: **1 (Deep sea)** – clearly different from Bubbles, the rise-and-sink
physics reads naturally as buoyancy, bioluminescence gives strong contrast for readability,
and the name can follow the theme (e.g. *Deep Dive*). Alternative: **5 (Paper cave)** for a
light, friendly look that stands out among all 18 games.

## Open questions

1. **Theme** – one of the five above (or a mix, e.g. deep sea as the default with a second
   theme unlocked later).
2. **Name** – follows the theme (*Deep Dive*, *Crystal Run*, *Paper Flight*, …); "Cave
   Flyer" as a neutral fallback. A look into TMview / DPMA before the release (not a legal
   check).
3. **Modes** – `endless` + `levels` from the start, `daily` later with plan 19?
4. **Pick-ups** – all three, or crystals only for a purer game?
5. **Orientation** – portrait-first like all games (taller cave), or also a landscape layout?
