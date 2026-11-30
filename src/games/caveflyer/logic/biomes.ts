/**
 * Biomes of Cave Flyer: themed stretches of one flight (plan 26).
 *
 * A flight passes through stretches of `BIOME_TIME` seconds each. The first is always the
 * firefly grotto; after it the biomes follow in a seeded, random order – every unlocked biome
 * once per round (a shuffle bag), never the same one twice in a row. Biomes unlock with the
 * distance, so the first stretches stay the known grotto.
 *
 * The scrolling speed only depends on x and the speed setting, so the time of flight up to x
 * has a closed form (`timeAt`), and the stretch at any x is found directly – the cave stays
 * random access. The sequence itself is walked once per seed and cached.
 *
 * At a border the corridor and the look blend over the first `BLEND_TIME` seconds of the new
 * stretch (`biomeBlend`); no obstacles and no wind there.
 *
 * Worlds: `1` is the grotto-only cave of the first version (runs saved before biomes existed
 * keep it), `2` the first cave with biomes (40 s of grotto, then biomes unlocking with the
 * distance), `3` today's: a short flight of `ENTRY_TIME` seconds in the grotto, then straight
 * into a random biome – all of them from the start.
 */
import type { Speed } from './types'

export const BIOMES = ['grotto', 'cavern', 'falls', 'ice', 'lava', 'forest'] as const
export type Biome = (typeof BIOMES)[number]

export type World = 1 | 2 | 3
/** The world of new flights. */
export const WORLD: World = 3

export const isWorld = (value: unknown): value is World => value === 1 || value === 2 || value === 3

/** Length of a stretch (s of flight), and of the blend at its start. */
export const BIOME_TIME = 40
export const BLEND_TIME = 5
/** World 3: the flight starts with this many seconds in the grotto. */
export const ENTRY_TIME = 10

/** World 2: distance (m) from which a biome can come up. */
const UNLOCK: Record<Biome, number> = { grotto: 0, cavern: 300, falls: 300, ice: 600, forest: 600, lava: 900 }

// ---------------------------------------------------------------------------
// Speed and time of flight

/** Scrolling speed (units/s): from `BASE_SPEED` up by `SPEED_UP` per metre, at most `MAX_SPEED`. */
const BASE_SPEED = 4.2
const SPEED_UP = 1 / 400
const MAX_SPEED = 7.2
const SPEED_FACTOR: Record<Speed, number> = { calm: 0.65, normal: 1, fast: 1.25 }
/** Where the speed-up ends. */
const TOP_SPEED_AT = (MAX_SPEED - BASE_SPEED) / SPEED_UP

/** Scrolling speed at `x` for a speed setting (the obstacle spacing depends on it). */
export const scrollSpeed = (x: number, speed: Speed): number =>
  Math.min(MAX_SPEED, BASE_SPEED + Math.max(0, x) * SPEED_UP) * SPEED_FACTOR[speed]

/** Seconds of flight from the start to `x` (the integral of 1 / speed). */
export function timeAt(x: number, speed: Speed): number {
  const f = SPEED_FACTOR[speed]
  const d = Math.max(0, x)
  const ramp = (to: number) => Math.log((BASE_SPEED + to * SPEED_UP) / BASE_SPEED) / SPEED_UP / f
  if (d <= TOP_SPEED_AT) return ramp(d)
  return ramp(TOP_SPEED_AT) + (d - TOP_SPEED_AT) / (MAX_SPEED * f)
}

/** The inverse of `timeAt`: where the firefly is after `t` seconds. */
export function distanceAt(t: number, speed: Speed): number {
  const f = SPEED_FACTOR[speed]
  const s = Math.max(0, t)
  const rampTime = timeAt(TOP_SPEED_AT, speed)
  if (s <= rampTime) return (BASE_SPEED * (Math.exp(s * SPEED_UP * f) - 1)) / SPEED_UP
  return TOP_SPEED_AT + (s - rampTime) * MAX_SPEED * f
}

// ---------------------------------------------------------------------------
// Sequence

/** A well-mixed 32-bit hash (murmur3 finaliser) – the sequence's own, independent of the cave's. */
function mix(a: number, b: number): number {
  let h = Math.imul(a ^ 0x5bd1e995, 0x85ebca6b) ^ Math.imul(b + 0x27d4eb2f, 0xc2b2ae35)
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return h >>> 0
}

// ---------------------------------------------------------------------------
// Stretches

/** Seconds of flight at which stretch `index` starts. */
function stretchStart(index: number, world: World = WORLD): number {
  if (index <= 0) return 0
  return world === 3 ? ENTRY_TIME + (index - 1) * BIOME_TIME : index * BIOME_TIME
}

/** Where stretch `index` starts (m). */
export const stretchFrom = (index: number, speed: Speed, world: World = WORLD): number =>
  distanceAt(stretchStart(index, world), speed)

