# Cave Flyer

The one-button cave-flying genre: a firefly flies through an endless, winding grotto that
scrolls from right to left – **hold** to rise, **let go** to sink, touch nothing. Only the
genre is shared; rules details, artwork and colours are original. Riddles' second
continuous real-time game after Snake. Plans: [24 – Cave Flyer](../../plan/24-cave-flyer.md),
[26 – biomes](../../plan/26-cave-flyer-biomes.md).

During one flight the surroundings change every 40 seconds: the **firefly grotto**, the
**great cavern**, the **waterfalls**, the **ice cave**, the **ember depths** and the **night
forest** – each with its own corridor, hazards, wind and look (see *Biomes*).

## Mode and speeds

Two modes (statistics kind `score`, one best per mode; the speed of the best score is stored
next to it in `caveflyer:records:v1` and shown in the lobby):

| Mode        | Variant   | What is different                                                     |
| ----------- | --------- | --------------------------------------------------------------------- |
| Endless     | `endless` | the whole grotto is lit                                               |
| Dark flight | `dark`    | darkness outside the firefly's light; a glow drop widens it for 4 s   |

The dark flight uses the same grotto and rules; only the drawing differs (and the light
boost, `glow` in the run). The light comes from the firefly's lantern (its abdomen) and
spreads all round in the lantern's oval, turning with the firefly; outside it the cave is close
to black – the walls keep a faint rim and the hazards a faint outline, and light sources – glow
drops, crystals, glowing mushrooms, bulbs, spider eyes – shine through. The moon of the night
forest always stays in the background.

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

## Biomes (`logic/biomes.ts`)

| Biome | Corridor | Hazards | Wind | Look |
| --- | --- | --- | --- | --- |
| Firefly grotto (`grotto`) | as below | thorny roots, rocks, spiders, webs | up / down air | deep blue, hand-inked |
| Great cavern (`cavern`) | 40 % wider (at most 8.4), calmer | **pillars** (a stalactite and a stalagmite with a gap of 2.15–2.75 units at a seeded height; more than half of its obstacles, and two in a row may stand close where their gaps overlap by at least 1.2 units – straight through both), stalactites, stalagmites | slow, wide air | dark violet, crystal walls, columns, floor mist |
| Waterfalls (`falls`) | a little wavier; **rivers** in floor basins | dripping roots, wet rocks, dewy webs, **springs** (water columns out of floor pools), **driftwood and stones** falling with a curtain | **water curtains** (2–4 m, down 7.5–9.5) and spray (up) | teal, falling water, moss, river water |
| Ice cave (`ice`) | smooth walls | **falling icicles**, ice stalagmites | cold draughts | pale blue, frost, frozen bubbles |
| Ember depths (`lava`) | as wide as the grotto, calmer, floor lower | **lava blobs** jumping out of pools, basalt spikes | **heat** (up 3.5–5.5) | basalt, glowing cracks; a pool only where a blob jumps – lights itself in the dark flight |
| Night forest (`forest`) | **no ceiling** – an open sky; the floor wanders up and down with the lane (`forestLane`) | **bushes** and **mushrooms** (under a mushroom's cap only the stalk is deadly) and **Venus flytraps** (snapping up) from the ground – in nearly every slot without a branch or owl, reaching up to just below the lane – **branches** and **owls** (flying in from the right on a wave) at the top, one in every pair of slots; the free lane between them wanders up and down by 0.75 and narrows now and then to 1.35 units | gusts | moonlit, stars, tree layers, canopy |

- **Sequence:** a short flight of 10 s in the grotto (`ENTRY_TIME`, about 43 m at the normal
  speed), then straight into a random biome; after it a seeded shuffle bag – every biome once
  per round, never the same one twice in a row. All biomes can come up from the start.
- **Length:** 40 s of flight per biome at every speed (`BIOME_TIME`). The scrolling speed only
  depends on x, so the time of flight up to x has a closed form (`timeAt`, `distanceAt`) and
  the biome at any x is found directly; the sequence is walked once per seed and cached.
- **Borders:** the corridor shape (gap, swing, roughness, shift, open sky) blends over the
  first 5 s of a new biome – no obstacles and no wind there. Leaving the cave, the ceiling
  rises out of the field (a cave mouth with ivy); coming back, it comes down no steeper than
  the grotto's own rough walls.
- **Waterfalls:** about 30 % of its slot pairs (12 units) hold a **river** – the floor sinks
  into a basin (banks of 2.5 units) and its water rises and falls once or twice while the
  firefly crosses it, as a function of the firefly's x (`riverLevel`): high water at both
  ends, lowest in between; the water is solid like the floor (`corridorAt` and `hitsWall` take
  the lower of rock and water), and the passage above high water is at least `PASSAGE` + 0.8.
  About 30 % of its other obstacles are **springs** (`geyser`): a pebble-ringed pool that is
  calm, then boils ever harder, then shoots a column of water up to a seeded height, holds it
  and sinks back (`geyserAt`, `geyserColumn` – the column is the hitbox). About half of the
  curtains whose neighbours leave one side free carry **driftwood or a stone** (`debris`):
  wedged in the cleft, it wobbles and sheds drops, comes loose and falls with the water, so
  that the free side stays a passage while the firefly crosses; no glow drop lies in its way.
- **Falling icicles** fall in view – a portrait field shows only 6.4 units ahead of the
  firefly and 2.1 behind it. **Early** ones start falling 1.5 s before the firefly arrives, but
  never more than 5 units ahead, wobble for 0.6 s (at most 1.2 units) before and stick in the
  floor after 35 % of that way (fly over them); **late** ones still hang while the firefly
  passes, wobble as soon as it is past, fall 0.2 units later and land 0.9 units after that,
  right behind it (fly under them). Never while it passes. With reduced motion an early one shows a still crack mark instead of
  the wobble, and a late one simply stays.
- **Lava blobs** jump on a parabola from their pool, once every 1.5–2.1 s of flight; at the top
  of their jump they leave the passage below the ceiling. Their spawn is marked on the floor
  (drawn over the wall): a glowing pool ringed with stones, bubbling harder before a jump, its
  smoke rising about as high as the blob jumps. Pools lie nowhere else.
- **Owls** fly in from the right at 0.6 of the firefly's speed, on a wave (1.6–2.3 units
  high, one wave every 2.6–3.8 units of their way): at the top they nearly touch the sky, so
  nothing passes above them; at the bottom they reach down to the middle lane.
