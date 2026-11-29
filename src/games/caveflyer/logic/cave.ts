/**
 * The grotto of Cave Flyer – pure, seeded and with random access.
 *
 * Everything is a function of the seed and a position, never of earlier parts of the cave, so
 * the cave is never stored: a saved run regenerates exactly the same grotto, and the renderer
 * can draw any stretch of it.
 *
 * - Ceiling and floor follow a centre line (two octaves of value noise) and a gap height that
 *   narrows with the distance; each wall has a little roughness of its own.
 * - The cave is cut into slots of `SLOT` units. A slot holds one thing: an obstacle (a hanging
 *   root, a rock, a spider swinging on its thread, a spider web anchored to the walls by one to
 *   three threads) or an arc of glow drops. Only the web itself is deadly, not its threads.
 * - Every obstacle leaves a passage of at least `PASSAGE` units – a spider at every point of
 *   its swing.
 * - Wind currents (up or down) blow over stretches of their own lattice, independent of the
 *   slots.
 *
 * World units: the field is `HEIGHT` units high; one unit along x is one metre.
 */
import type { Point, Speed } from './types'

/** Height of the field. */
export const HEIGHT = 10
/** Radius of the firefly's hitbox (it is drawn larger). */
export const RADIUS = 0.3
/** Narrowest gap an obstacle may leave, measured without the wall roughness. */
export const PASSAGE = 1.75
/** Length of a slot (one obstacle or one arc of drops). */
export const SLOT = 6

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
/** Scrolling speed (units/s): from `BASE_SPEED` up by `SPEED_UP` per metre, at most `MAX_SPEED`. */
const BASE_SPEED = 4.2
const SPEED_UP = 1 / 400
const MAX_SPEED = 7.2
const SPEED_FACTOR: Record<Speed, number> = { calm: 0.65, normal: 1, fast: 1.25 }

/** Scrolling speed at `x` for a speed setting (the obstacle spacing depends on it). */
export const scrollSpeed = (x: number, speed: Speed): number =>
  Math.min(MAX_SPEED, BASE_SPEED + Math.max(0, x) * SPEED_UP) * SPEED_FACTOR[speed]

/** Time to swing from one side of the corridor to the other (s). */
const SLALOM_TIME = 0.95
/** Obstacles from this distance on, webs from `WEBS_FROM`, spiders from `SPIDERS_FROM`. */
export const OBSTACLES_FROM = 120
const WEBS_FROM = 220
const SPIDERS_FROM = 350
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

// ---------------------------------------------------------------------------
// Walls

/** How far into the cave the difficulty is (0 at the entry, 1 at `NARROW_OVER` metres). */
const difficulty = (x: number): number => clamp01((x - ENTRY) / NARROW_OVER)

/** How much of the real cave has blended in after the entry tunnel (0 … 1). */
const blend = (x: number): number => smooth(clamp01(x / ENTRY))

/** Gap height at `x` (without the roughness). */
export function gapAt(x: number, speed: Speed): number {
  const gap = lerp(GAP_START, GAP_END, difficulty(x)) + (speed === 'calm' ? CALM_GAP : 0)
  return lerp(GAP_ENTRY, gap, blend(x))
}

/** Centre line of the gap at `x`. */
function centreAt(seed: number, x: number, speed: Speed): number {
  const gap = gapAt(x, speed)
  const room = HEIGHT / 2 - gap / 2 - MARGIN
  const n = 0.75 * noise(seed, CH_CENTRE, x / 20) + 0.25 * noise(seed, CH_CENTRE_FINE, x / 10)
  return HEIGHT / 2 + room * n * blend(x)
}

export interface Bounds {
  /** Lowest point of the ceiling (y of the wall surface). */
  top: number
  /** Highest point of the floor. */
  bottom: number
}

/** Ceiling and floor at `x`, roughness included. */
export function caveAt(seed: number, x: number, speed: Speed): Bounds {
  const centre = centreAt(seed, x, speed)
  const half = gapAt(x, speed) / 2
  const roughTop = ((noise(seed, CH_TOP, x / 1.7) + 1) / 2) * ROUGH
  const roughBottom = ((noise(seed, CH_BOTTOM, x / 1.9) + 1) / 2) * ROUGH
  return { top: centre - half + roughTop, bottom: centre + half - roughBottom }
}

/** The narrowest the corridor gets between `from` and `to` (sampled), roughness included. */
function minGap(seed: number, from: number, to: number, speed: Speed): Bounds {
  let top = -Infinity
  let bottom = Infinity
  for (let x = from; x <= to; x += 0.25) {
    const b = caveAt(seed, x, speed)
    top = Math.max(top, b.top)
    bottom = Math.min(bottom, b.bottom)
  }
  return { top, bottom }
}