/** Index of the stretch at `x`. */
export function stretchAt(x: number, speed: Speed, world: World = WORLD): number {
  if (world === 1) return 0
  const time = timeAt(x, speed)
  if (world === 2) return Math.floor(time / BIOME_TIME)
  return time < ENTRY_TIME ? 0 : 1 + Math.floor((time - ENTRY_TIME) / BIOME_TIME)
}

// ---------------------------------------------------------------------------
// Sequence

const sequences = new Map<string, Biome[]>()
const SEQUENCE_CACHE = 16

/** The biome of stretch `index` (0 = the grotto at the start). */
export function biomeOf(seed: number, index: number, speed: Speed, world: World = WORLD): Biome {
  if (world === 1 || index <= 0) return 'grotto'
  const key = `${seed}:${speed}:${world}`
  let list = sequences.get(key)
  if (!list) {
    if (sequences.size >= SEQUENCE_CACHE) sequences.clear()
    list = ['grotto']
    sequences.set(key, list)
  }
  // Walk the shuffle bag on from where the cache ends.
  while (list.length <= index) {
    const k = list.length
    const previous = list[k - 1]!
    // World 2 unlocks the biomes with the distance; world 3 has all of them from the start.
    const from = stretchFrom(k, speed, world)
    const unlocked = world === 2 ? BIOMES.filter((b) => UNLOCK[b] <= from) : BIOMES
    // This round: the unlocked biomes not yet used since the round began.
    const used = new Set<Biome>()
    for (let i = k - 1; i >= 1; i--) {
      const b = list[i]!
      if (used.has(b)) break
      used.add(b)
      if (unlocked.every((u) => used.has(u))) {
        used.clear()
        break
      }
    }
    let candidates = unlocked.filter((b) => !used.has(b) && b !== previous)
    if (candidates.length === 0) candidates = unlocked.filter((b) => b !== previous)
    list.push(candidates.length === 0 ? previous : candidates[mix(seed, k) % candidates.length]!)
  }
  return list[index]!
}

export interface BiomeSpan {
  biome: Biome
  /** The stretch's index and where it starts and ends (m). */
  index: number
  from: number
  to: number
}

/** The biome at `x`; consecutive stretches of the same biome count as one. */
export function biomeAt(seed: number, x: number, speed: Speed, world: World = WORLD): BiomeSpan {
  const index = stretchAt(x, speed, world)
  const biome = biomeOf(seed, index, speed, world)
  let first = index
  while (first > 0 && biomeOf(seed, first - 1, speed, world) === biome) first--
  let last = index
  // Bounded: a biome never repeats for long (only the grotto before the others unlock).
  while (last < index + 64 && biomeOf(seed, last + 1, speed, world) === biome) last++
  return { biome, index: first, from: stretchFrom(first, speed, world), to: stretchFrom(last + 1, speed, world) }
}

export interface Blend {
  /** The biome before and the one after; `t` is how far the blend is (0 … 1). Outside a blend `a === b`. */
  a: Biome
  b: Biome
  t: number
}

const smooth = (v: number): number => v * v * (3 - 2 * v)

/** The blend at `x`: inside the first `BLEND_TIME` seconds of a stretch that changes the biome. */
export function biomeBlend(seed: number, x: number, speed: Speed, world: World = WORLD): Blend {
  if (world === 1) return { a: 'grotto', b: 'grotto', t: 0 }
  const time = timeAt(x, speed)
  const index = stretchAt(x, speed, world)
  const b = biomeOf(seed, index, speed, world)
  const into = time - stretchStart(index, world)
  if (index === 0 || into >= BLEND_TIME) return { a: b, b, t: 0 }
  const a = biomeOf(seed, index - 1, speed, world)
  if (a === b) return { a: b, b, t: 0 }
  return { a, b, t: smooth(into / BLEND_TIME) }
}

/** Is `x` inside a blend zone (between two different biomes)? */
export const inBlend = (seed: number, x: number, speed: Speed, world: World = WORLD): boolean => {
  const blend = biomeBlend(seed, x, speed, world)
  return blend.a !== blend.b
}

/** The weight of `biome` at `x` (0 … 1). */
export function weightOf(blend: Blend, biome: Biome): number {
  if (blend.a === blend.b) return blend.a === biome ? 1 : 0
  return (blend.a === biome ? 1 - blend.t : 0) + (blend.b === biome ? blend.t : 0)
}

/** Biomes reached up to `x`, in order (repeats included, consecutive ones merged). */
export function biomesUpTo(seed: number, x: number, speed: Speed, world: World = WORLD): Biome[] {
  const last = stretchAt(x, speed, world)
  const list: Biome[] = []
  for (let i = 0; i <= last; i++) {
    const b = biomeOf(seed, i, speed, world)
    if (list[list.length - 1] !== b) list.push(b)
  }
  return list
}
