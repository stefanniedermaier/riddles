/**
 * The grotto of Cave Flyer – pure, seeded and with random access.
 *
 * Everything is a function of the seed and a position, never of earlier parts of the cave, so
 * the cave is never stored: a saved run regenerates exactly the same grotto, and the renderer
 * can draw any stretch of it.
 *
 * - Ceiling and floor follow a centre line (two octaves of value noise) and a gap height that
 *   narrows with the distance; each wall has a little roughness of its own.
 * - A flight passes through biomes (`biomes.ts`): each shapes the corridor a little (wider,
 *   calmer, lower …), the night forest has no ceiling at all (an open sky that stops the
 *   firefly softly). Borders blend over a few seconds without obstacles or wind.
 * - The cave is cut into slots of `SLOT` units. A slot holds one thing: an obstacle or an arc
 *   of glow drops. Which obstacles come up depends on the biome – the grotto has roots, rocks,
 *   spiders and webs (only the web itself is deadly, not its threads); the great cavern
 *   pillars; the ice cave falling icicles; the ember depths jumping lava blobs; the night
 *   forest trees, snapping flytraps, branches and owls flying on a wave.
 * - Every obstacle leaves a passage of at least `PASSAGE` units – a spider at every point of
 *   its swing, an icicle in every state, a lava blob at the top of its jump.
 * - Wind currents (up or down, water curtains, spray, heat) blow over stretches of their own
 *   lattice, independent of the slots.
 *
 * World units: the field is `HEIGHT` units high; one unit along x is one metre.
 */
import { biomeBlend, scrollSpeed, weightOf, WORLD, type Biome, type World } from './biomes'
import type { Point, Speed } from './types'

export { scrollSpeed }

/** Height of the field. */
export const HEIGHT = 10
/** Radius of the firefly's hitbox (it is drawn larger). */
export const RADIUS = 0.3
/** Narrowest gap an obstacle may leave, measured without the wall roughness. */
export const PASSAGE = 1.75
/** Length of a slot (one obstacle or one arc of drops). */
export const SLOT = 6
/**
 * The open sky of the forest: the firefly is stopped this far below the top of the field
 * (a soft limit, no crash). Where the ceiling lies above it, there is no ceiling.
 */
export const SKY = 0.3
/** Where an open ceiling goes: well above the field (also in tall portrait views). */
const OPEN_TOP = -5

/** The straight, wide entry tunnel, then the cave blends in over `ENTRY` units. */
const ENTRY = 40
/** The gap narrows from `GAP_START` to `GAP_END` over `NARROW_OVER` metres (after the entry). */
const GAP_START = 6.4
const GAP_END = 3.6
const GAP_ENTRY = 8
const NARROW_OVER = 2000
/** The calm speed has a wider grotto. */
const CALM_GAP = 0.8
/** Walls stay at least this far inside the field. */
const MARGIN = 0.45
/** Wall roughness: how far a wall reaches into the gap, at most. */
const ROUGH = 0.3
/** A widened gap (the cavern) never gets wider than this. */
const WIDEST = 8.4

/** Time to swing from one side of the corridor to the other (s). */
const SLALOM_TIME = 0.95
/** Obstacles from this distance on, webs from `WEBS_FROM`, spiders from `SPIDERS_FROM`. */
export const OBSTACLES_FROM = 120
const WEBS_FROM = 220
const SPIDERS_FROM = 350
/**
 * With biomes the grotto only stays alone for its first stretches (about 370 m at the normal
 * speed) – webs and spiders come up sooner there, or they would hardly be met.
 */
const WEBS_FROM_2 = 150
const SPIDERS_FROM_2 = 210
/** Radius of a spider's hitbox, and the extra room it leaves below at its lowest. */
const SPIDER_RADIUS = 0.36
const SPIDER_SLACK = 0.5

// ---------------------------------------------------------------------------
// Hashing and noise

/** A well-mixed 32-bit hash of three integers (murmur3 finaliser). */
function hash(a: number, b: number, c: number): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1, 0x27d4eb2f)
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return h >>> 0
}

/** A float in [0, 1) for a seed, a channel and an index. */
export const unit = (seed: number, channel: number, index: number): number => hash(seed, channel, index) / 4294967296

