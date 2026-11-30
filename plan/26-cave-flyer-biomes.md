# 26 – Cave Flyer: themed stretches (biomes)

**Status:** done (see *Notes on the implementation* at the end). Extends [plan 24](24-cave-flyer.md). Docs to update:
[docs/games/caveflyer.md](../docs/games/caveflyer.md).

During one flight the firefly passes through **stretches with different themes** – each with
its own look, its own shape of the corridor and one or two hazards of its own – instead of
one endless grotto. The flight leaves the cave into a night forest and dives back in through
another cave mouth. Everything stays seeded, random access and fair, like the grotto today.

## 0. Feasibility

**Feasible, medium to large effort – mostly drawing work.** No new dependency, no backend,
the game API and the modes stay as they are.

| Building block | Today | New work |
| --- | --- | --- |
| Corridor (`caveAt`) | centre line + gap from noise, one parameter set | parameters per biome, blended at the borders; open sky in the forest |
| Obstacles (`obstacleIn`) | roots, rocks, webs, spiders; one per slot | a weighted kind table per biome; new kinds (pillar, lava blob, falling icicle, tree, branch, owl) |
| Wind (`windAt`) | up/down currents on their own lattice | waterfalls and lava heat as biome-bound currents |
| Renderer (`render.ts`, 1 261 lines) | one palette, one set of layers | one module per biome, cross-fade at the borders, cave mouths |
| Bot fairness test | 2 km per speed | also across every border and in every biome |

**Risks**

1. *Fairness at the borders* – a corridor that suddenly widens or narrows, or an obstacle
   right at a cave mouth. Mitigation: borders are **blend zones** without obstacles, the
   slope of the centre line stays limited, and the bot flies every border kind.
2. *Performance* – two palettes and two layer sets can be visible at once (only during a
   blend). Each biome draws its own layers only when it is on screen; glows stay cached
   sprites per biome colour.
3. *Readability* – new colours (lava, water, green forest) must keep the rule of plan 24:
   everything the firefly can touch is darker than the corridor and has a pale rim. A
   contrast check per palette is part of the tests.
4. *Size of `render.ts`* – it is already large; the biomes are the moment to split it.

## 1. Biomes

