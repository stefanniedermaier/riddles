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

- **Walls:** a centre line from two octaves of value noise (cosine interpolation between
  hashed lattice points), a gap that narrows with the distance, and a little roughness per
  wall. The first 40 m are a wide, straight entry tunnel that blends into the cave.
- **Slots** of 6 m hold either one obstacle or an arc of 3–5 glow drops:
  hanging roots (from the ceiling) and mossy rocks (from the floor) from 120 m, spider webs
  hanging close to a wall from 500 m. Every obstacle leaves a passage of at least 1.75 units;
  two obstacles on opposite sides too close together are never generated.
- Obstacles are cached (they are pure); collision: the firefly is a circle against the walls
  (sampled across its width), triangles (roots, rocks) and circles (webs).

## Engine and loop

- `logic/engine.ts` – `step(run, holding)` is one fixed physics step of 1/60 s: gravity 19,
  lift 38 units/s² while holding, vertical speed clamped to 7.5 units/s; scrolling, glow drops,
  crash. Same run and inputs → same flight on every device.
- `useFlyerLoop.ts` – `requestAnimationFrame` with a fixed step (catch-up limited to 250 ms);
  the renderer interpolates between the last two steps.
- Pauses by itself when the app goes to the background, the window loses focus, a dialog
  opens or a second finger touches the field; the flight is saved on every pause and when
  leaving, and waits for a touch.
- `logic/bot.ts` (tests only) flies 2 km at every speed and several seeds without crashing –
  the fairness check of the generator.

## Look – the firefly grotto (`render.ts`, Canvas 2D)

Night gradient, far silhouettes of stalactites and mounds (parallax 0.25), glowing mushrooms
and drifting spores (parallax 0.55), dark earth walls with a bright moss rim, grass on the
floor and rootlets on the ceiling. The firefly carries a warm additive light, beats its wings
(faster while rising) and leaves a short light trail; glow drops pulse in pale cyan.
Walls and obstacles keep a bright rim everywhere, not only in the firefly's light.

**Portrait and landscape:** the field fills the free space up to an aspect of 2:1. A wide
field shows the full height and more of the way ahead; a narrow one keeps at least 8.5 units
across and centres the 10-unit cave band with rock above and below.

Crash: a burst of sparks and a short shake, no flashing. Reduced motion: no shake, no wing
beat, no pulse, no trail, no drifting spores.

## Files

`src/games/caveflyer/` – `index.ts`, `module.ts`, `routes.ts`, `settings.ts`, `speeds.ts`,
`store.ts`, `i18n.ts`, `i18n.de.ts`, `Logo.vue`, `FlyerLobby.vue`, `FlyerPlay.vue`,
`FlyerPlayRoute.vue`, `FlyerField.vue`, `FlyerRules.vue`, `FlyerSettings.vue`,
`useFlyerLoop.ts`, `render.ts`, `logic/{cave,engine,bot,types}.ts`.