/** Smooth value noise in [-1, 1]: cosine interpolation between hashed lattice values. */
function noise(seed: number, channel: number, t: number): number {
  const i = Math.floor(t)
  const f = t - i
  const a = unit(seed, channel, i) * 2 - 1
  const b = unit(seed, channel, i + 1) * 2 - 1
  const w = (1 - Math.cos(Math.PI * f)) / 2
  return a + (b - a) * w
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => v * v * (3 - 2 * v)
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

// Noise channels.
const CH_CENTRE = 1
const CH_CENTRE_FINE = 2
const CH_TOP = 3
const CH_BOTTOM = 4
const CH_SLOT = 10
const CH_WIND = 60
const CH_FOREST = 70
const CH_FALLS = 90
/** Noise channels of the forest's lane. */
const CH_LANE = 5
const CH_LANE_PINCH = 6
/** The slow level of the corridor (world 3) and the ledges at the holes. */
const CH_LEVEL = 7
const CH_LEDGE = 80

// ---------------------------------------------------------------------------
// Corridor shape per biome

interface Shape {
  /** Factor on the gap height. */
  gap: number
  /** Factor on how far the centre line swings. */
  amp: number
  /** Factor on the wall roughness. */
  rough: number
  /** The centre line moves down by this much (world units). */
  shift: number
  /** 1: no ceiling (open sky). */
  open: number
}

const SHAPES: Record<Biome, Shape> = {
  grotto: { gap: 1, amp: 1, rough: 1, shift: 0, open: 0 },
  cavern: { gap: 1.4, amp: 0.55, rough: 1.2, shift: 0, open: 0 },
  falls: { gap: 1, amp: 1.1, rough: 1, shift: 0, open: 0 },
  ice: { gap: 1, amp: 1, rough: 0.45, shift: 0, open: 0 },
  lava: { gap: 1, amp: 0.7, rough: 0.9, shift: 0.3, open: 0 },
  forest: { gap: 1.0, amp: 0.15, rough: 0.7, shift: 1.7, open: 1 },
}

/** The corridor shape at `x`, blended at a border. */
function shapeAt(seed: number, x: number, speed: Speed, world: World): Shape {
  if (world === 1) return SHAPES.grotto
  const { a, b, t } = biomeBlend(seed, x, speed, world)
  const sa = SHAPES[a]
  if (a === b) return sa
  const sb = SHAPES[b]
  return {
    gap: lerp(sa.gap, sb.gap, t),
    amp: lerp(sa.amp, sb.amp, t),
    rough: lerp(sa.rough, sb.rough, t),
    shift: lerp(sa.shift, sb.shift, t),
    open: lerp(sa.open, sb.open, t),
  }
}

// ---------------------------------------------------------------------------
// Walls

/** How far into the cave the difficulty is (0 at the entry, 1 at `NARROW_OVER` metres). */
const difficulty = (x: number): number => clamp01((x - ENTRY) / NARROW_OVER)

/** How much of the real cave has blended in after the entry tunnel (0 … 1). */
const blend = (x: number): number => smooth(clamp01(x / ENTRY))

/** Gap height of the plain grotto at `x` (without the roughness). */
function baseGap(x: number, speed: Speed): number {
  const gap = lerp(GAP_START, GAP_END, difficulty(x)) + (speed === 'calm' ? CALM_GAP : 0)
  return lerp(GAP_ENTRY, gap, blend(x))
}

/** Gap height at `x` (without the roughness), widened or narrowed by the biome. */
function shapedGap(x: number, speed: Speed, shape: Shape): number {
  const gap = baseGap(x, speed)
  if (shape.gap === 1) return gap
  return shape.gap > 1 ? Math.min(gap * shape.gap, Math.max(gap, WIDEST)) : gap * shape.gap
}

/** Gap height at `x` (without the roughness). */
export function gapAt(x: number, speed: Speed, seed = 0, world: World = 1): number {
  return shapedGap(x, speed, shapeAt(seed, x, speed, world))
}

/**
 * How far the centre line strays from the middle (-1 … 1). Two octaves of noise mostly stay
 * near the middle; from world 3 on a slow level joins them and the sum is pushed outwards, so
 * the corridor keeps to the upper or the lower part of the field for a while.
 */
function strayOf(seed: number, x: number, world: World): number {
  const n = 0.75 * noise(seed, CH_CENTRE, x / 20) + 0.25 * noise(seed, CH_CENTRE_FINE, x / 10)
  if (world < 3) return n
  const m = Math.max(-1, Math.min(1, 0.4 * n + 0.8 * noise(seed, CH_LEVEL, x / 47)))
  return Math.max(-1, Math.min(1, STRAY * m * (1.5 - 0.5 * Math.abs(m))))
}

/** How strongly the corridor is pushed away from the middle (world 3). */
const STRAY = 1.15

/** Centre line of the gap at `x`. */
function centreOf(seed: number, x: number, speed: Speed, shape: Shape, world: World): number {
  const gap = shapedGap(x, speed, shape)
  const room = HEIGHT / 2 - gap / 2 - MARGIN
  const n = strayOf(seed, x, world)
  // In the forest the floor wanders with the lane (`forestLane`).
  const swing = shape.shift + room * n * shape.amp + shape.open * LANE_SWING * noise(seed, CH_LANE, x / 24)
  return HEIGHT / 2 + Math.max(-room, Math.min(room, swing)) * blend(x)
}

export interface Bounds {
  /** Lowest point of the ceiling (y of the wall surface); above `SKY` the sky is open. */
  top: number
  /** Highest point of the floor. */
  bottom: number
}

/** Ceiling and floor at `x`, roughness included (and a river's basin dug into the floor). */
export function caveAt(seed: number, x: number, speed: Speed, world: World = WORLD): Bounds {
  const rock = rockAt(seed, x, speed, world)
  const river = world === 1 ? null : riverAt(seed, x, speed, world)
  if (!river) return rock
  return { top: rock.top, bottom: rock.bottom + river.depth * basin(river, x) }
}

/** Ceiling and floor at `x` without a river's basin, a ledge at a hole included. */
function rockAt(seed: number, x: number, speed: Speed, world: World): Bounds {
  const rock = plainRockAt(seed, x, speed, world)
  if (world < 3) return rock
  for (const ledge of ledgesAround(seed, x, 0, speed, world)) {
    const lift = ledge.step * ledgeRise(ledge, x)
    if (ledge.side > 0) rock.bottom -= lift
    else rock.top += lift
  }
  return rock
}

/** Ceiling and floor at `x` without a river's basin and without ledges. */
function plainRockAt(seed: number, x: number, speed: Speed, world: World): Bounds {
  const shape = shapeAt(seed, x, speed, world)
  const centre = centreOf(seed, x, speed, shape, world)
  const half = shapedGap(x, speed, shape) / 2
  const roughTop = ((noise(seed, CH_TOP, x / 1.7) + 1) / 2) * ROUGH * shape.rough
  const roughBottom = ((noise(seed, CH_BOTTOM, x / 1.9) + 1) / 2) * ROUGH * shape.rough
  const top = centre - half + roughTop
  // A cave mouth: the ceiling eases up out of the field (squared, so the part the firefly can
  // still touch comes down gently when it flies back in).
  return { top: top + (OPEN_TOP - top) * shape.open * shape.open, bottom: centre + half - roughBottom }
}

/** Is the ceiling open (the forest sky) where it lies at `top`? */
export const isOpen = (top: number): boolean => top < SKY

/**
 * The room the firefly has at `x`: the ceiling, or the sky's limit where it is open – and the
 * floor, or a river's water where it stands higher when the firefly gets to `x`.
 */
export function corridorAt(seed: number, x: number, speed: Speed, world: World = WORLD): Bounds {
  const { top, bottom } = caveAt(seed, x, speed, world)
  return { top: Math.max(top, SKY), bottom: Math.min(bottom, waterAt(seed, x, x, speed, world)) }
}

// ---------------------------------------------------------------------------
// Waterfalls: rivers

/**
 * A river (waterfalls): a basin dug into the floor over a pair of slots, filled with water that
 * sinks and rises again – once or twice while the firefly crosses it (`cycles`). It is high at
 * both ends (`high`, just below the lower rim, so it never spills and there is no step), and
 * `amp` lower at its lowest. The water's height is a function of where the firefly is, like
 * every moving thing; what the firefly meets at x is the water when it gets there.
 */
export interface River {
  from: number
  to: number
  /** How deep the basin is dug in its middle. */
  depth: number
  /** The water's surface at high water (y) and how far it sinks. */
  high: number
  amp: number
  cycles: number
}

/** A river's banks: the basin deepens over this many units at both ends. */
const BANK = 2.5
const RIVER_SHARE = 0.3

const rivers = new Map<string, River | null>()

/** The river at `x`, if any (cached per pair of slots). */
export function riverAt(seed: number, x: number, speed: Speed, world: World = WORLD): River | null {
  if (world === 1) return null
  const pair = Math.floor(x / (2 * SLOT))
  const key = `${seed}:${speed}:${world}:${pair}`
  const cached = rivers.get(key)
  if (cached !== undefined) return cached
  const river = makeRiver(seed, pair, speed, world)
  if (rivers.size >= CACHE_SIZE) rivers.clear()
  rivers.set(key, river)
  return river
}

function makeRiver(seed: number, pair: number, speed: Speed, world: World): River | null {
  const from = pair * 2 * SLOT
  const to = from + 2 * SLOT
  if (from < OBSTACLES_FROM || unit(seed, CH_FALLS, pair) >= RIVER_SHARE) return null
  if (slotBiome(seed, pair * 2, speed, world) !== 'falls' || slotBiome(seed, pair * 2 + 1, speed, world) !== 'falls') return null
  let lowest = -Infinity
  let ceiling = -Infinity
  for (let x = from; x <= to; x += 0.25) {
    const rock = plainRockAt(seed, x, speed, world)
    lowest = Math.max(lowest, rock.bottom)
    ceiling = Math.max(ceiling, rock.top)
  }
  const depth = Math.min(1.8, HEIGHT - 0.3 - lowest)
  if (depth < 1.1) return null
  const high = Math.max(plainRockAt(seed, from, speed, world).bottom, plainRockAt(seed, to, speed, world).bottom) + 0.12
  if (high - ceiling < PASSAGE + 0.8) return null
  const amp = Math.min(1.5, depth * 0.8)
  return { from, to, depth, high, amp, cycles: unit(seed, CH_FALLS + 1, pair) < 0.5 ? 1 : 2 }
}

/** How deep the basin is at `x` (0 at the rims … 1 in the middle). */
function basin(river: River, x: number): number {
  return smooth(clamp01((x - river.from) / BANK)) * smooth(clamp01((river.to - x) / BANK))
}

/** A river's water level (y) when the firefly is at `flyerX`. */
export function riverLevel(river: River, flyerX: number): number {
  const t = clamp01((flyerX - river.from) / (river.to - river.from))
  return river.high + river.amp * (0.5 - 0.5 * Math.cos(2 * Math.PI * river.cycles * t))
}

/** The water's surface at `x` when the firefly is at `flyerX` (`Infinity` where there is no river). */
export function waterAt(seed: number, x: number, flyerX: number, speed: Speed, world: World = WORLD): number {
  const river = world === 1 ? null : riverAt(seed, x, speed, world)
  return river ? riverLevel(river, flyerX) : Infinity
}

/** The narrowest the corridor gets between `from` and `to` (sampled), roughness included. */
function minGap(seed: number, from: number, to: number, speed: Speed, world: World): Bounds {
  let top = -Infinity
  let bottom = Infinity
  for (let x = from; x <= to; x += 0.25) {
    const b = corridorAt(seed, x, speed, world)
    top = Math.max(top, b.top)
    bottom = Math.min(bottom, b.bottom)
  }
  return { top, bottom }
}

// ---------------------------------------------------------------------------
// Obstacles

type Triangle = [Point, Point, Point]

export type Obstacle =
  /** A root hanging from the ceiling / a rock growing from the floor: a triangle. */
  | { kind: 'root' | 'rock'; slot: number; points: Triangle }
  /**
   * A spider on its thread from the ceiling (`anchor`), swinging between `low` and `high` (y)
   * as the firefly flies on: one swing every `period` metres, from `phase`. A circle.
   */
  | { kind: 'spider'; slot: number; x: number; anchor: number; high: number; low: number; r: number; phase: number; period: number }
  /**
   * A spider web: a convex, slightly irregular polygon around its `hub` (deadly), held by one to
   * three threads from a corner of the web to a wall (`threads`, not deadly).
   */
  | { kind: 'web'; slot: number; hub: Point; points: Point[]; threads: { from: Point; to: Point }[] }
  /** Great cavern: a stalactite and a stalagmite almost meeting – fly through the gap. */
  | { kind: 'pillar'; slot: number; upper: Triangle; lower: Triangle }
  /**
   * Ice cave: an icicle hanging from the ceiling (`points` at rest). It falls either early –
   * it sticks in the floor before the firefly arrives (fly over it) – or late, behind the
   * firefly (fly under it). Its state is a function of the firefly's x (`icicleAt`).
   */
  | { kind: 'icicle'; slot: number; points: Triangle; early: boolean; floor: number; speed: number }
  /**
   * Ember depths: a lava blob jumping out of a pool in the floor (`floor`) up to `peak` and
   * back, once every `period` metres of flight, from `phase` (0 … 1). A circle.
   */
  | { kind: 'blob'; slot: number; x: number; floor: number; peak: number; r: number; period: number; phase: number }
  /**
   * Night forest: a bush or a mushroom from the ground – a stem (`points`: a quadrilateral, from
   * below the floor up into the crown) and a round crown.
   * A mushroom's cap ends a little below the crown's centre (`capBottom`): below it, only the
   * stem is deadly.
   */
  | { kind: 'tree'; slot: number; points: Point[]; crown: { x: number; y: number; r: number }; shape: 'bush' | 'mushroom' }
  /** Night forest: a branch reaching in from the canopy at a flat angle (base at its side). */
  | { kind: 'branch'; slot: number; points: Triangle }
  /**
   * Night forest: an owl flying in from the right, through the whole view to the left, on a
   * wave: up and down by `amp` around `mid`, one wave every `wave` units of its way, from `phase`.
   * It meets the firefly at `x`, at the height `y`; where it is follows from the firefly's x
   * (`owlAt`). A circle.
   */
  | { kind: 'owl'; slot: number; x: number; y: number; r: number; mid: number; amp: number; wave: number; phase: number }
  /**
   * Night forest: a Venus flytrap on the ground at `x`. It lies open on the floor (head at
   * `rest`), twitches when the firefly comes near and snaps up to `peak` (y of the head's
   * centre) `trigger` units before the firefly gets there; behind the firefly it sinks back.
   * A round head (radius `r`) on a stalk (`STALK` wide); `trapY` gives the head's height.
   */
  | { kind: 'trap'; slot: number; x: number; floor: number; rest: number; peak: number; r: number; trigger: number }
  /**
   * Waterfalls: a spring in the floor at `x` (pool at `floor`) that boils up and shoots a column
   * of water `w` wide up to `top`, once every `period` metres of flight, from `phase` (0 … 1);
   * then it falls back. Its state follows from the firefly's x (`geyserAt`). The column is a
   * rectangle.
   */
  | { kind: 'geyser'; slot: number; x: number; floor: number; top: number; w: number; period: number; phase: number }

/** An owl flies left at this share of the firefly's speed. */
const OWL_SPEED = 0.6

/** Where an owl flies when the firefly is at `flyerX`: right of `x` before they meet, left after – on its wave. */
export function owlAt(owl: Extract<Obstacle, { kind: 'owl' }>, flyerX: number): Point {
  const along = (owl.x - flyerX) * OWL_SPEED
  return { x: owl.x + along, y: owl.mid + owl.amp * Math.sin(owl.phase + (2 * Math.PI * along) / owl.wave) }
}

/** A flytrap's stalk width; it twitches over `TWITCH`, snaps up over `SNAP` and sinks back over `SINK` units. */
const STALK = 0.22
const TWITCH = 1.1
const SNAP = 0.7
const SINK = 3

export type TrapState = 'open' | 'twitch' | 'snap' | 'up' | 'sink'

/** A flytrap when the firefly is at `flyerX`: its state, the head's height and how far it is up (0 … 1). */
export function trapAt(trap: Extract<Obstacle, { kind: 'trap' }>, flyerX: number): { state: TrapState; y: number; up: number; twitch: number } {
  const ahead = trap.x - flyerX
  const at = (up: number) => trap.rest + (trap.peak - trap.rest) * up
  if (ahead > trap.trigger + TWITCH) return { state: 'open', y: trap.rest, up: 0, twitch: 0 }
  if (ahead > trap.trigger) return { state: 'twitch', y: trap.rest, up: 0, twitch: (trap.trigger + TWITCH - ahead) / TWITCH }
  if (ahead > trap.trigger - SNAP) {
    // Fast at first, slowing at the top (ease out).
    const s = (trap.trigger - ahead) / SNAP
    const up = 1 - (1 - s) ** 3
    return { state: 'snap', y: at(up), up, twitch: 0 }
  }
  // It stays up until the firefly is past it (with its radius), then sinks back slowly.
  const past = -ahead - trap.r - STALK - RADIUS
  if (past <= 0) return { state: 'up', y: trap.peak, up: 1, twitch: 0 }
  if (past >= SINK) return { state: 'open', y: trap.rest, up: 0, twitch: 0 }
  const up = 1 - smooth(past / SINK)
  return { state: 'sink', y: at(up), up, twitch: 0 }
}

/** The flytrap's stalk (a rectangle from below the floor up to the head) when the firefly is at `flyerX`. */
export function trapStalk(trap: Extract<Obstacle, { kind: 'trap' }>, flyerX: number): Point[] {
  const { y } = trapAt(trap, flyerX)
  const h = STALK / 2
  return [
    { x: trap.x - h, y: trap.floor + 1 },
    { x: trap.x + h, y: trap.floor + 1 },
    { x: trap.x + h, y },
    { x: trap.x - h, y },
  ]
}

/** The lower edge of a mushroom's cap (y); a bush's crown is deadly all round. */
export function capBottom(tree: Extract<Obstacle, { kind: 'tree' }>): number {
  return tree.shape === 'mushroom' ? tree.crown.y + tree.crown.r * 0.35 : Infinity
}

/** Where a spider hangs when the firefly is at `flyerX`. */
export function spiderY(spider: Extract<Obstacle, { kind: 'spider' }>, flyerX: number): number {
  const t = 0.5 - 0.5 * Math.cos(spider.phase + (2 * Math.PI * flyerX) / spider.period)
  return spider.high + (spider.low - spider.high) * t
}

/** Chance that a slot holds an obstacle (grows with the distance). */
const obstacleChance = (x: number): number => (x < OBSTACLES_FROM ? 0 : lerp(0.4, 0.85, difficulty(x)))

/** The biome of a slot, or `null` when a blend zone touches it (no obstacles there). */
function slotBiome(seed: number, slot: number, speed: Speed, world: World): Biome | null {
  if (world === 1) return 'grotto'
  const start = slot * SLOT
  const a = biomeBlend(seed, start - RADIUS, speed, world)
  const b = biomeBlend(seed, start + SLOT + RADIUS, speed, world)
  if (a.a !== a.b || b.a !== b.b || a.b !== b.b) return null
  return a.b
}

/**
 * The obstacle a slot would have on its own (before the neighbour rule) – none over a wind
 * current's hole on the side of the hole (nothing to stand on or hang from there).
 */
function rawObstacle(seed: number, slot: number, speed: Speed, world: World): Obstacle | null {
  const obstacle = slotObstacle(seed, slot, speed, world)
  if (!obstacle || world === 1) return obstacle
  const side = sideOf(obstacle, seed, speed, world)
  // Webs and icicles are tied to both walls (threads, a fall to the floor).
  const both = obstacle.kind === 'web' || obstacle.kind === 'icicle' || side === 0
  const margin = obstacle.kind === 'web' ? 1.6 : HOLE_RAMP
  const from = left(obstacle) - margin
  const to = right(obstacle) + margin
  for (const hole of holesAround(seed, (from + to) / 2, (to - from) / 2, speed, world)) {
    if (hole.to < from || hole.from > to) continue
    if (both || hole.side === side) return null
  }
  // Nothing on either side where the firefly has to get over (or under) a ledge's edge.
  for (const ledge of ledgesAround(seed, (from + to) / 2, (to - from) / 2, speed, world)) {
    if (ledge.from < to && ledge.to + LEDGE_CLEAR > from) return null
  }
  return obstacle
}

function slotObstacle(seed: number, slot: number, speed: Speed, world: World): Obstacle | null {
  const biome = slotBiome(seed, slot, speed, world)
  if (biome === null) return null
  if (biome === 'forest') return forestObstacle(seed, slot, speed, world)
  const start = slot * SLOT
  if (unit(seed, CH_SLOT, slot) >= obstacleChance(start)) return null
  const r = (n: number): number => unit(seed, CH_SLOT + n, slot)
  const x = start + 1.6 + r(1) * 2.8
  const width = 1.1 + r(2) * 0.8
  // The corridor over the width of the obstacle (plus the firefly).
  const span = minGap(seed, x - width / 2 - RADIUS, x + width / 2 + RADIUS, speed, world)
  const free = span.bottom - span.top
  switch (biome) {
    case 'cavern':
      return cavernObstacle(seed, slot, speed, x, width, span, r)
    case 'ice':
      return iceObstacle(seed, slot, speed, x, width, span, r, world)
    case 'lava':
      return lavaObstacle(seed, slot, speed, x, width, span, r, world)
    case 'falls':
      // Over a river only roots from the ceiling (they leave the passage above the water the
      // firefly meets); elsewhere springs, roots, rocks and wet webs – no spiders behind the water.
      if (riverAt(seed, x, speed, world)) return spike(slot, x, width, span, r, 'root')
      if (unit(seed, CH_FALLS + 2, slot) < GEYSER_SHARE) return geyser(seed, slot, speed, world, x, span, r)
      if (start >= WEBS_FROM && r(3) < 0.25) return webIn(seed, slot, speed, x, span, r, world)
      return spike(slot, x, width, span, r)
    default:
      break
  }
  const spiders = start >= (world === 1 ? SPIDERS_FROM : SPIDERS_FROM_2)
  const webs = start >= (world === 1 ? WEBS_FROM : WEBS_FROM_2)
  const kindRoll = r(3)
  if (spiders && kindRoll < 0.2) {
    // Swings from just under the ceiling down to where it still leaves a generous passage below
    // (it moves, so the way past it must be easy to see and to keep).
    const radius = SPIDER_RADIUS
    const high = span.top + 0.45 + radius
    const low = span.bottom - PASSAGE - SPIDER_SLACK - radius
    if (low - high < 0.8) return null
    return { kind: 'spider', slot, x, anchor: span.top - 0.2, high, low, r: radius, phase: r(4) * Math.PI * 2, period: 5 + r(5) * 3 }
  }
  if (webs && kindRoll < (spiders ? 0.36 : 0.18)) {
    return webIn(seed, slot, speed, x, span, r, world, free)
  }
  return spike(slot, x, width, span, r)
}

/** A root from the ceiling or a rock from the floor, leaving `PASSAGE`. */
function spike(slot: number, x: number, width: number, span: Bounds, r: (n: number) => number, side?: 'root' | 'rock'): Obstacle | null {
  const free = span.bottom - span.top
  const depth = (free - PASSAGE) * (0.45 + r(4) * 0.5)
  if (depth < 0.7) return null
  const tip = x + (r(5) - 0.5) * width * 0.5
  if (side === 'root' || (side === undefined && r(7) < 0.5)) {
    // From the ceiling: the base hides in the wall.
    const base = span.top - 1
    return { kind: 'root', slot, points: [{ x: x - width / 2, y: base }, { x: x + width / 2, y: base }, { x: tip, y: span.top + depth }] }
  }
  const base = span.bottom + 1
  return { kind: 'rock', slot, points: [{ x: x - width / 2, y: base }, { x: x + width / 2, y: base }, { x: tip, y: span.bottom - depth }] }
}

/** A spider web around a hub near one wall, leaving `PASSAGE` on the other side. */
function webIn(seed: number, slot: number, speed: Speed, x: number, span: Bounds, r: (n: number) => number, world: World, free = span.bottom - span.top): Obstacle | null {
  const radius = 0.55 + r(4) * 0.35
  // The web's outline reaches up to 1.15 × its radius; it leaves `PASSAGE` on one side.
  const reach = radius * 1.15
  const room = free - 2 * reach - PASSAGE
  if (room < 0) return null
  const fromTop = r(6) < 0.5
  const near = r(5) * room
  const hub = { x, y: fromTop ? span.top + near + reach : span.bottom - near - reach }
  const n = 6 + Math.floor(r(8) * 3)
  const points: Point[] = []
  for (let i = 0; i < n; i++) {
    const a = ((i + (unit(seed, CH_SLOT + 30 + i, slot) - 0.5) * 0.5) / n) * Math.PI * 2
    const rr = radius * (0.8 + unit(seed, CH_SLOT + 40 + i, slot) * 0.35)
    points.push({ x: hub.x + Math.cos(a) * rr, y: hub.y + Math.sin(a) * rr })
  }
  const outline = convexHull(points)
  return { kind: 'web', slot, hub, points: outline, threads: webThreads(seed, speed, hub, outline, fromTop, 1 + Math.floor(r(7) * 3), r(9), world) }
}

/**
 * Great cavern: pillars (a gap to fly through: `PILLAR_SHARE` of its obstacles), and
 * single stalactites and stalagmites. Pillars may follow each other closely where their gaps
 * overlap enough to fly straight through (see `withNeighbourRule`).
 */
const PILLAR_SHARE = 0.58

function cavernObstacle(seed: number, slot: number, speed: Speed, x: number, width: number, span: Bounds, r: (n: number) => number): Obstacle | null {
  const free = span.bottom - span.top
  const roll = r(3)
  const gap = PASSAGE + 0.4 + r(6) * 0.6
  if (roll < PILLAR_SHARE && free >= gap + 1.6) {
    // The gap sits around the middle of the corridor, so two pillars in a row stay a fair slalom.
    const middle = (span.top + span.bottom) / 2
    const centre = middle + (r(8) - 0.5) * (free - gap - 1.6) * 0.8
    const upperTip = x + (r(5) - 0.5) * width * 0.3
    const lowerTip = x + (r(9) - 0.5) * width * 0.3
    const w = width * 0.9
    return {
      kind: 'pillar',
      slot,
      upper: [{ x: x - w / 2, y: span.top - 1 }, { x: x + w / 2, y: span.top - 1 }, { x: upperTip, y: centre - gap / 2 }],
      lower: [{ x: x - w / 2, y: span.bottom + 1 }, { x: x + w / 2, y: span.bottom + 1 }, { x: lowerTip, y: centre + gap / 2 }],
    }
  }
  void seed
  void speed
  return spike(slot, x, width * 0.8, span, r, roll < 0.8 ? 'root' : 'rock')
}

// --- Ice cave: falling icicles -----------------------------------------------

/**
 * Icicles fall where they can be seen: the view shows only about 6.4 units ahead of the
 * firefly in a portrait field (and about 2.1 behind it). An early icicle starts falling
 * `EARLY_FALL` seconds before the firefly arrives, but never further ahead than `FALL_AHEAD`;
 * it wobbles for `WOBBLE_TIME` before (at most `WOBBLE_AHEAD` units) and lands after
 * `EARLY_SHARE` of the way – so it sticks in the floor while it is still well ahead.
 */
const EARLY_FALL = 1.5
const FALL_AHEAD = 5
const EARLY_SHARE = 0.35
/** The warning wobble before an early fall (s), and how far it may reach out (units). */
const WOBBLE_TIME = 0.6
const WOBBLE_AHEAD = 1.2
/**
 * A late icicle wobbles as soon as the firefly is past it, falls `LATE_GAP` units later and
 * lands after `LATE_FALL` units more – right behind the firefly, still in view.
 */
const LATE_GAP = 0.2
const LATE_FALL = 0.9
/** How deep a landed icicle sticks in the floor. */
const BURY = 0.35

function iceObstacle(seed: number, slot: number, speed: Speed, x: number, width: number, span: Bounds, r: (n: number) => number, world: World): Obstacle | null {
  if (r(3) >= 0.65) return spike(slot, x, width, span, r, 'rock')
  const free = span.bottom - span.top
  const len = (free - PASSAGE - BURY - 0.1) * (0.5 + r(4) * 0.35)
  if (len < 0.8) return null
  const w = 0.55 + r(2) * 0.35
  const tip = x + (r(5) - 0.5) * 0.15
  const base = span.top - 0.6
  return {
    kind: 'icicle',
    slot,
    points: [{ x: x - w / 2, y: base }, { x: x + w / 2, y: base }, { x: tip, y: span.top + len }],
    early: r(7) < 0.5,
    floor: corridorAt(seed, x, speed, world).bottom,
    speed: scrollSpeed(x, speed),
  }
}

export type IcicleState = 'hang' | 'wobble' | 'fall' | 'stuck'

/** Where an icicle is when the firefly is at `flyerX`: its state, how far it has fallen and the wobble (0 … 1). */
export function icicleAt(icicle: Extract<Obstacle, { kind: 'icicle' }>, flyerX: number): { state: IcicleState; drop: number; wobble: number } {
  const [a, b, c] = icicle.points
  const x = (a.x + b.x) / 2
  const v = icicle.speed
  // The full fall: the tip from where it hangs into the floor.
  const full = icicle.floor + BURY - c.y
  let wobbleFrom: number
  let fallFrom: number
  let fallLength: number
  if (icicle.early) {
    const ahead = Math.min(v * EARLY_FALL, FALL_AHEAD)
    fallFrom = x - ahead
    wobbleFrom = fallFrom - Math.min(v * WOBBLE_TIME, WOBBLE_AHEAD)
    fallLength = ahead * EARLY_SHARE
  } else {
    // Once the firefly (with its radius) is past the icicle's widest part.
    wobbleFrom = Math.max(a.x, b.x) + RADIUS + 0.05
    fallFrom = wobbleFrom + LATE_GAP
    fallLength = LATE_FALL
  }
  if (flyerX < wobbleFrom) return { state: 'hang', drop: 0, wobble: 0 }
  if (flyerX < fallFrom) return { state: 'wobble', drop: 0, wobble: (flyerX - wobbleFrom) / (fallFrom - wobbleFrom) }
  const t = (flyerX - fallFrom) / fallLength
  if (t >= 1) return { state: 'stuck', drop: full, wobble: 0 }
  return { state: 'fall', drop: full * t * t, wobble: 0 }
}

/** The icicle's triangle when the firefly is at `flyerX`. */
export function icicleShape(icicle: Extract<Obstacle, { kind: 'icicle' }>, flyerX: number): Triangle {
  const { drop } = icicleAt(icicle, flyerX)
  return icicle.points.map((p) => ({ x: p.x, y: p.y + drop })) as Triangle
}

// --- Ember depths: lava blobs ------------------------------------------------

/** Share of a blob's cycle spent in the air. */
const AIR = 0.6

function lavaObstacle(seed: number, slot: number, speed: Speed, x: number, width: number, span: Bounds, r: (n: number) => number, world: World): Obstacle | null {
  if (r(3) >= 0.55) return spike(slot, x, width, span, r, r(7) < 0.3 ? 'root' : 'rock')
  const radius = 0.32
  const floor = corridorAt(seed, x, speed, world).bottom
  // The highest point leaves `PASSAGE` below the ceiling.
  const highest = span.top + PASSAGE + radius
  const peak = highest + (floor - highest) * r(4) * 0.3
  if (floor - peak < 1.2) return null
  return { kind: 'blob', slot, x, floor, peak, r: radius, period: scrollSpeed(x, speed) * (1.5 + r(5) * 0.6), phase: r(6) }
}

/** How close a sunk lava blob is to its next jump (0 right after landing … 1 at the jump; 0 in the air). */
export function blobCharge(blob: Extract<Obstacle, { kind: 'blob' }>, flyerX: number): number {
  const cycle = flyerX / blob.period + blob.phase
  const c = cycle - Math.floor(cycle)
  return c < AIR ? 0 : (c - AIR) / (1 - AIR)
}

/** Where a lava blob is when the firefly is at `flyerX` (y of its centre; below the floor in its pool). */
export function blobY(blob: Extract<Obstacle, { kind: 'blob' }>, flyerX: number): number {
  const cycle = flyerX / blob.period + blob.phase
  const c = cycle - Math.floor(cycle)
  const sunk = blob.floor + blob.r + 0.3
  if (c >= AIR) return sunk
  const s = c / AIR
  return sunk - (sunk - blob.peak) * 4 * s * (1 - s)
}

// --- Waterfalls: springs ---------------------------------------------------------

const GEYSER_SHARE = 0.3
/** A spring's cycle: calm until `BOIL`, boiling until `SHOOT`, shooting up until `FULL`, up until `FALL`, then falling back. */
const BOIL = 0.4
const SHOOT = 0.68
const FULL = 0.74
const FALL = 0.9

function geyser(seed: number, slot: number, speed: Speed, world: World, x: number, span: Bounds, r: (n: number) => number): Obstacle | null {
  const floor = corridorAt(seed, x, speed, world).bottom
  const w = 0.55 + r(2) * 0.2
  // At its highest it leaves the passage below the ceiling.
  const highest = span.top + PASSAGE + 0.1
  const top = highest + Math.max(0, floor - 1.6 - highest) * r(4) * 0.5
  if (floor - top < 1.4) return null
  return { kind: 'geyser', slot, x, floor, top, w, period: scrollSpeed(x, speed) * (2 + r(5) * 0.8), phase: r(6) }
}

export type GeyserState = 'calm' | 'boil' | 'shoot' | 'up' | 'fall'

/** A spring when the firefly is at `flyerX`: its state, the column's top (y; `floor` when there is none) and how far it boils (0 … 1). */
export function geyserAt(g: Extract<Obstacle, { kind: 'geyser' }>, flyerX: number): { state: GeyserState; top: number; boil: number } {
  const cycle = flyerX / g.period + g.phase
  const c = cycle - Math.floor(cycle)
  const at = (up: number) => g.floor + (g.top - g.floor) * up
  if (c < BOIL) return { state: 'calm', top: g.floor, boil: 0 }
  if (c < SHOOT) return { state: 'boil', top: g.floor, boil: (c - BOIL) / (SHOOT - BOIL) }
  if (c < FULL) {
    const s = (c - SHOOT) / (FULL - SHOOT)
    return { state: 'shoot', top: at(1 - (1 - s) ** 2), boil: 1 }
  }
  if (c < FALL) return { state: 'up', top: g.top, boil: 1 }
  return { state: 'fall', top: at(1 - smooth((c - FALL) / (1 - FALL))), boil: 0 }
}

/** The column of water (a rectangle from below the floor up to its top) when the firefly is at `flyerX`, or `null`. */
export function geyserColumn(g: Extract<Obstacle, { kind: 'geyser' }>, flyerX: number): Point[] | null {
  const { top } = geyserAt(g, flyerX)
  if (top >= g.floor - 0.05) return null
  const h = g.w / 2
  return [
    { x: g.x - h, y: g.floor + 1 },
    { x: g.x + h, y: g.floor + 1 },
    { x: g.x + h, y: top },
    { x: g.x - h, y: top },
  ]
}

// --- Night forest: trees, flytraps, branches, owls -----------------------------

/** Branches reach down to here at most (where the lane is not shifted). */
const CANOPY_REACH = SKY + 2.6
const OWL_RADIUS = 0.42
/**
 * Owls fly their wave between `OWL_HIGH` (so close to the sky that nothing passes above them)
 * and their lowest centre (`OWL_LOW`, shifted with the lane). Tree crowns and snapped-up
 * flytraps stay below the lane: it is always free.
 */
const OWL_HIGH = SKY + OWL_RADIUS + 0.1
const OWL_LOW = CANOPY_REACH + 0.4
/** The forest's lane wanders up and down by this much around `LANE_MID` … */
const LANE_SWING = 0.75
const LANE_MID = 0.3
/** … and narrows by up to this much (from `PASSAGE`) now and then. */
const LANE_PINCH = 0.4

/**
 * The forest's free lane at `x` – between the lowest an owl or a branch comes and the highest a
 * tree or a flytrap reaches: it wanders up and down with the floor (`centreOf`), and narrows
 * now and then, but never below `PASSAGE - LANE_PINCH`.
 */
export function forestLane(seed: number, x: number): { top: number; bottom: number } {
  const shift = LANE_MID + LANE_SWING * noise(seed, CH_LANE, x / 24)
  const width = PASSAGE - LANE_PINCH * Math.max(0, noise(seed, CH_LANE_PINCH, x / 18)) ** 0.7
  const top = OWL_LOW + shift + OWL_RADIUS
  return { top, bottom: top + width }
}
const TRAP_RADIUS = 0.38
/** Chance that the forest's free slot of a pair holds another branch or owl (else the ground). */
const FOREST_TOP = 0.05

/**
 * The forest: every pair of slots has a branch or an owl at the top in one of them (so the
 * sky's edge is never safe for long); the other slot nearly always holds a tree or a flytrap
 * (seldom another branch or owl). Trees and snapped-up flytraps stay below the lowest owl with room to spare, so the
 * middle lane is always free – no slalom rule is needed.
 */
function forestObstacle(seed: number, slot: number, speed: Speed, world: World): Obstacle | null {
  const r = (n: number): number => unit(seed, CH_FOREST + n, slot)
  const pair = Math.floor(slot / 2)
  const forced = pair * 2 + (unit(seed, CH_FOREST + 20, pair) < 0.5 ? 0 : 1)
  const start = slot * SLOT
  const x = start + 1.6 + r(1) * 2.8
  const roll = r(0)
  const top = slot === forced || roll < FOREST_TOP
  const lane = forestLane(seed, x)
  // How far the lane is shifted down here (owls dip lower, branches reach further).
  const shift = lane.top - OWL_RADIUS - OWL_LOW
  if (top) {
    if (r(3) < 0.45) {
      // An owl flying through on a wave between the sky and the middle lane.
      // At its highest it nearly touches the sky (nothing passes above it), at its lowest it
      // dips down to the middle lane – or not quite.
      const amp = 0.8 + r(4) * ((OWL_LOW + shift - OWL_HIGH - 0.15) / 2 - 0.8)
      const mid = OWL_HIGH + amp + r(9) * 0.15
      const phase = r(10) * Math.PI * 2
      return { kind: 'owl', slot, x, y: mid + amp * Math.sin(phase), r: OWL_RADIUS, mid, amp, wave: 2.6 + r(11) * 1.2, phase }
    }
    // A branch from the canopy at a flat angle: its base far to one side, high in the leaves.
    const side = r(2) < 0.5 ? -1 : 1
    // Flat even where the lane lies low and the branch reaches further down.
    const lean = 3.2 + r(6) * 1.2 + Math.max(0, shift) * 1.2
    const tipY = SKY + 1.1 + r(4) * (CANOPY_REACH + shift - SKY - 1.1)
    const base = -0.2
    const w = 0.6 + r(5) * 0.3
    return { kind: 'branch', slot, points: [{ x: x + side * lean, y: base - w / 2 }, { x: x + side * lean, y: base + w / 2 }, { x, y: tipY }] }
  }
  if (roll > FOREST_TOP + lerp(0.85, 0.95, difficulty(start))) return null
  if (r(12) < 0.4) return flytrap(seed, slot, speed, world, x, r, lane.bottom)
  const width = 0.45 + r(5) * 0.25
  const span = minGap(seed, x - width / 2 - RADIUS, x + width / 2 + RADIUS, speed, world)
  const crownR = 0.5 + r(6) * 0.3
  const highest = lane.bottom + crownR
  const crownY = Math.max(highest, span.bottom - crownR - 1.4 - r(7) * 2.4)
  if (span.bottom - (crownY - crownR) < 1) return null
  const shape = r(8) < 0.5 ? 'bush' : 'mushroom'
  // A mushroom's stalk is nearly as wide at the top; a bush's trunk tapers.
  const topWidth = width * (shape === 'mushroom' ? 0.75 : 0.45)
  return {
    kind: 'tree',
    slot,
    points: [
      { x: x - width / 2, y: span.bottom + 1 },
      { x: x + width / 2, y: span.bottom + 1 },
      { x: x + topWidth / 2, y: crownY },
      { x: x - topWidth / 2, y: crownY },
    ],
    crown: { x, y: crownY, r: crownR },
    shape,
  }
}

/**
 * A Venus flytrap: open on the floor, it snaps up when the firefly comes near – fully up
 * `trigger - SNAP` units ahead of it, about a second at the start, half a second at the top
 * speed, and always inside the view (it twitches first, at most 6.2 units ahead).
 */
function flytrap(seed: number, slot: number, speed: Speed, world: World, x: number, r: (n: number) => number, line: number): Obstacle | null {
  const floor = corridorAt(seed, x, speed, world).bottom
  const radius = TRAP_RADIUS
  const peak = Math.max(line + radius, floor - 2 - r(13) * 2.2)
  if (floor - peak < 1.2) return null
  const trigger = Math.min(4.4, Math.max(2.8, scrollSpeed(x, speed))) + SNAP
  return { kind: 'trap', slot, x, floor, rest: floor - 0.2, peak, r: radius, trigger }
}

/** Convex hull (monotone chain): the web's outline stays convex, so its hitbox is exact. */
function convexHull(points: readonly Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y)
  const cross = (o: Point, a: Point, b: Point) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
  const half = (list: Point[]): Point[] => {
    const hull: Point[] = []
    for (const p of list) {
      while (hull.length >= 2 && cross(hull[hull.length - 2]!, hull[hull.length - 1]!, p) <= 0) hull.pop()
      hull.push(p)
    }
    hull.pop()
    return hull
  }
  return [...half(sorted), ...half([...sorted].reverse())]
}