| Biome | Name (en / de) | Corridor | Hazards (deadly) | Other elements (not deadly) | Look |
| --- | --- | --- | --- | --- | --- |
| `grotto` | Firefly grotto / Glühwürmchengrotte | as today | roots, rocks, webs, spiders | wind | today's deep blue, hand-inked look |
| `cavern` | Great cavern / Große Halle | **very wide** (gap +40 %), calm centre line | **pillars** (stalactite and stalagmite almost meeting, one gap to fly through), single stalactites | slow, wide wind; drops in big arcs | dark violet, far away crystal walls, echoing light shafts, mist on the floor |
| `falls` | Waterfalls / Wasserfälle | normal, a little wavy | roots, rocks; wet slippery-looking webs | **water curtains**: strong down-currents over 2–4 m (like wind, visible as falling water), spray rising from pools (weak up-current) | teal and white water, wet glinting walls, pools on the floor |
| `lava` | Ember depths / Glutkammer | narrower in the middle, floor a little lower | **lava blobs** jumping from the floor on a fixed arc (timed by the firefly's x, like the spiders), rocks | **heat** over lava pools: up-currents | dark basalt, glowing orange cracks and lava pools – the only biome that lights itself (also in the dark flight) |
| `ice` | Ice cave / Eishöhle | normal, smooth walls (little roughness) | **falling icicles** (see below), ice stalagmites | cold draughts (weak wind) | pale blue and white, translucent ice walls with a frosty rim, glittering frost, frozen bubbles in the walls |
| `forest` | Night forest / Nachtwald | **no ceiling**: open night sky, ground below | **trees** (trunks from the ground), **branches** reaching in from the canopy at the top **at regular intervals**, **owls** sitting on the top branches | gusts of wind, falling leaves (decoration) | moonlit blue-green, tree silhouettes in three parallax layers, stars, moon, other fireflies far away |

Hazard details:

- **Pillar** (cavern): a stalactite and a stalagmite at the same x leaving a **gap** of at
  least `PASSAGE + 0.4` at a seeded height – the cavern's slalom. Collision: two triangles.
- **Lava blob** (lava): a circle on a parabola from a pool in the floor, height and period
  seeded, the highest point always leaves `PASSAGE` below the ceiling; drawn with a short
  glowing trail. Timed by `flyerX` exactly like `spiderY`, so it stays deterministic.
- **Falling icicle** (ice): hangs from the ceiling like a root. Each icicle falls either
  **early** or **late** (seeded, about half and half) – **never while the firefly passes**:
  - **Early:** it wobbles and drops ice crumbs about 2 s before the firefly arrives, falls
    (accelerating) and **sticks in the floor** as an ice spike at the latest 0.9 s before the
    firefly reaches it. The way is **over it** – the spike leaves at least `PASSAGE` above.
  - **Late:** it still hangs while the firefly passes and only wobbles and falls once the
    firefly is past (at least 0.25 s after its hitbox has left the icicle's x) – it crashes
    down behind the firefly. The way is **under it** – the hanging icicle leaves at least
    `PASSAGE` below.
  - The two answers differ: an icicle that wobbles ahead means "go over", a still hanging
    one means "go under". In portrait the view ahead is short (about 1 s), so an early
    icicle may already be falling or sticking in the floor when it scrolls in – the spike on
    the floor is then the signal; landscape shows the whole fall.
  - Its state (hanging, wobbling, falling, stuck) and position are a pure function of the
    firefly's x – like `spiderY` – so it stays deterministic and the bot can test it. The
    hitbox is the icicle's triangle wherever it is; while falling it is a moving triangle.
  - The neighbour (slalom) rule treats an early icicle as a floor obstacle and a late one as
    a ceiling obstacle.
  - With reduced motion the early warning is a still crack mark at the ceiling instead of the
    wobble, and late icicles do not visibly fall behind the firefly (they simply stay); the
    early fall itself is gameplay and stays.
- **Tree** (forest): a tall, narrow triangle from the ground; its rounded crown is part of the
  hitbox. Same passage rule as rocks.
- **Branch** (forest): a twisted triangle reaching down from the canopy at the top edge.
  **Regular:** at most 2 slots (≈ 12 m) of the top band stay without a branch or owl, so
  hugging the sky is never safe for long; a passage of at least `PASSAGE` always stays
  below. Trees on the ground are rarer in the forest so the corridor between does not get
  too tight; the neighbour (slalom) rule applies as everywhere.
- **Owl** (forest): sits on a top branch (circle hitbox around body and branch tip), turns its
  head towards the firefly and blinks – decoration only, it does not move its hitbox. Owls
  sit a little lower than plain branches and are the hazard that keeps the very top busy.

### The forest: open sky

- There is no ceiling: `caveAt` returns `top = SKY` (a small margin under the top edge).
  The sky is a **soft limit** (decided): the firefly is stopped there (`y` clamped,
  `vy = 0`) instead of crashing.
- So that nobody simply flies along the top: branches and owls reach in from the canopy at
  the top edge at regular intervals (see above) – the top band is never free for long.
- In portrait, the field above the cave band normally shows rock; in the forest it shows the
  sky and the tree tops.

## 2. Sequence and borders

- **Order:** the flight always starts in the `grotto` (entry tunnel as today). Then the
  biomes follow in rounds: each round is a seeded shuffle of all biomes that are unlocked at
  that distance, and a biome never follows itself (if a round would start with the last
  biome of the previous one, its first two entries swap). Only the round and the one before
  are looked at → **random access** stays O(1).
- **Unlocked from** (so that the start stays the known grotto): `cavern` and `falls` from
  300 m, `ice` and `forest` from 600 m, `lava` from 900 m.
- **Length: 40 seconds** of flight per biome (decided; tunable in one constant
  `BIOME_TIME`). The scrolling speed only depends on x and the speed setting, so the flight
  time up to x has a closed form (`timeAt(x, speed)`: linear speed-up, then constant); the
  biome index is `floor(timeAt(x, speed) / BIOME_TIME)` → still random access. At normal
  speed a biome is about 170 m at the start and 290 m at top speed; at calm and fast it is
  also 40 s (the cave already depends on the speed setting).
- **Blend zone** of 5 s of flight at each border (part of the 40 s): corridor parameters (gap, centre amplitude,
  roughness) blend with `smooth`, no obstacles and no wind in it, one arc of drops as a gate.
- **Leaving the cave** (→ `forest`): the ceiling rises in a rounded **cave mouth** out of the
  field over the blend zone, the floor turns into earth and grass; the sky fades in behind.
- **Entering again** (`forest` →): a cliff with an arched mouth comes in from the right; the
  ceiling comes down at a limited slope (the bot's climb rate with margin), so the mouth is
  always reachable from where the firefly can be. A row of glow drops leads into it.
- Difficulty (gap narrowing, speed, obstacle chance) still depends on the **distance**, not
  on the biome; a biome only changes the parameters around it (factors, kind weights).

## 3. Engine (`logic/`)

```ts
type Biome = 'grotto' | 'cavern' | 'falls' | 'ice' | 'lava' | 'forest'

timeAt(x, speed) → number                                         // seconds of flight up to x
biomeAt(seed, x, speed) → { biome: Biome; from: number; to: number }   // random access
biomeBlend(seed, x, speed) → { a: Biome; b: Biome; t: number }         // t = 0 … 1 inside a blend zone

// unchanged signatures, biome-aware inside:
caveAt(seed, x, speed)            // top may be SKY in the forest
obstacleIn(seed, slot, speed)     // kind table per biome; none in blend zones
dropsIn(seed, slot, speed)
windAt(seed, x)                   // + water curtains, spray, lava heat
```

- One parameter table `BIOMES` (gap factor, centre amplitude, roughness, obstacle kind
  weights, wind chance/direction) – the single place for tuning.
- New obstacle kinds `pillar`, `blob`, `icicle`, `tree`, `branch`, `owl` in `Obstacle`, each with `hitsObstacle`
  support and a passage guarantee; the neighbour rule (`sideOf`) knows them (a pillar blocks
  both sides but leaves its gap).
- `step`: the soft sky (clamp instead of crash) where `caveAt` reports open sky.
- **World version:** `FlyerRun` gets `world: 2`. Runs saved before the update have no
  `world` and are continued as before (grotto only, `world: 1`), so an update never changes
  a running flight. New runs use `world: 2`. `GENERATOR_VERSION` (plan 19) is bumped.
- Score unchanged (metres + drops), so records stay comparable.

## 4. Rendering

- Split `render.ts` into `render/`:
  - `scene.ts` – frame setup, the order of layers, blending two biomes;
  - `common.ts` – sprites, glows, wall drawing with rim, drops, firefly, trail, darkness;
  - `grotto.ts`, `cavern.ts`, `falls.ts`, `ice.ts`, `lava.ts`, `forest.ts` – palette, far / mid /
    front layers, wall texture, the biome's hazards;
  - `mouth.ts` – cave mouth and cliff at forest borders.
- **Cross-fade:** in a blend zone both biomes draw their background layers with alpha
  `1 − t` / `t`; walls are drawn once with the blended palette. The CSS sky of `FlyerField`
  becomes a canvas layer (or a CSS variable set per frame only when the biome changes).
- Each biome follows the hand-inked style of plan 24 (ink silhouettes, pale rim, soft
  glows); shapes and characters are original.
- **Dark flight:** lava pools and blobs, the moon in the forest and the water's glint are
  light sources that shine through the darkness (like the drops today); the forest is not
  brighter than the grotto, the moon only lights the sky.
- **Reduced motion:** water curtains as still streaks, lava without bubbling, icicles warn
  with a still crack mark instead of wobbling (the early fall is gameplay and stays), owls do
  not turn or blink, no falling leaves, no parallax of the stars; the cross-fade stays (it is not motion).
- No flashing (WCAG 2.3.1): lava glows steadily, blobs do not flash.

## 5. UI

- When a new biome starts, its name shows briefly at the top of the field (also announced
  in a new polite `aria-live` region), e.g. "Night forest".
- **Result dialog:** the biomes reached on this flight as small icons, farthest biome named
  ("You reached the Ember depths").
- **Lobby / rules:** the rules card gets a short section on the biomes and their hazards;
  the lobby art may show the cave mouth.
- No new mode, no new setting: biomes are part of `endless` and `dark`.

## 6. Accessibility

- Every hazard differs from the corridor in brightness and shape, not only in colour
  (lava blobs are round with a dark core, water curtains are lines, not areas).
- The calm speed keeps its wider corridor in every biome (gap +0.8 on top of the biome
  factor); the bot test runs at calm too.
- `ACCESSIBILITY.md`: mention the biome announcement.

## 7. Plan 19 (shared grotto, daily)

Biomes are pure functions of the seed, so a shared or daily grotto contains the same
biomes in the same order. The generator version bump is required (golden test over
`biomeAt`, `caveAt`, `obstacleIn`, `dropsIn`, `windAt` across several biome borders).

## 8. Tests

- **Sequence:** same seed → same biomes; never the same biome twice in a row; unlock
  distances respected; `biomeAt` agrees with walking the sequence from 0.
- **Corridor:** gap never below the minimum, also inside blend zones; centre-line slope
  limited at cave mouths; no obstacle and no wind in a blend zone.
- **New hazards:** pillar gap, lava blob highest point, trees and branches leave `PASSAGE`;
  collision for every new kind.
- **Ice:** an icicle's state and position over the firefly's x; an early icicle sticks in the
  floor ≥ 0.9 s before the firefly arrives and leaves `PASSAGE` above, a late one leaves
  `PASSAGE` below and starts falling only ≥ 0.25 s after the firefly has passed – at every
  speed; no icicle is ever moving at the firefly's x; both kinds occur.
- **Forest:** soft sky clamps without crash; re-entry mouth reachable; the top band never
  stays free longer than 2 slots; owls and branches always leave `PASSAGE` below.
- **Biome length:** `timeAt` agrees with summing the physics steps; every biome lasts 40 s
  at every speed (± one step).
- **Bot:** flies 5 km at every speed and several seeds without crashing – so every biome and
  every border kind is crossed.
- **Saved runs:** a run without `world` keeps the grotto-only cave.
- **Renderer:** smoke test per biome and for a blend frame (stubbed canvas); palette
  contrast check.
- **E2E:** unchanged page list; a screenshot check per biome via a test seed is optional.

## 9. Order of work

1. `biomeAt` / blend, parameter table, corridor per biome, world version – with tests and
   the bot (still drawn as grotto).
2. Split `render.ts`; cross-fade; `cavern` (only new pillars – smallest step).
3. `forest` with the open sky, cave mouth and re-entry.
4. `ice` (falling icicles), `falls` (water curtains as wind) and `lava` (blobs, heat).
5. Biome name, result icons, rules, docs, changelog, accessibility pass, performance check
   on a low-end Android.

## Decisions

| Question | Decision |
| --- | --- |
| Biomes | Grotto, cavern, waterfalls, lava, night forest – plus an **ice cave with falling icicles** that fall either early (fly over the spike) or late (fly under, it falls behind you). |
| Order | **Random** per flight (seeded shuffle per round, never the same biome twice in a row). |
| Forest sky | **Soft limit**; in return regular branches and owls at the top edge, so the top is never safe for long. |
| Length | **40 seconds** per biome to start with (one constant, can be tuned). |
| Start (changed later) | A short flight of **10 seconds** in the grotto, then straight into a **random biome** – no unlock distances any more. |
| Names | Firefly grotto, Great cavern, Waterfalls, Ice cave, Ember depths, Night forest / Glühwürmchengrotte, Große Halle, Wasserfälle, Eishöhle, Glutkammer, Nachtwald. |

## Notes on the implementation

- **Logic:** `logic/biomes.ts` (sequence, `timeAt` / `distanceAt`, blends, worlds) and a
  biome-aware `logic/cave.ts` (corridor shapes, obstacle kinds per biome, wind kinds). All
  functions take an optional `world` (default 2); world 1 is pinned to the cave of before by a
  hash test, so saved flights never change.
- **Spiders and webs** come up sooner in world 2 (150 m / 210 m instead of 220 m / 350 m):
  the grotto is alone only for its first stretches (about 370 m at the normal speed), and
  later grotto stretches are too narrow for a swinging spider.
- **Cave mouths:** the ceiling eases up out of the field (squared blend); a test checks it
  never comes down faster than the grotto's own rough walls at top speed (4.6 units/s, the
  firefly sinks at up to 5). The ember depths are the narrowest (corridor ≥ 2.7 units with
  roughness).
- **Icicles:** early ones start falling 2.1 s before the firefly reaches them (after a 0.6 s
  wobble), fall for 0.8 s and are stuck at least 1.3 s before it arrives; late ones fall from
  0.25 s after it has passed. *Some icicles do not fall* was dropped – early and late are
  the two clear cases.
- **Forest:** trees keep below a tree line (canopy reach + owl + passage + 0.4), so the slalom
  rule is not needed there; at least one of every two slots has a branch or an owl at the top.
  In portrait the canopy fills the space above the band.
- **Rendering:** `render.ts` split into `render/` as planned; the skies are CSS layers in
  `FlyerField` whose opacity follows the blend (set directly, not through the template, so a
  re-render cannot reset it). Background and palette follow the blend in the middle of the
  view, wall decoration the blend at its own x.
- **Bot:** 5 km at every speed for two seeds in the tests (every biome and border kind is
  crossed); during development 5 km for four seeds per speed.
- **Plan 19:** the generator version bump is due when plan 19 is implemented (no
  `GENERATOR_VERSION` exists yet).
- **Not done:** a performance check on a low-end Android (to do before the release); the lobby
  art still shows the grotto.
- **Short start:** the flight starts with 10 s in the grotto (`ENTRY_TIME`) and goes straight
  into a random biome; the unlock distances (cavern and waterfalls 300 m, ice and forest
  600 m, lava 900 m) are gone, every biome can come first. (Changed before the biomes were
  released, so world 2 simply changed; no flights with biomes were saved yet.)
- **Ember depths smoothed:** swing 0.7 and roughness 0.9 (instead of 0.85 / 1.1), so no biome
  brings the ceiling down faster than the grotto's own walls at top speed – a test checks the
  whole cave, not only the mouths.