// ---------------------------------------------------------------------------
// Obstacles

export type Obstacle =
  /** A root hanging from the ceiling / a rock growing from the floor: a triangle. */
  | { kind: 'root' | 'rock'; slot: number; points: [Point, Point, Point] }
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

/** Where a spider hangs when the firefly is at `flyerX`. */
export function spiderY(spider: Extract<Obstacle, { kind: 'spider' }>, flyerX: number): number {
  const t = 0.5 - 0.5 * Math.cos(spider.phase + (2 * Math.PI * flyerX) / spider.period)
  return spider.high + (spider.low - spider.high) * t
}

/** Chance that a slot holds an obstacle (grows with the distance). */
const obstacleChance = (x: number): number => (x < OBSTACLES_FROM ? 0 : lerp(0.4, 0.85, difficulty(x)))

/** The obstacle a slot would have on its own (before the neighbour rule). */
function rawObstacle(seed: number, slot: number, speed: Speed): Obstacle | null {
  const start = slot * SLOT
  if (unit(seed, CH_SLOT, slot) >= obstacleChance(start)) return null
  const r = (n: number): number => unit(seed, CH_SLOT + n, slot)
  const x = start + 1.6 + r(1) * 2.8
  const width = 1.1 + r(2) * 0.8
  // The corridor over the width of the obstacle (plus the firefly).
  const span = minGap(seed, x - width / 2 - RADIUS, x + width / 2 + RADIUS, speed)
  const free = span.bottom - span.top
  const spiders = start >= SPIDERS_FROM
  const webs = start >= WEBS_FROM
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
    return { kind: 'web', slot, hub, points: outline, threads: webThreads(seed, speed, hub, outline, fromTop, 1 + Math.floor(r(7) * 3), r(9)) }
  }
  const depth = (free - PASSAGE) * (0.45 + r(4) * 0.5)
  if (depth < 0.7) return null
  const tip = x + (r(5) - 0.5) * width * 0.5
  if (r(7) < 0.5) {
    // From the ceiling: the base hides in the wall.
    const base = span.top - 1
    return { kind: 'root', slot, points: [{ x: x - width / 2, y: base }, { x: x + width / 2, y: base }, { x: tip, y: span.top + depth }] }
  }
  const base = span.bottom + 1
  return { kind: 'rock', slot, points: [{ x: x - width / 2, y: base }, { x: x + width / 2, y: base }, { x: tip, y: span.bottom - depth }] }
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
function webThreads(seed: number, speed: Speed, hub: Point, points: Point[], fromTop: boolean, count: number, lean: number): { from: Point; to: Point }[] {
  const toward = (dx: number, top: boolean): { from: Point; to: Point } => {
    // The corner of the web that points most towards the anchor.
    const dir = { x: dx, y: top ? -1 : 1 }
    const from = points.reduce((best, p) =>
      (p.x - hub.x) * dir.x + (p.y - hub.y) * dir.y > (best.x - hub.x) * dir.x + (best.y - hub.y) * dir.y ? p : best,
    )
    const ax = from.x + dx * 1.4
    const wall = caveAt(seed, ax, speed)
    return { from, to: { x: ax, y: top ? wall.top - 0.15 : wall.bottom + 0.15 } }
  }
  const side = lean < 0.5 ? -1 : 1
  const threads = [toward(side * 0.25, true)]
  if (count >= 2) threads.push(toward(-side * 0.9, fromTop))
  if (count >= 3) threads.push(toward(fromTop ? side * 0.5 : side * 0.9, false))
  return threads
}

/** Which side of the corridor an obstacle blocks: -1 the top, 1 the bottom. */
function sideOf(obstacle: Obstacle, seed: number, speed: Speed): number {
  switch (obstacle.kind) {
    case 'root':
    case 'spider':
      return -1
    case 'rock':
      return 1
    case 'web':
      return obstacle.hub.y < centreAt(seed, obstacle.hub.x, speed) ? -1 : 1
  }
}

/**
 * The obstacle of a slot. Two obstacles in a row on opposite sides would need a sharp
 * slalom; the second one is dropped then (only the slot before is looked at, so this stays
 * random access).
 */
export function obstacleIn(seed: number, slot: number, speed: Speed): Obstacle | null {
  const key = `${seed}:${speed}:${slot}`
  const cached = obstacles.get(key)
  if (cached !== undefined) return cached
  const obstacle = withNeighbourRule(seed, slot, speed)
  if (obstacles.size >= CACHE_SIZE) obstacles.clear()
  obstacles.set(key, obstacle)
  return obstacle
}

