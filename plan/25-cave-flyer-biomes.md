# 25 – Cave Flyer: themed stretches (biomes)

**Status:** proposed, not started. Extends [plan 24](24-cave-flyer.md). Docs to update:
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
| Obstacles (`obstacleIn`) | roots, rocks, webs, spiders; one per slot | a weighted kind table per biome; three new kinds (lava blob, pillar, tree) |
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
| `forest` | Night forest / Nachtwald | **no ceiling**: open night sky, ground below | **trees** (trunks from the ground), **hanging branches** from the tree crowns at the top, bushes | gusts of wind, falling leaves (decoration) | moonlit blue-green, tree silhouettes in three parallax layers, stars, moon, other fireflies far away |

Hazard details:

- **Pillar** (cavern): a stalactite and a stalagmite at the same x leaving a **gap** of at
  least `PASSAGE + 0.4` at a seeded height – the cavern's slalom. Collision: two triangles.
- **Lava blob** (lava): a circle on a parabola from a pool in the floor, height and period
  seeded, the highest point always leaves `PASSAGE` below the ceiling; drawn with a short
  glowing trail. Timed by `flyerX` exactly like `spiderY`, so it stays deterministic.
- **Tree / branch** (forest): a trunk is a tall, narrow triangle from the ground (top ends
  in a rounded crown that is part of the hitbox); a branch is a triangle hanging from the
  top edge out of the canopy. Same passage rule as roots and rocks.

### The forest: open sky

- There is no ceiling: `caveAt` returns `top = SKY` (a small margin under the top edge).
  The sky is a **soft limit**: the firefly is stopped there (`y` clamped, `vy = 0`) instead of
  crashing – flying high in the open is meant to feel free.
- Hanging branches come from the top edge (the canopy of tall trees in front of the sky), so
  the upper part is still not always safe.
- In portrait, the field above the cave band normally shows rock; in the forest it shows the
  sky and the tree tops.

## 2. Sequence and borders

- **Order:** the flight always starts in the `grotto` (entry tunnel as today). Then the
  biomes follow in rounds: each round is a seeded shuffle of all biomes that are unlocked at
  that distance, and a biome never follows itself (if a round would start with the last
  biome of the previous one, its first two entries swap). Only the round and the one before
  are looked at → **random access** stays O(1).
- **Unlocked from** (so that the first minute stays the known grotto): `cavern` and `falls`
  from 400 m, `forest` from 800 m, `lava` from 1 200 m.
- **Length:** 280–420 m per biome (seeded) – about a minute at normal speed. Lengths are
  laid on a lattice so the biome at any x is computed directly (`biomeAt(seed, x)`).
- **Blend zone** of 40 m at each border: corridor parameters (gap, centre amplitude,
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
type Biome = 'grotto' | 'cavern' | 'falls' | 'lava' | 'forest'

biomeAt(seed, x) → { biome: Biome; from: number; to: number }   // random access
biomeBlend(seed, x) → { a: Biome; b: Biome; t: number }          // t = 0 … 1 inside a blend zone

// unchanged signatures, biome-aware inside:
caveAt(seed, x, speed)            // top may be SKY in the forest
obstacleIn(seed, slot, speed)     // kind table per biome; none in blend zones
dropsIn(seed, slot, speed)
windAt(seed, x)                   // + water curtains, spray, lava heat
```

- One parameter table `BIOMES` (gap factor, centre amplitude, roughness, obstacle kind
  weights, wind chance/direction) – the single place for tuning.
- New obstacle kinds `pillar`, `blob`, `tree`, `branch` in `Obstacle`, each with `hitsObstacle`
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
  - `grotto.ts`, `cavern.ts`, `falls.ts`, `lava.ts`, `forest.ts` – palette, far / mid /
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
- **Reduced motion:** water curtains as still streaks, lava without bubbling, no falling
  leaves, no parallax of the stars; the cross-fade stays (it is not motion).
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
- **Forest:** soft sky clamps without crash; re-entry mouth reachable.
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
4. `falls` (water curtains as wind) and `lava` (blobs, heat).
5. Biome name, result icons, rules, docs, changelog, accessibility pass, performance check
   on a low-end Android.

## Open questions for the owner

1. **Biomes:** are the five (grotto, cavern, falls, lava, forest) right, or should one be
   swapped (ideas: crystal cave, underground lake with a ceiling of reflections, mushroom
   forest)?
2. **Order:** random per flight (as proposed) or a fixed order (grotto → cavern → falls →
   forest → lava → …), which makes the biomes feel like a journey?
3. **Forest sky:** soft limit (proposed) or deadly like a ceiling?
4. **Length:** about a minute per biome at normal speed – shorter or longer?
5. **Names:** "Firefly grotto, Great cavern, Waterfalls, Ember depths, Night forest" /
   "Glühwürmchengrotte, Große Halle, Wasserfälle, Glutkammer, Nachtwald" – fine?
