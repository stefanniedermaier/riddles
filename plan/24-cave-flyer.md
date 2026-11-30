# 24 – Cave Flyer

**Status:** decided (see *Decisions*), implemented in the first version below. Docs:
[docs/games/caveflyer.md](../docs/games/caveflyer.md).

The one-button cave-flying genre: a firefly flies through an endless, winding grotto that
scrolls from right to left. **Hold** to rise, **let go** to sink. The grotto narrows, roots
hang from the ceiling, rocks grow from the floor and spider webs float in the way; touching
anything ends the run. Name of the genre only – rules details, artwork, colours and sounds
are original. Riddles' 19th game and its second continuous real-time game after Snake.

## 0. Feasibility

**Feasible, medium effort – about the size of Snake.** No new runtime dependency, no
backend, fits the game API (`module.ts`) unchanged.

| Building block                      | Reuse from                                         | New work                                     |
| ----------------------------------- | -------------------------------------------------- | -------------------------------------------- |
| Module, routes, lobby, result, i18n | every game (`playProps`, `LobbyHero`, `ResultDialog`) | –                                         |
| Statistics `score`, best speed      | Snake (`snake:records:v1`)                         | –                                            |
| Fixed-step loop, pause rules        | `snake/useSnakeLoop.ts`, `core/dialogs.ts`, `core/touchGuard.ts` | a loop with a fixed **physics** step (60 Hz) and interpolation |
| Particles, reduced motion           | `core/particles.ts`, `core/theme.ts` (`motionEnabled`) | crash and pick-up sparkles                |
| Seeded hashing, save slots, share   | `core/rng.ts` (`hashSeed`), `core/storage.ts`, `core/share.ts` | –                                |
| **Cave generator**                  | –                                                  | new: seeded, random access at any x           |
| **Flight physics and collision**    | –                                                  | new: pure, deterministic                      |
| **Canvas renderer**                 | particle canvas of Bubbles / Shapes                | new: scrolling grotto, parallax, firefly      |

**Risks**

1. *Feel* – the genre lives from a precise, "floaty but fair" rise and fall. Physics
   constants live in one table (`logic/engine.ts`); the hitbox is smaller than the drawing.
2. *Fairness* – a generated cave must never be impossible. The gap never falls below a
   minimum, the centre line is smooth value noise whose slope stays climbable, obstacles always
   leave a passage – and a bot flies thousands of metres at every speed in a test.
3. *Performance* – drawing at 60 fps. **Canvas 2D** instead of SVG for the field, no DOM
   changes per frame (the HUD only updates when its numbers change).
4. *Accessibility* – a reaction game cannot be fully accessible; see §8.

## 1. Rules

- The firefly stays at a fixed x position (a quarter from the left); the grotto scrolls.
- **Holding** (finger, mouse button, Space / ↑) lifts the firefly; **letting go** lets it
  sink. Vertical speed is clamped both ways.
- The run starts paused: the firefly hovers in a wide, straight entry tunnel; the grotto
  starts moving with the first touch (and again after every pause).
- **Crash:** touching the ceiling, the floor, a root, a rock or a web ends the run.
- **Score:** 1 point per metre flown plus 10 per **glow drop** collected. Drops hang in small
  arcs along the safe line – simple collectables, no other pick-ups.
- The grotto speeds up and narrows slowly with the distance.

### Cave

- Ceiling and floor follow a centre line and a gap height, both functions of x:
  - centre: two octaves of seeded **value noise** (cosine interpolation between hashed lattice
    points) – random access, so the cave never has to be stored;
  - gap: from 64 % of the field height at the start to 34 % at 2 km (wider at the calm speed);
  - a little roughness per wall, part of the collision as well.
- **Obstacles** from 120 m on, one per slot (slot length shrinks with distance):
  hanging roots (from the ceiling), rocks (from the floor), from 500 m floating spider webs.
  Each leaves at least a passage of 2.6× the firefly's hitbox.
- **Glow drops**: arcs of 3–5 drops in the slots between obstacles.

## 2. Mode and speeds