/** Obstacles are pure functions of seed, speed and slot; a small cache saves recomputing them every frame. */
const obstacles = new Map<string, Obstacle | null>()
const CACHE_SIZE = 1024

function withNeighbourRule(seed: number, slot: number, speed: Speed): Obstacle | null {
  const obstacle = rawObstacle(seed, slot, speed)
  if (!obstacle) return null
  const before = rawObstacle(seed, slot - 1, speed)
  if (before && sideOf(before, seed, speed) !== sideOf(obstacle, seed, speed)) {
    const gapBetween = left(obstacle) - right(before)
    if (gapBetween < minSlalom(obstacle, speed)) return null
  }
  return obstacle
}

function left(o: Obstacle): number {
  if (o.kind === 'spider') return o.x - o.r
  return Math.min(...o.points.map((p) => p.x))
}

function right(o: Obstacle): number {
  if (o.kind === 'spider') return o.x + o.r
  return Math.max(...o.points.map((p) => p.x))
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
export function dropsIn(seed: number, slot: number, speed: Speed): Drop[] {
  if (slot < 2 || obstacleIn(seed, slot, speed)) return []
  const r = (n: number): number => unit(seed, CH_SLOT + 20 + n, slot)
  if (r(0) < 0.3) return []
  const count = 3 + Math.floor(r(1) * 3)
  const phase = r(2) * Math.PI * 2
  const drops: Drop[] = []
  for (let i = 0; i < count; i++) {
    const x = slot * SLOT + 1 + i * 0.9
    const { top, bottom } = caveAt(seed, x, speed)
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

/** Does a circle at `p` with radius `r` touch the obstacle? (A web's threads never do.) */
export function hitsObstacle(p: Point, r: number, obstacle: Obstacle): boolean {
  if (obstacle.kind === 'spider') {
    const dx = p.x - obstacle.x
    const dy = p.y - spiderY(obstacle, p.x)
    return dx * dx + dy * dy < (r + obstacle.r) ** 2
  }
  return hitsPolygon(p, r, obstacle.points)
}

/** Does a circle at `p` with radius `r` touch a wall? Sampled across its width. */
function hitsWall(seed: number, p: Point, r: number, speed: Speed): boolean {
  for (const f of [-1, -0.6, -0.2, 0.2, 0.6, 1]) {
    const dx = f * r
    const h = Math.sqrt(Math.max(0, r * r - dx * dx))
    const { top, bottom } = caveAt(seed, p.x + dx, speed)
    if (p.y - h < top || p.y + h > bottom) return true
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

export interface Wind {
  /** Start and length of the current (metres). */
  x: number
  length: number
  /** Strongest push (units/s²): negative blows up, positive down. */
  strength: number
}

/** The wind current of a lattice cell, if it has one. */
export function windIn(seed: number, cell: number): Wind | null {
  const start = cell * WIND_CELL
  if (start < WIND_FROM) return null
  const r = (n: number): number => unit(seed, CH_WIND + n, cell)
  if (r(0) >= lerp(0.28, 0.45, difficulty(start))) return null
  const length = 9 + r(1) * 5
  const strength = (3 + r(2) * 3) * (r(3) < 0.5 ? -1 : 1)
  return { x: start + 1 + r(4) * (WIND_CELL - length - 1), length, strength }
}

/** The wind's push at `x` (units/s²; 0 outside a current), easing in and out. */
export function windAt(seed: number, x: number): number {
  const wind = windIn(seed, Math.floor(x / WIND_CELL))
  if (!wind || x < wind.x || x > wind.x + wind.length) return 0
  return wind.strength * Math.sin((Math.PI * (x - wind.x)) / wind.length)
}

/** Wind cells around `x ± reach` (for drawing). */
export function windCellsAround(x: number, reach: number): number[] {
  const cells: number[] = []
  for (let cell = Math.floor((x - reach) / WIND_CELL); cell <= Math.floor((x + reach) / WIND_CELL); cell++) cells.push(cell)
  return cells
}

/** Does the firefly at `p` crash (wall or obstacle)? */
export function crashes(seed: number, p: Point, speed: Speed, r = RADIUS): boolean {
  if (hitsWall(seed, p, r, speed)) return true
  for (const slot of slotsAround(p.x, 3)) {
    const obstacle = obstacleIn(seed, slot, speed)
    if (obstacle && hitsObstacle(p, r, obstacle)) return true
  }
  return false
}