/**
 * The threads holding a web, like a real one hangs: the first always up to the ceiling (a web
 * on a single thread hangs from it); a web near the ceiling gets a second, slanting thread up
 * and a third down to the floor, a web lower down a second and a third one to the floor.
 */
function webThreads(seed: number, speed: Speed, hub: Point, points: Point[], fromTop: boolean, count: number, lean: number, world: World): { from: Point; to: Point }[] {
  const toward = (dx: number, top: boolean): { from: Point; to: Point } => {
    // The corner of the web that points most towards the anchor.
    const dir = { x: dx, y: top ? -1 : 1 }
    const from = points.reduce(
      (best, p) =>
        (p.x - hub.x) * dir.x + (p.y - hub.y) * dir.y > (best.x - hub.x) * dir.x + (best.y - hub.y) * dir.y ? p : best,
      points[0]!,
    )
    const ax = from.x + dx * 1.4
    const wall = caveAt(seed, ax, speed, world)
    return { from, to: { x: ax, y: top ? wall.top - 0.15 : wall.bottom + 0.15 } }
  }
  const side = lean < 0.5 ? -1 : 1
  const threads = [toward(side * 0.25, true)]
  if (count >= 2) threads.push(toward(-side * 0.9, fromTop))
  if (count >= 3) threads.push(toward(fromTop ? side * 0.5 : side * 0.9, false))
  return threads
}