- **Venus flytraps** lie open on the floor (a lure glows in the mouth), twitch from
  `trigger + 1.1` units ahead (at most 6.2 – in view), snap up over 0.7 units and are fully up
  2.8–4.4 units before the firefly arrives (about a second at the start, half a second at the
  top speed); behind it they sink back. Head and stalk are deadly; snapped up they stay below
  the lowest owl by the passage, like the trees.
- **The open sky** of the forest is a soft limit: the firefly is stopped there, it does not
  crash. Branches and owls reach in from the canopy at least every other slot (never more than
  two slots – 12 m – free), and bushes, mushrooms and snapped-up flytraps stay low enough that
  a middle lane is always free.
- **Worlds:** a run stores its `world` – `2` with biomes; flights saved before biomes existed
  have none and are continued as `1`, the grotto-only cave (a test pins it to the cave of
  before). Webs and spiders come up sooner in world 2 (150 m, 210 m), since the grotto is
  alone only for its first stretches.
- **Shared grotto and daily grotto (plan 19):** a shared link carries the seed, the speed and
  where the friend crashed; the grotto is flown at that speed (the speed setting stays), the
  friend's score is a *To beat* panel in the HUD and a dashed line with a flag marks the crash.
  *Fly again* flies the same grotto again. The daily grotto is *Endless* at the normal speed;
  its best flight of the day counts. Generator version 2 (`seeded.version`): the night forest's
  obstacles changed – bushes and mushrooms on a stalk from the ground, owls that fly in from the
  right – so links of version 1 offer a new grotto. Version 3: owls on a wave, flytraps, a
  ember depths as wide as the grotto and icicles that fall in view. Version 4: twice as many,
  taller bushes, mushrooms and flytraps in the night forest on a lower floor.
