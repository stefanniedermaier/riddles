# Cave Flyer

The one-button cave-flying genre: a firefly flies through an endless, winding grotto that
scrolls from right to left – **hold** to rise, **let go** to sink, touch nothing. Only the
genre is shared; rules details, artwork and colours are original. Riddles' second
continuous real-time game after Snake. Plan: [24 – Cave Flyer](../../plan/24-cave-flyer.md).

## Mode and speeds

One mode, **Endless** (statistics variant `endless`, kind `score`). The speed of the best
score is stored next to it (`caveflyer:records:v1`) and shown in the lobby.

| Speed  | Scrolling (start → fastest) | Gap                        |
| ------ | --------------------------- | -------------------------- |
| Calm   | 2.7 → 4.7 m/s               | 0.8 units wider            |
| Normal | 4.2 → 7.2 m/s               | 6.4 → 3.6 units over 2 km  |
| Fast   | 5.25 → 9 m/s                | as normal                  |

The field is 10 units high; the firefly's hitbox has a radius of 0.3 units (it is drawn a
little larger). Score: one point per metre plus 10 per glow drop.

## Controls

| Input                          | Effect                                     |
| ------------------------------ | ------------------------------------------ |
| Press and hold on the field    | rise; lifting the finger lets it sink     |
| Space / ↑ (held)               | rise                                       |
| P / Escape, pause button       | pause (the button opens the menu)          |
| Touch / key while paused       | fly on                                     |

A second finger never counts as input: it pauses the flight.

## The grotto (`logic/cave.ts`)

Everything is a function of the seed and a position – nothing is stored, a saved flight
regenerates the same grotto, and any stretch can be drawn directly:

- **Walls:** a centre line from two octaves of value noise (wavelengths of 20 and 10 m, gentle
  enough for the slow vertical speeds) (cosine interpolation between
  hashed lattice points), a gap that narrows with the distance, and a little roughness per
  wall. The first 40 m are a wide, straight entry tunnel that blends into the cave.
- **Slots** of 6 m hold either one obstacle or an arc of 3–5 glow drops:
  hanging roots (from the ceiling) and mossy rocks (from the floor) from 120 m, spider webs
  hanging close to a wall from 500 m. Every obstacle leaves a passage of at least 1.75 units;
  two obstacles on opposite sides are at least 0.95 s of flight apart (the distance grows with
  the scrolling speed), so there is time to swing across.
- Obstacles are cached (they are pure); collision: the firefly is a circle against the walls
  (sampled across its width), triangles (roots, rocks) and circles (webs).

## Engine and loop

- `logic/engine.ts` – `step(run, holding)` is one fixed physics step of 1/60 s: gravity 11,
  lift 28 units/s² while holding, falling at most 5 and rising at most 6.5 units/s; scrolling,
  glow drops, crash. Gentle on purpose: the firefly sinks slowly, and holding stops the fastest
  fall within a third of a second. Same run and inputs → same flight on every device.
- Saved flights: `caveflyer:current:endless:v2` – the cave's shape changed in v0.16.2, so
  flights saved before (`…:v1`) are dropped by the descriptor's `migrate`.
- `useFlyerLoop.ts` – `requestAnimationFrame` with a fixed step (catch-up limited to 250 ms);
  the renderer interpolates between the last two steps.
- Pauses by itself when the app goes to the background, the window loses focus, a dialog
  opens or a second finger touches the field; the flight is saved on every pause and when
  leaving, and waits for a touch.
- `logic/bot.ts` (tests only) flies 2 km at every speed and several seeds without crashing –
  the fairness check of the generator.

## Look – the firefly grotto (`render.ts`, Canvas 2D)

A friendly, hand-inked underground world in deep blues, lit by glowing life:

- **Behind:** the night sky with soft teal and violet glows (the field's CSS background),
  misty stalactites and pillars fading into haze (parallax 0.15), slanted light shafts that
  slowly breathe (0.3), hazy giant mushrooms with glowing spots and vines with glowing bulbs
  (0.45), a drifting fog band and floating motes.
- **The walls:** dark silhouettes with stone texture, a thick ink outline, a soft blue glow
  and a pale rim light along the corridor; grass with pale tips, small glowing mushrooms on
  the floor, thin vines with bulbs on the ceiling.
- **Obstacles:** thorny brambles from the ceiling, stalagmites with a glowing crystal, silk
  webs with sparkling dew. Brambles and stalagmites share one look: a pale halo behind, a
  near-black body that is exactly the hitbox triangle, a thick ink outline and a bright
  contour all the way round. Background shapes are faint and have no outline, so they are
  never taken for obstacles.
- **The firefly:** round, with big eyes (it blinks, looks up or down with the flight, gets
  dizzy crosses after a crash), a yellow-green glowing lantern, fluttering wings (faster
  while rising), squash and stretch with the vertical speed and a short light trail.
- **Glow drops:** bobbing teardrops of light with a halo and a sparkle; collecting one gives a
  ring and sparks.
- **In front:** dark leaves over the walls (parallax 1.4) and a vignette (CSS overlay).

Walls and obstacles keep their rim everywhere, not only in the firefly's light; background
shapes are hazy so they are never taken for obstacles.

**Performance:** glows are pre-rendered sprites, grass and stones are batched into a few
paths, the sky and vignette are CSS. If frames come slowly on average (a slow phone), the
canvas drops its pixel density once from 2 to 1.25.

**Portrait and landscape:** the field fills the free space up to an aspect of 2:1. A wide
field shows the full height and more of the way ahead; a narrow one keeps at least 8.5 units
across and centres the 10-unit cave band with rock above and below.

Crash: a burst of sparks and a short shake, no flashing. Reduced motion: no shake, no wing
beat, no pulse, blinking, bobbing, swaying or drifting, no trail.

## Files

`src/games/caveflyer/` – `index.ts`, `module.ts`, `routes.ts`, `settings.ts`, `speeds.ts`,
`store.ts`, `i18n.ts`, `i18n.de.ts`, `Logo.vue`, `FlyerLobby.vue`, `FlyerPlay.vue`,
`FlyerPlayRoute.vue`, `FlyerField.vue`, `FlyerRules.vue`, `FlyerSettings.vue`,
`useFlyerLoop.ts`, `render.ts`, `logic/{cave,engine,bot,types}.ts`.