/** Which side of the corridor an obstacle blocks: -1 the top, 1 the bottom, 0 both (a pillar's gap). */
function sideOf(obstacle: Obstacle, seed: number, speed: Speed, world: World): number {
  switch (obstacle.kind) {
    case 'root':
    case 'spider':
    case 'branch':
    case 'owl':
      return -1
    case 'rock':
    case 'blob':
    case 'tree':
    case 'trap':
    case 'geyser':
      return 1
    case 'pillar':
      return 0
    case 'icicle':
      return obstacle.early ? 1 : -1
    case 'web':
      return obstacle.hub.y < centreOf(seed, obstacle.hub.x, speed, shapeAt(seed, obstacle.hub.x, speed, world), world) ? -1 : 1
  }
}

/**
 * The obstacle of a slot. Two obstacles in a row on opposite sides would need a sharp
 * slalom; the second one is dropped then (only the slot before is looked at, so this stays
 * random access). A pillar counts as both sides: its gap may sit anywhere.
 */
export function obstacleIn(seed: number, slot: number, speed: Speed, world: World = WORLD): Obstacle | null {
  const key = `${seed}:${speed}:${world}:${slot}`
  const cached = obstacles.get(key)
  if (cached !== undefined) return cached
  const obstacle = withNeighbourRule(seed, slot, speed, world)
  if (obstacles.size >= CACHE_SIZE) obstacles.clear()
  obstacles.set(key, obstacle)
  return obstacle
}