One mode, `endless` (statistics kind `score`, best score per speed shown like Snake's).
Speeds (setting and lobby): **Calm / Normal / Fast** – Calm scrolls at 65 % with a wider
gap, Fast at 125 %. The speed of the best score is stored with it
(`caveflyer:records:v1`).

## 3. Engine (`logic/`, pure and deterministic)

```ts
caveAt(seed, x, speed) → { top: number; bottom: number }     // world units, field height 10
obstacleIn(seed, slot, speed) → Obstacle | null                // random access per slot
dropsIn(seed, slot, speed) → Drop[]

interface FlyerRun {               // storage key caveflyer:current:endless:v1
  variant: 'endless'
  speed: Speed
  seed: number
  x: number                        // distance flown (world units = metres)
  y: number; vy: number            // firefly position and vertical speed (y down)
  drops: number                    // glow drops collected
  taken: number[]                  // ids of drops collected near the firefly
  score: number
  ticks: number
  over: boolean
}

newRun(seed, speed) → FlyerRun
step(run, holding) → { run, collected: Drop[], crashed: boolean }   // one fixed 1/60 s step
```

- `step` is the only rule function (lift, gravity, scrolling, collision, drops).
- Collision: the firefly is a circle; walls are sampled across its width, roots and rocks are
  triangles, webs circles.
- A **bot** (`logic/bot.ts`, tests only) looks ahead and holds or lets go to follow the free
  corridor; it checks that the generator never builds an impossible passage.

## 4. Loop (`useFlyerLoop.ts`)

- One `requestAnimationFrame` loop; time accumulates and `step` runs at a fixed 60 Hz
  (catch-up limited to 250 ms). The renderer interpolates between the last two states.
- **Pauses automatically** on hidden page, blur, dialogs and a second finger (as Snake).
  Continuing shows "Touch to fly"; the grotto never moves without the player.
- Saved on every pause and when leaving (not per frame); a crash clears the save.

## 5. Rendering – theme *Firefly grotto*

- Canvas 2D, device pixel ratio up to 2. HUD (score, drops, best) as an overlay in the DOM.
- **Portrait and landscape:** the field fills the free space with an aspect between 3:4 and
  2:1; the world is always 10 units high, so landscape shows more of the way ahead.
- Look: a cosy, dark green grotto. Back layer: dim silhouettes of roots and stalactites
  (parallax 0.25); middle layer: tiny glowing mushrooms and spores (parallax 0.55). Walls of
  dark earth with a bright moss rim, moss tufts and grass on the floor, small hanging roots on
  the ceiling. Obstacles: tangled roots, mossy rocks, silvery spider webs.
- The **firefly** is the main light: a warm amber glow around it (additive gradient), wings
  that flutter, a short light trail. Glow drops pulse softly in pale cyan.
- Readability first: walls and obstacles keep a clear bright rim everywhere, not only in the
  firefly's light.
- Crash: a burst of sparks and a short shake (no flashing – WCAG 2.3.1). Reduced motion: no
  shake, no flutter, no pulse, no trail.

## 6. Input

- **Touch / mouse:** press anywhere on the field = hold, release = let go. `touch-action:
  none` on the field.
- **Keyboard:** Space or ↑ hold to rise; P / Escape pause.
- Multi-touch guard: a second finger pauses instead of counting as input.

## 7. UI

- **Lobby** (`/caveflyer/`): one mode with best score (and its speed), speed picker,
  *Continue* when a run is saved, how-to.
- **Play:** field with HUD overlay, "Hold to rise, let go to sink" until the first touch.
- **Result:** score, distance, glow drops, best, *Fly again*, share link.

## 8. Accessibility

- The calm speed (65 %, wider gap) for players with slow reactions; the game can always be
  paused (WCAG 2.2.2) and starts only on the player's touch.
- Firefly, walls, obstacles and drops differ in brightness and shape, not only colour.
- `ACCESSIBILITY.md` states honestly that the flight itself is not usable with a screen
  reader; the lobby, the result and the settings are.

## 9. App integration

- `src/games/caveflyer/` – `index.ts`, `routes.ts`, `module.ts`, `i18n.ts`, `i18n.de.ts`,
  `settings.ts`, `speeds.ts`, `store.ts`, `Logo.vue`, `FlyerLobby.vue`, `FlyerPlay.vue`,
  `FlyerPlayRoute.vue`, `FlyerField.vue`, `FlyerRules.vue`, `FlyerSettings.vue`,
  `useFlyerLoop.ts`, `render.ts`, `logic/{cave,engine,bot,types}.ts`.
- Register in `src/games/modules.ts`, both text catalogues, accent colour `--game-caveflyer`
  (light and dark), backdrop motif, logo, OG images, SEO texts ("14 more" → "15 more"),
  docs, e2e page list, this plan in `plan/README.md`.
- Lazy chunk; the start bundle only grows by descriptor, logo and texts.

## 10. Tests

- **Cave:** same seed → same cave; gap never below the minimum; obstacles leave a passage;
  drops never inside an obstacle or a wall.
- **Engine:** lift/gravity and clamping, crash on ceiling, floor and each obstacle kind,
  collecting a drop once, score, same inputs → same run, `parseRun`.
- **Bot:** flies 2 km at every speed without crashing (several seeds) – the fairness check.
- **Loop** (stubbed `requestAnimationFrame`): fixed steps independent of the frame rate,
  catch-up limit, pause.
- **Components:** lobby, play view (start note, pause, keyboard), result.
- **E2E:** the lobby and play page in the page list (with axe).

## 11. Order of work

1. Cave generator and engine with tests, bot fairness test.
2. Loop, input and the canvas renderer.
3. Lobby, play view, result, settings, texts.
4. Logo, backdrop, accent colour, OG images, SEO, docs, accessibility pass.

## Decisions

1. **Theme:** firefly grotto (the five proposals were deep sea, crystal cave, lava mine,
   firefly grotto and paper cave).
2. **Name:** "Cave Flyer" in both languages, a neutral, descriptive name. A look into
   TMview / DPMA before the release is still advised (not a legal check).
3. **Modes:** only `endless` to begin with; levels or a daily cave may follow.
4. **Pick-ups:** only simple collectables for points (glow drops), no shield or slow motion.
5. **Orientation:** portrait and landscape.

## Notes on the implementation

- **Look (revised):** instead of the first green grotto, a friendly, hand-inked look in deep
  blues – misty parallax layers, light shafts, rim-lit ink walls, thorny brambles, crystal
  stalagmites and a round firefly with big eyes and a yellow-green lantern (the accent colour).
  Only the mood is inspired by atmospheric hand-drawn platformers; shapes and the character
  are original.
- **Performance:** sky and vignette are CSS, glows are cached sprites, grass and stones are
  batched; the canvas lowers its pixel density once if frames come slowly.
- **More elements (v0.17.0):** spiders swinging on threads (deadly, a passage always stays
  below), spider webs hanging on one to three threads (only the web is deadly) and wind
  currents (up or down) in every mode. (Sticky, non-deadly oval webs were tried first and
  replaced.)
- **Dark flight (v0.17.0):** a second mode, `dark` – the same grotto, but only the firefly's
  light (wider for 4 s after a glow drop) shows it; walls and hazards keep a faint outline,
  light sources shine through. Daily cave, levels and the zen flight remain ideas.
- **Biomes:** see [plan 25](25-cave-flyer-biomes.md) – cavern, waterfalls, ice cave, ember
  depths and night forest within one flight.