- **On screen:** the name of a new biome shows briefly at the top and is announced to screen
  readers; the result names the last biome and shows a dot per biome seen.

## The grotto (`logic/cave.ts`)

Everything is a function of the seed and a position – nothing is stored, a saved flight
regenerates the same grotto, and any stretch can be drawn directly:

- **Walls:** a centre line from two octaves of value noise (wavelengths of 20 and 10 m, gentle
  enough for the slow vertical speeds) (cosine interpolation between
  hashed lattice points), a gap that narrows with the distance, and a little roughness per
  wall. The first 40 m are a wide, straight entry tunnel that blends into the cave.
  From world 3 (v0.25) a slow third octave (47 m) joins them and the sum is pushed away from
  the middle (`strayOf`), so the corridor keeps to the upper or the lower part of the field for
  a while instead of hugging the middle (about 1.5 times as far from it on average); the walls
  still never come down faster than the firefly can sink.
- **Slots** of 6 m hold one thing: an obstacle or an arc of 3–5 glow drops.
  - **Thorny roots** (from the ceiling) and **rocks** (from the floor) from 120 m.
  - **Spiders** from 350 m: hanging on a silk thread, swinging between just under the ceiling
    and a lowest point that still leaves the passage plus 0.5 units below; one swing every
    5–8 m of flight (their height is a function of the firefly's x, so it is deterministic).
    The thread does not count, only the body (a circle).
  - **Spider webs** from 220 m: an orb web (a convex, slightly irregular outline around its
    hub – the convex hull, so the hitbox is exactly what is drawn) held by one to three threads
    like a real web: the first always up to the ceiling, the others to the ceiling or the
    floor. Only the web is deadly; the threads are silk and can be flown through. A web
    leaves the passage on one side.
  - Every obstacle leaves a passage of at least 1.75 units; two obstacles on opposite sides
    are at least 0.95 s of flight apart (grows with the scrolling speed).
- **Wind currents** from 160 m, on a lattice of their own (16 m cells, 28–45 % of them):
  9–14 m long, pushing up or down with 3–6 units/s², easing in and out. Gentle enough that
  the firefly always still sinks and still rises. Drawn as part of the cave: a current blows
  out of a **hole** as wide as itself (`holesAround`) – in the floor when it blows up, in the
  ceiling when it blows down – open to the edge of the screen; its walls curve away over
  0.7 units at each end. Collision does not change: along the line where the wall was, the
  air rushes through in bright, wavering strands, and crossing it still crashes – the current
  carries the firefly away (a jet of sparks to the edge instead of the burst). Nothing stands
  or hangs on the side of a hole (webs and icicles on neither side), and spray holes never lie
  in a river. In each biome's look: the void darkens towards the edge – a lava vent glows from
  below – and what the current carries (streaks, snowflakes, droplets, shimmer, leaves)
  streams through it and out over the current's whole length. Water curtains pour from a
  cleft in the ceiling, the forest's down gusts from its open sky: no hole. Flights saved
  before the biomes have no holes.
- **Ledges** (world 3, `ledgesAround`): at about two thirds of the holes the wall on the hole's
  side lies on another level behind it – higher behind a hole in the floor, lower behind one in
  the ceiling, so the current helps over (or under) the edge. The line where the wall was moves
  to the new level across the hole, so the edge stands at the hole's far rim; the new level
  holds for 4 m and eases back over 9 m. A ledge steps 0.6–1.8 units and always leaves
  3.05 units of corridor; nothing stands or hangs from the hole to 3 m behind the edge. None
  near a river and none in the night forest (its lane keeps its height).
- Obstacles are cached (they are pure); collision: the firefly is a circle against the walls
  (sampled across its width), triangles (roots, rocks), convex polygons (webs) and circles
  (spiders).

## Engine and loop

- `logic/engine.ts` – `step(run, holding)` is one fixed physics step of 1/60 s: gravity 11,
  lift 28 units/s² while holding, falling at most 5 and rising at most 6.5 units/s; wind,
  scrolling, glow drops, crash. Gentle on purpose: the firefly sinks slowly, and holding stops the fastest
  fall within a third of a second. Same run and inputs → same flight on every device.
- Saved flights: `caveflyer:current:<mode>:v3` – the cave changed twice in v0.17.0 (a gentler
  shape, then spiders, anchored webs and wind), so flights saved before (`…:v1`, `…:v2`) are dropped
  by the descriptor's `migrate`.
- `useFlyerLoop.ts` – `requestAnimationFrame` (`core/frameLoop.ts`) with a fixed step (catch-up
  limited to 250 ms); the renderer interpolates between the last two steps. The waiting
  animation before the start runs only while nothing covers the field – behind the pause
  menu, the rules or another dialog it stops drawing.
- Pauses by itself when the app goes to the background, the window loses focus, a dialog
  opens or a second finger touches the field; the flight is saved on every pause and when
  leaving, and waits for a touch.
- `logic/bot.ts` (tests only) looks about 1.3 s ahead and flies 2 km in the grotto-only cave
  and 5 km with biomes at every speed and several seeds without crashing – every biome and
  every border, spiders, webs, icicles, lava blobs, owls, flytraps and wind included – the fairness
  check of the generator.

## Look (`render/`, Canvas 2D)

`render/scene.ts` draws a frame and returns the biome blend in the middle of the view;
`render/common.ts` holds the frame, sprites, walls, hazards, drops, the firefly and the
darkness; one module per biome (`grotto`, `cavern`, `falls`, `ice`, `lava`, `forest`) brings
its palette, background layers, wall decoration and hazards; `mouth.ts` the cave mouths and
`wind.ts` the currents. At a border both biomes draw their background (fading out and in),
the walls use the mixed palette, and the field's CSS sky of each biome fades with it. Every
palette keeps walls and hazards near-black with a bright rim (checked by a test).

### The firefly grotto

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

**Phones are flown upright:** on a phone on its side (`PHONE_SIDEWAYS`: landscape, a touch
screen and at most 540 px high) the field would be a thin strip under the browser's bars. The
play view and the tutorial ask for portrait while they are open (`usePortraitOnly` in
`core/orientation.ts`, best effort); where the browser refuses (iOS, most tabs), a note covers
the screen until the phone is turned (`FlyerUpright.vue`) and the flight pauses. Tablets and
computers fly in either orientation.

Crash: a burst of sparks and a short shake, no flashing. Reduced motion: no shake, no wing
beat, no pulse, blinking, bobbing, swaying or drifting, no trail.

## Tutorial

Start it from *How to play* in the lobby or the rules dialog of the play view. A short practice
course: a calm stretch of the grotto picked from a reserved seed (a straight part, an arc of
glow drops, a rock and a root) – the generator is not changed, a test checks that the course
still looks like this. Flown at 0.6 of the calm speed.

1. E – the firefly flies on by itself: hold to rise, let go to sink.
2. ▶ – rise and sink three times (the flight starts with the first press).
3. ▶ – collect three glow drops.
4. ▶ – fly through the gaps beside a rock and a root.
5. E – walls and obstacles end a real flight; it gets narrower and faster.
6. E – the biomes and the dark flight.

A crash, or flying past the drops or the end of the stretch without finishing the step, goes
back to the last success inside the step; presses and drops already done still count. The
canvas draws the mark (`coach` area).

E = explanation (*Next*), A = action (waits for the move; others are refused with a nudge), ▶ =
waits for the game (the game is frozen and shows a pause sign in between).

Files: `logic/tutorial.ts` (position and script), `FlyerTutorial.vue`,
`logic/__tests__/tutorial.test.ts` (replay of every step). Shared parts:
[tutorials](../tutorials.md).

## Files

`src/games/caveflyer/` – `index.ts`, `module.ts`, `routes.ts`, `settings.ts`, `speeds.ts`,
`store.ts`, `i18n.ts`, `i18n.de.ts`, `Logo.vue`, `FlyerLobby.vue`, `FlyerPlay.vue`,
`FlyerField.vue`, `FlyerRules.vue`, `FlyerSettings.vue`,
`useFlyerLoop.ts`, `render/{scene,common,grotto,cavern,falls,ice,lava,forest,mouth,wind}.ts`,
`logic/{biomes,cave,engine,bot,types}.ts`.