/** Obstacles are pure functions of seed, speed and slot; a small cache saves recomputing them every frame. */
const obstacles = new Map<string, Obstacle | null>()
const CACHE_SIZE = 1024

const FOREST_KINDS = new Set<Obstacle['kind']>(['tree', 'trap', 'branch', 'owl'])

function withNeighbourRule(seed: number, slot: number, speed: Speed, world: World): Obstacle | null {
  const obstacle = rawObstacle(seed, slot, speed, world)
  if (!obstacle || FOREST_KINDS.has(obstacle.kind)) return obstacle
  const before = rawObstacle(seed, slot - 1, speed, world)
  if (!before || FOREST_KINDS.has(before.kind)) return obstacle
  // Two pillars whose gaps overlap well can be flown straight through, however close.
  if (obstacle.kind === 'pillar' && before.kind === 'pillar' && gapOverlap(before, obstacle) >= STRAIGHT_THROUGH) return obstacle
  const sideBefore = sideOf(before, seed, speed, world)
  const side = sideOf(obstacle, seed, speed, world)
  if (sideBefore !== side || side === 0) {
    const gapBetween = left(obstacle) - right(before)
    if (gapBetween < minSlalom(obstacle, speed)) return null
  }
  return obstacle
}

/** How much two pillars' gaps overlap in height (needed to fly straight through both: `STRAIGHT_THROUGH`). */
const STRAIGHT_THROUGH = 2 * RADIUS + 0.6
type Pillar = Extract<Obstacle, { kind: 'pillar' }>
const gapOverlap = (a: Pillar, b: Pillar): number =>
  Math.min(a.lower[2].y, b.lower[2].y) - Math.max(a.upper[2].y, b.upper[2].y)

