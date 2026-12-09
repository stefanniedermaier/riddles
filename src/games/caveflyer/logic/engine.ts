/**
 * Cave Flyer engine – pure and deterministic.
 *
 * `step` advances a run by one fixed physics step of 1/60 s: holding lifts the firefly,
 * letting go lets it sink (both clamped), wind currents push up or down, the grotto scrolls by
 * the current speed, glow drops in reach are collected
 * (in the dark flight they also widen the firefly's light for a while) and touching a wall or
 * an obstacle ends the run; the forest's open sky only stops the firefly. Same run, same
 * inputs → same flight on every device; the cave itself comes from the seed (`cave.ts`).
 */
import { isInt, isNonNegativeInt } from '@/core/guards'

import { WORLD, type World } from './biomes'
import { caveAt, corridorAt, crashes, DROP_REACH, dropsIn, HEIGHT, isOpen, RADIUS, scrollSpeed, SKY, slotsAround, SLOT, windAt, type Drop } from './cave'
import { isSpeed, isVariant, type Speed, type Variant } from './types'

// ---------------------------------------------------------------------------
// Rules data

/** One physics step (s). */
export const DT = 1 / 60
/**
 * Downward pull and upward lift while holding (units/s²), and the vertical speed limits
 * (units/s). Gentle on purpose: the firefly sinks slowly and stops sinking quickly, so there
 * is time to react – a fall is caught well within a third of a second.
 */
const GRAVITY = 11
const LIFT = 28
const MAX_FALL = 5
const MAX_RISE = 6.5
/** The larger of the two limits (validation of saved runs). */
export const MAX_VY = Math.max(MAX_FALL, MAX_RISE)
/** Points per glow drop (plus one per metre). */
export const DROP_POINTS = 10
/**
 * Dark flight: a glow drop widens the light for this long (s); the light shrinks back steadily
 * over that time, so the grotto gets dark again soon after an arc of drops.
 */
export const GLOW_TIME = 2

// ---------------------------------------------------------------------------
// State

export interface FlyerRun {
  variant: Variant
  /** Fixed for the run. */
  speed: Speed
  seed: number
  /** The cave's version: 1 the grotto only (flights saved before biomes), 2 with biomes. */
  world: World
  /** Distance flown (units = metres): the firefly's x in the world. */
  x: number
  /** Height of the firefly (down from the top of the field) and its vertical speed. */
  y: number
  vy: number
  /** Glow drops collected. */
  drops: number
  /** Ids of collected drops that are still near (older ones are dropped). */
  taken: number[]
  /** Seconds the light is still widened by a glow drop (used by the dark flight). */
  glow: number
  score: number
  ticks: number
  over: boolean
}

export interface StepResult {
  run: FlyerRun
  /** Drops collected in this step. */
  collected: Drop[]
  crashed: boolean
}

/** Scrolling speed at `x` for a speed setting. */
export { scrollSpeed }

const scoreOf = (x: number, drops: number): number => Math.floor(Math.max(0, x)) + drops * DROP_POINTS

export function newRun(seed: number, speed: Speed, variant: Variant = 'endless'): FlyerRun {
  const { top, bottom } = corridorAt(seed >>> 0, 0, speed, WORLD)
  return {
    variant,
    speed,
    seed: seed >>> 0,
    world: WORLD,
    x: 0,
    y: (top + bottom) / 2,
    vy: 0,
    drops: 0,
    taken: [],
    glow: 0,
    score: 0,
    ticks: 0,
    over: false,
  }
}

/** One physics step; `holding` lifts the firefly. */
export function step(run: FlyerRun, holding: boolean): StepResult {
  if (run.over) return { run, collected: [], crashed: false }
  const { seed, speed, world } = run
  const accel = GRAVITY + windAt(seed, run.x, speed, world) - (holding ? LIFT : 0)
  let vy = Math.max(-MAX_RISE, Math.min(MAX_FALL, run.vy + accel * DT))
  let y = run.y + vy * DT
  const x = run.x + scrollSpeed(run.x, speed) * DT
  // The open sky of the forest stops the firefly softly.
  if (y < SKY + RADIUS && isOpen(caveAt(seed, x, speed, world).top)) {
    y = SKY + RADIUS
    vy = Math.max(0, vy)
  }

  // Glow drops in reach.
  const collected: Drop[] = []
  const taken = new Set(run.taken)
  for (const slot of slotsAround(x, 1)) {
    for (const drop of dropsIn(seed, slot, speed, world)) {
      if (taken.has(drop.id)) continue
      if ((drop.x - x) ** 2 + (drop.y - y) ** 2 < DROP_REACH * DROP_REACH) {
        collected.push(drop)
        taken.add(drop.id)
      }
    }
  }
  // Only drops of this slot and the one before can still be in reach.
  const firstNear = (Math.floor(x / SLOT) - 1) * 8
  const drops = run.drops + collected.length

  const crashed = crashes(seed, { x, y }, speed, RADIUS, world)
  const next: FlyerRun = {
    ...run,
    x,
    y,
    vy,
    drops,
    taken: [...taken].filter((id) => id >= firstNear),
    glow: collected.length > 0 ? GLOW_TIME : Math.max(0, run.glow - DT),
    score: scoreOf(x, drops),
    ticks: run.ticks + 1,
    over: crashed,
  }
  return { run: next, collected, crashed }
}

/** Metres flown. */
export const distanceOf = (run: Pick<FlyerRun, 'x'>): number => Math.floor(Math.max(0, run.x))

// ---------------------------------------------------------------------------
// Saved runs

const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

/** Validates a saved run of a mode (`undefined` when it does not fit). */
export function parseRun(raw: unknown, variant: Variant = 'endless'): FlyerRun | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined
  const run = raw as Partial<FlyerRun>
  if (!isVariant(run.variant) || run.variant !== variant || run.over || !isSpeed(run.speed)) return undefined
  if (!isNonNegativeInt(run.seed) || run.seed > 0xffffffff) return undefined
  if (!isFiniteNumber(run.x) || run.x < 0 || !isFiniteNumber(run.y) || run.y < 0 || run.y > HEIGHT) return undefined
  if (!isFiniteNumber(run.vy) || Math.abs(run.vy) > MAX_VY) return undefined
  if (!isNonNegativeInt(run.drops) || !isNonNegativeInt(run.ticks) || !isNonNegativeInt(run.score)) return undefined
  if (!Array.isArray(run.taken) || !run.taken.every((id) => isInt(id) && id >= 0)) return undefined
  const glow = isFiniteNumber(run.glow) ? Math.min(GLOW_TIME, Math.max(0, run.glow)) : 0
  return {
    variant,
    speed: run.speed,
    seed: run.seed,
    // Flights saved before biomes (or before the ledges) keep the cave they started in.
    world: run.world === 3 || run.world === 2 ? run.world : 1,
    x: run.x,
    y: run.y,
    vy: run.vy,
    drops: run.drops,
    taken: [...run.taken],
    glow,
    score: scoreOf(run.x, run.drops),
    ticks: run.ticks,
    over: false,
  }
}