/** All points of an obstacle's outline (for its extent along x). */
function outlineOf(o: Obstacle): Point[] {
  switch (o.kind) {
    case 'spider':
    case 'blob':
    case 'trap':
      return [{ x: o.x - o.r, y: 0 }, { x: o.x + o.r, y: 0 }]
    case 'geyser':
      return [{ x: o.x - o.w / 2, y: 0 }, { x: o.x + o.w / 2, y: 0 }]
    case 'pillar':
      return [...o.upper, ...o.lower]
    case 'tree':
      return [...o.points, { x: o.crown.x - o.crown.r, y: 0 }, { x: o.crown.x + o.crown.r, y: 0 }]
    case 'owl':
      return [{ x: o.x - o.r, y: 0 }, { x: o.x + o.r, y: 0 }]
    default:
      return o.points
  }
}

function left(o: Obstacle): number {
  return Math.min(...outlineOf(o).map((p) => p.x))
}

function right(o: Obstacle): number {
  return Math.max(...outlineOf(o).map((p) => p.x))
}
/** Room needed to swing from one side to the other: `SLALOM_TIME` at the scrolling speed. */
const minSlalom = (o: Obstacle, speed: Speed): number => SLALOM_TIME * scrollSpeed(left(o), speed)

// ---------------------------------------------------------------------------
// Glow drops

export interface Drop {
  /** Unique per run: `slot * 8 + index`. */
  id: number
  x: number
  y: number
}

/** Radius within which the firefly collects a drop. */
export const DROP_REACH = RADIUS + 0.32

/** Glow drops of a slot: an arc of 3–5 drops in slots without an obstacle. */
export function dropsIn(seed: number, slot: number, speed: Speed, world: World = WORLD): Drop[] {
  if (slot < 2 || obstacleIn(seed, slot, speed, world)) return []
  const r = (n: number): number => unit(seed, CH_SLOT + 20 + n, slot)
  if (r(0) < 0.3) return []
  const count = 3 + Math.floor(r(1) * 3)
  const phase = r(2) * Math.PI * 2
  const drops: Drop[] = []
  for (let i = 0; i < count; i++) {
    const x = slot * SLOT + 1 + i * 0.9
    const { top, bottom } = corridorAt(seed, x, speed, world)
    const middle = (top + bottom) / 2
    const swing = Math.max(0, (bottom - top) / 2 - 0.75)
    drops.push({ id: slot * 8 + i, x, y: middle + Math.sin(phase + i * 0.7) * swing * 0.7 })
  }
  return drops
}

// ---------------------------------------------------------------------------
// Collision

/** Squared distance from point `p` to the segment `a`–`b`. */
function segmentDistance2(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)))
  const ex = a.x + t * dx - p.x
  const ey = a.y + t * dy - p.y
  return ex * ex + ey * ey
}

/** Is `p` inside the convex polygon `points` (either winding)? */
function insideConvex(p: Point, points: readonly Point[]): boolean {
  let negative = false
  let positive = false
  for (let i = 0; i < points.length; i++) {
    const u = points[i]!
    const v = points[(i + 1) % points.length]!
    const d = (v.x - u.x) * (p.y - u.y) - (v.y - u.y) * (p.x - u.x)
    if (d < 0) negative = true
    if (d > 0) positive = true
  }
  return !(negative && positive)
}

/** Does a circle at `p` with radius `r` touch the convex polygon? */
function hitsPolygon(p: Point, r: number, points: readonly Point[]): boolean {
  if (insideConvex(p, points)) return true
  const r2 = r * r
  return points.some((u, i) => segmentDistance2(p, u, points[(i + 1) % points.length]!) < r2)
}

const hitsCircle = (p: Point, r: number, x: number, y: number, radius: number): boolean =>
  (p.x - x) ** 2 + (p.y - y) ** 2 < (r + radius) ** 2

/** Does a circle at `p` with radius `r` touch the obstacle? (A web's threads never do.) */
export function hitsObstacle(p: Point, r: number, obstacle: Obstacle): boolean {
  switch (obstacle.kind) {
    case 'spider':
      return hitsCircle(p, r, obstacle.x, spiderY(obstacle, p.x), obstacle.r)
    case 'blob':
      return hitsCircle(p, r, obstacle.x, blobY(obstacle, p.x), obstacle.r)
    case 'pillar':
      return hitsPolygon(p, r, obstacle.upper) || hitsPolygon(p, r, obstacle.lower)
    case 'icicle':
      return hitsPolygon(p, r, icicleShape(obstacle, p.x))
    case 'tree':
      return (
        hitsPolygon(p, r, obstacle.points) ||
        (p.y - r <= capBottom(obstacle) && hitsCircle(p, r, obstacle.crown.x, obstacle.crown.y, obstacle.crown.r))
      )
    case 'owl': {
      const at = owlAt(obstacle, p.x)
      return hitsCircle(p, r, at.x, at.y, obstacle.r)
    }
    case 'trap':
      return hitsCircle(p, r, obstacle.x, trapAt(obstacle, p.x).y, obstacle.r) || hitsPolygon(p, r, trapStalk(obstacle, p.x))
    case 'geyser': {
      const column = geyserColumn(obstacle, p.x)
      return column !== null && hitsPolygon(p, r, column)
    }
    default:
      return hitsPolygon(p, r, obstacle.points)
  }
}

/** Does a circle at `p` with radius `r` touch a wall? Sampled across its width. An open sky never hurts. */
function hitsWall(seed: number, p: Point, r: number, speed: Speed, world: World): boolean {
  for (const f of [-1, -0.6, -0.2, 0.2, 0.6, 1]) {
    const dx = f * r
    const h = Math.sqrt(Math.max(0, r * r - dx * dx))
    const { top, bottom } = caveAt(seed, p.x + dx, speed, world)
    const floor = Math.min(bottom, waterAt(seed, p.x + dx, p.x, speed, world))
    if ((p.y - h < top && !isOpen(top)) || p.y + h > floor) return true
  }
  return false
}

/** Slots whose content can reach `x ± reach`. */
export function slotsAround(x: number, reach: number): number[] {
  const first = Math.floor((x - reach) / SLOT)
  const last = Math.floor((x + reach) / SLOT)
  const slots: number[] = []
  for (let slot = first; slot <= last; slot++) slots.push(slot)
  return slots
}

// ---------------------------------------------------------------------------
// Wind

/** Wind currents live on their own lattice of `WIND_CELL` metres. */
const WIND_CELL = 16
const WIND_FROM = 160

type WindKind = 'air' | 'water' | 'spray' | 'heat' | 'draught' | 'gust'

export interface Wind {
  /** Start and length of the current (metres). */
  x: number
  length: number
  /** Strongest push (units/s²): negative blows up, positive down. */
  strength: number
  /** What it looks like: air in the grotto and the cavern, water curtains and spray, heat … */
  kind: WindKind
  /** Driftwood or a stone a water curtain carries down (waterfalls). */
  debris?: Debris
}

/**
 * Driftwood or a stone, wedged in the cleft a water curtain pours from (at `rest`, y of its
 * centre). It wobbles, comes loose and falls with the water: when the firefly is at `x` its
 * centre is at `at`, and it falls `k` units for every metre the firefly flies (`debrisAt`) –
 * down past the floor (`floor`), where it is gone. A circle of radius `r`. While the firefly
 * crosses the curtain it leaves the passage on one side.
 */
export interface Debris {
  x: number
  r: number
  rest: number
  at: number
  k: number
  floor: number
  wood: boolean
}

const DEBRIS_SHARE = 0.55
const DEBRIS_FALL = 0.8
/** It wobbles for this many units before it comes loose. */
const DEBRIS_WOBBLE = 2.2

export type DebrisState = 'stuck' | 'wobble' | 'fall' | 'gone'

/** Where the driftwood is when the firefly is at `flyerX`: its state, the y of its centre and the wobble (0 … 1). */
export function debrisAt(d: Debris, flyerX: number): { state: DebrisState; y: number; wobble: number } {
  const release = d.x - (d.at - d.rest) / d.k
  if (flyerX < release - DEBRIS_WOBBLE) return { state: 'stuck', y: d.rest, wobble: 0 }
  if (flyerX < release) return { state: 'wobble', y: d.rest, wobble: (flyerX - release + DEBRIS_WOBBLE) / DEBRIS_WOBBLE }
  const y = d.at + (flyerX - d.x) * d.k
  return { state: y - d.r > d.floor ? 'gone' : 'fall', y, wobble: 0 }
}

/**
 * The driftwood a water curtain carries, if it has room: no glow drop in its way, the passage
 * left on one side – on the side obstacles nearby leave free too (closer than a slalom), so
 * there is always a straight way past both; none where they block both sides.
 */
function debrisFor(seed: number, cell: number, wind: Wind, speed: Speed, world: World): Debris | undefined {
  const r = (n: number): number => unit(seed, CH_WIND + 20 + n, cell)
  if (r(0) >= DEBRIS_SHARE) return undefined
  const x = wind.x + wind.length / 2
  const near = SLALOM_TIME * scrollSpeed(x, speed) + 0.8
  // The side the firefly must pass on: below the driftwood (it is high) or above it.
  let need: boolean | null = null
  for (const slot of slotsAround(x, near + SLOT)) {
    if (dropsIn(seed, slot, speed, world).some((d) => Math.abs(d.x - x) < 0.45 + RADIUS + DROP_REACH)) return undefined
    const o = obstacleIn(seed, slot, speed, world)
    if (!o || left(o) > x + near || right(o) < x - near) continue
    const side = sideOf(o, seed, speed, world)
    if (side === 0) return undefined
    // An obstacle from the ceiling keeps the firefly low: pass under the driftwood.
    const under = side < 0
    if (need !== null && need !== under) return undefined
    need = under
  }
  const radius = 0.3 + r(1) * 0.12
  const k = DEBRIS_FALL
  // Over the crossing (the firefly within reach of it) it falls this far either way.
  const reach = (radius + RADIUS) * k
  const span = minGap(seed, x - radius - RADIUS, x + radius + RADIUS, speed, world)
  const floor = corridorAt(seed, x, speed, world).bottom
  // High when the firefly passes (fly under it) – or already low (fly over it).
  const under = need ?? r(2) < 0.6
  const lo = under ? span.top + radius + 0.15 : span.top + PASSAGE + radius + reach
  const hi = under ? span.bottom - PASSAGE - radius - reach : span.bottom - radius - 0.15
  if (hi < lo) return undefined
  const at = lo + (hi - lo) * r(3)
  return { x, r: radius, rest: caveAt(seed, x, speed, world).top - 0.25, at, k, floor, wood: r(4) < 0.5 }
}

/** Does a circle at `p` with radius `r` touch the driftwood (wedged in the cleft, falling – not once it is gone)? */
function hitsDebris(p: Point, r: number, d: Debris): boolean {
  const { state, y } = debrisAt(d, p.x)
  return state !== 'gone' && hitsCircle(p, r, d.x, y, d.r)
}

const winds = new Map<string, Wind | null>()

/** The wind current of a lattice cell, if it has one (none across a blend zone). Cached: it is pure. */
export function windIn(seed: number, cell: number, speed: Speed = 'normal', world: World = WORLD): Wind | null {
  const key = `${seed}:${speed}:${world}:${cell}`
  const cached = winds.get(key)
  if (cached !== undefined) return cached
  const wind = rawWind(seed, cell, speed, world)
  if (wind?.kind === 'water' && world !== 1) {
    const debris = debrisFor(seed, cell, wind, speed, world)
    if (debris) wind.debris = debris
  }
  if (winds.size >= CACHE_SIZE) winds.clear()
  winds.set(key, wind)
  return wind
}

function rawWind(seed: number, cell: number, speed: Speed, world: World): Wind | null {
  const start = cell * WIND_CELL
  if (start < WIND_FROM) return null
  let biome: Biome = 'grotto'
  if (world !== 1) {
    const a = biomeBlend(seed, start, speed, world)
    const b = biomeBlend(seed, start + WIND_CELL, speed, world)
    if (a.a !== a.b || b.a !== b.b || a.b !== b.b) return null
    biome = a.b
  }
  const r = (n: number): number => unit(seed, CH_WIND + n, cell)
  const place = (length: number, strength: number, kind: WindKind): Wind => ({ x: start + 1 + r(4) * (WIND_CELL - length - 1), length, strength, kind })
  const updown = r(3) < 0.5 ? -1 : 1
  switch (biome) {
    case 'grotto':
      if (r(0) >= lerp(0.28, 0.45, difficulty(start))) return null
      return place(9 + r(1) * 5, (3 + r(2) * 3) * updown, 'air')
    case 'cavern':
      if (r(0) >= 0.32) return null
      return place(11 + r(1) * 4, (2.5 + r(2) * 1.5) * updown, 'air')
    case 'falls':
      // Water curtains push down hard over a short stretch; spray from the pools lifts a little.
      if (r(0) < 0.6) return place(2 + r(1) * 2, 7.5 + r(2) * 2, 'water')
      if (r(0) < 0.85) {
        // Spray rises out of a hole in the floor: never where a river lies.
        const spray = place(5 + r(1) * 3, -(2.5 + r(2)), 'spray')
        for (let x = spray.x - HOLE_RAMP; x <= spray.x + spray.length + HOLE_RAMP; x += 1) if (riverAt(seed, x, speed, world)) return null
        return spray
      }
      return null
    case 'ice':
      if (r(0) >= 0.3) return null
      return place(8 + r(1) * 4, (2 + r(2)) * updown, 'draught')
    case 'lava':
      if (r(0) >= 0.55) return null
      return place(6 + r(1) * 4, -(3.5 + r(2) * 2), 'heat')
    case 'forest':
      if (r(0) >= 0.35) return null
      return place(9 + r(1) * 4, (3 + r(2) * 2) * updown, 'gust')
  }
}

/** The wind's push at `x` (units/s²; 0 outside a current), easing in and out. */
export function windAt(seed: number, x: number, speed: Speed = 'normal', world: World = WORLD): number {
  const wind = windIn(seed, Math.floor(x / WIND_CELL), speed, world)
  if (!wind || x < wind.x || x > wind.x + wind.length) return 0
  return wind.strength * Math.sin((Math.PI * (x - wind.x)) / wind.length)
}

/** Wind cells around `x ± reach` (for drawing). */
export function windCellsAround(x: number, reach: number): number[] {
  const cells: number[] = []
  for (let cell = Math.floor((x - reach) / WIND_CELL); cell <= Math.floor((x + reach) / WIND_CELL); cell++) cells.push(cell)
  return cells
}

// --- Holes: a current blows out of the rock ------------------------------------------------

/**
 * A wind current blows out of a hole as wide as itself: in the floor (`side` 1) when it blows
 * up, in the ceiling (-1) when it blows down – a shaft through the rock to the edge of the
 * field. Where the wall was, the current rushes in or out: crossing that line still crashes
 * (the firefly is carried away), so the hole changes nothing about where it can fly. Water
 * curtains pour from a cleft, and the forest's down gusts come from the open sky: no hole.
 * Nothing stands or hangs on the side of a hole (see `rawObstacle`).
 */
export interface Hole {
  from: number
  to: number
  side: 1 | -1
}

/** How far in from each end a hole's walls curve down (or up) to the edge. */
const HOLE_RAMP = 0.7

function holeOf(wind: Wind | null): Hole | null {
  if (!wind || wind.kind === 'water' || (wind.kind === 'gust' && wind.strength > 0)) return null
  return { from: wind.x, to: wind.x + wind.length, side: wind.strength < 0 ? 1 : -1 }
}

/** The holes of the currents around `x ± reach` (none in flights saved before the biomes). */
export function holesAround(seed: number, x: number, reach: number, speed: Speed, world: World = WORLD): Hole[] {
  if (world === 1) return []
  const holes: Hole[] = []
  for (const cell of windCellsAround(x, reach)) {
    const hole = holeOf(rawWind(seed, cell, speed, world))
    if (hole) holes.push(hole)
  }
  return holes
}

/** How open a hole's wall is at `x` (0 rock … 1 the hole's full depth), curving in at the ends. */
export function holeDepthIn(hole: Hole, x: number): number {
  if (x <= hole.from || x >= hole.to) return 0
  return smooth(clamp01(Math.min(x - hole.from, hole.to - x) / HOLE_RAMP))
}

/** How open the wall on `side` is at `x` (see `holeDepthIn`). */
export function holeDepth(seed: number, x: number, side: 1 | -1, speed: Speed, world: World = WORLD): number {
  let depth = 0
  for (const hole of holesAround(seed, x, 0, speed, world)) if (hole.side === side) depth = Math.max(depth, holeDepthIn(hole, x))
  return depth
}

/** Did a crash at `p` carry the firefly out through a hole (it crossed the line where the wall was)? */
export function carriedOut(seed: number, p: Point, speed: Speed, world: World = WORLD): 1 | -1 | 0 {
  const { top, bottom } = caveAt(seed, p.x, speed, world)
  if (p.y + RADIUS >= bottom && holeDepth(seed, p.x, 1, speed, world) > 0) return 1
  if (p.y - RADIUS <= top && holeDepth(seed, p.x, -1, speed, world) > 0) return -1
  return 0
}

/** Does the firefly at `p` crash (wall or obstacle)? */
export function crashes(seed: number, p: Point, speed: Speed, r = RADIUS, world: World = WORLD): boolean {
  if (hitsWall(seed, p, r, speed, world)) return true
  for (const slot of slotsAround(p.x, 3)) {
    const obstacle = obstacleIn(seed, slot, speed, world)
    if (obstacle && hitsObstacle(p, r, obstacle)) return true
  }
  for (const cell of windCellsAround(p.x, 1)) {
    const debris = windIn(seed, cell, speed, world)?.debris
    if (debris && hitsDebris(p, r, debris)) return true
  }
  return false
}

/** The weight of the forest's open sky at `x` (0 … 1), for drawing the cave mouths. */
export const openness = (seed: number, x: number, speed: Speed, world: World = WORLD): number =>
  world === 1 ? 0 : weightOf(biomeBlend(seed, x, speed, world), 'forest')

// --- Ledges: the wall steps at a hole -------------------------------------------------------

/**
 * From world 3 on, the wall on a hole's side may lie on another level behind the hole – a ledge
 * the current helps over: higher behind a hole in the floor (it blows up), lower behind a hole in
 * the ceiling (it blows down). Across the hole the line where the wall was moves to the new level
 * (the hole hides it), so the ledge's edge stands at the hole's far rim; the wall keeps the new
 * level for `LEDGE_HOLD` units and then eases back over `LEDGE_EASE`. A ledge leaves at least
 * `LEDGE_ROOM` of the corridor; none where a river lies, and none in the night forest.
 */
export interface Ledge extends Hole {
  /** How far the wall steps into the corridor (world units). */
  step: number
}

const LEDGE_SHARE = 0.65
const LEDGE_STEP = 1.8
const LEDGE_MIN = 0.6
const LEDGE_HOLD = 4
const LEDGE_EASE = 9
const LEDGE_ROOM = PASSAGE + 1.3
/** No obstacle stands this far behind a ledge's edge. */
const LEDGE_CLEAR = 3

const ledges = new Map<string, Ledge | null>()

/** The ledge at the hole of a wind cell, if it has one (cached: it is pure). */
function ledgeIn(seed: number, cell: number, speed: Speed, world: World): Ledge | null {
  const key = `${seed}:${speed}:${world}:${cell}`
  const cached = ledges.get(key)
  if (cached !== undefined) return cached
  const ledge = makeLedge(seed, cell, speed, world)
  if (ledges.size >= CACHE_SIZE) ledges.clear()
  ledges.set(key, ledge)
  return ledge
}

function makeLedge(seed: number, cell: number, speed: Speed, world: World): Ledge | null {
  const wind = rawWind(seed, cell, speed, world)
  const hole = holeOf(wind)
  // Not in the night forest: its lane keeps to the same height there.
  if (!hole || wind?.kind === 'gust' || unit(seed, CH_LEDGE, cell) >= LEDGE_SHARE) return null
  const end = hole.to + LEDGE_HOLD + LEDGE_EASE
  // The narrowest the corridor is behind the hole, without the ledge.
  let room = Infinity
  for (let x = hole.from; x <= end; x += 0.25) {
    if (riverAt(seed, x, speed, world)) return null
    const rock = plainRockAt(seed, x, speed, world)
    room = Math.min(room, rock.bottom - Math.max(rock.top, SKY))
  }
  const step = Math.min(LEDGE_STEP * (0.6 + 0.4 * unit(seed, CH_LEDGE + 1, cell)), room - LEDGE_ROOM)
  return step < LEDGE_MIN ? null : { ...hole, step }
}

/** How far a ledge has stepped at `x` (0 … 1): across the hole, held, then easing back. */
export function ledgeRise(ledge: Ledge, x: number): number {
  if (x <= ledge.from) return 0
  if (x < ledge.to) return smooth((x - ledge.from) / (ledge.to - ledge.from))
  const past = x - ledge.to - LEDGE_HOLD
  if (past <= 0) return 1
  return past >= LEDGE_EASE ? 0 : 1 - smooth(past / LEDGE_EASE)
}

/** The ledges whose stretch (from `LEDGE_CLEAR` before the hole to the end of the slope) reaches `x ± reach` – none before world 3. */
export function ledgesAround(seed: number, x: number, reach: number, speed: Speed, world: World = WORLD): Ledge[] {
  if (world < 3) return []
  const from = x - reach - LEDGE_HOLD - LEDGE_EASE - WIND_CELL
  const to = x + reach + LEDGE_CLEAR
  const found: Ledge[] = []
  for (const cell of windCellsAround((from + to) / 2, (to - from) / 2)) {
    const ledge = ledgeIn(seed, cell, speed, world)
    if (ledge && x + reach > ledge.from - LEDGE_CLEAR && x - reach < ledge.to + LEDGE_HOLD + LEDGE_EASE) found.push(ledge)
  }
  return found
}
