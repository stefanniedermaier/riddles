/**
 * Cave Flyer engine – pure and deterministic.
 *
 * `step` advances a run by one fixed physics step of 1/60 s: holding lifts the firefly,
 * letting go lets it sink (both clamped), the grotto scrolls by the current speed, glow drops
 * in reach are collected and touching a wall or an obstacle ends the run. Same run, same
 * inputs → same flight on every device; the cave itself comes from the seed (`cave.ts`).
 */
import { isInt, isNonNegativeInt } from '@/core/guards'

import { caveAt, crashes, DROP_REACH, dropsIn, HEIGHT, slotsAround, SLOT, type Drop } from './cave'
import { isSpeed, type Speed, type Variant } from './types'

// ---------------------------------------------------------------------------
// Rules data

/** One physics step (s). */
export const DT = 1 / 60
/** Downward pull and upward lift while holding (units/s²), vertical speed limit (units/s). */
export const GRAVITY = 19
export const LIFT = 38
export const MAX_VY = 7.5
/** Scrolling speed (units/s): from `BASE_SPEED` up by `SPEED_UP` per metre, at most `MAX_SPEED`. */
const BASE_SPEED = 4.2
const SPEED_UP = 1 / 400
const MAX_SPEED = 7.2
const SPEED_FACTOR: Record<Speed, number> = { calm: 0.65, normal: 1, fast: 1.25 }
/** Points per glow drop (plus one per metre). */
export const DROP_POINTS = 10

// ---------------------------------------------------------------------------
// State

export interface FlyerRun {
  variant: Variant
  /** Fixed for the run. */
  speed: Speed
  seed: number
  /** Distance flown (units = metres): the firefly's x in the world. */
  x: number
  /** Height of the firefly (down from the top of the field) and its vertical speed. */
  y: number
  vy: number
  /** Glow drops collected. */
  drops: number
  /** Ids of collected drops that are still near (older ones are dropped). */
  taken: number[]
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
export const scrollSpeed = (x: number, speed: Speed): number =>
  Math.min(MAX_SPEED, BASE_SPEED + Math.max(0, x) * SPEED_UP) * SPEED_FACTOR[speed]

export const scoreOf = (x: number, drops: number): number => Math.floor(Math.max(0, x)) + drops * DROP_POINTS

export function newRun(seed: number, speed: Speed): FlyerRun {
  const { top, bottom } = caveAt(seed >>> 0, 0, speed)
  return {
    variant: 'endless',
    speed,
    seed: seed >>> 0,
    x: 0,
    y: (top + bottom) / 2,
    vy: 0,
    drops: 0,
    taken: [],
    score: 0,
    ticks: 0,
    over: false,
  }
}

/** One physics step; `holding` lifts the firefly. */
export function step(run: FlyerRun, holding: boolean): StepResult {
  if (run.over) return { run, collected: [], crashed: false }
  const accel = GRAVITY - (holding ? LIFT : 0)
  const vy = Math.max(-MAX_VY, Math.min(MAX_VY, run.vy + accel * DT))
  const y = run.y + vy * DT
  const x = run.x + scrollSpeed(run.x, run.speed) * DT

  // Glow drops in reach.
  const collected: Drop[] = []
  const taken = new Set(run.taken)
  for (const slot of slotsAround(x, 1)) {
    for (const drop of dropsIn(run.seed, slot, run.speed)) {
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

  const crashed = crashes(run.seed, { x, y }, run.speed)
  const next: FlyerRun = {
    ...run,
    x,
    y,
    vy,
    drops,
    taken: [...taken].filter((id) => id >= firstNear),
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

/** Validates a saved run (`undefined` when it does not fit). */
export function parseRun(raw: unknown): FlyerRun | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined
  const run = raw as Partial<FlyerRun>
  if (run.variant !== 'endless' || run.over || !isSpeed(run.speed)) return undefined
  if (!isNonNegativeInt(run.seed) || run.seed > 0xffffffff) return undefined
  if (!isFiniteNumber(run.x) || run.x < 0 || !isFiniteNumber(run.y) || run.y < 0 || run.y > HEIGHT) return undefined
  if (!isFiniteNumber(run.vy) || Math.abs(run.vy) > MAX_VY) return undefined
  if (!isNonNegativeInt(run.drops) || !isNonNegativeInt(run.ticks) || !isNonNegativeInt(run.score)) return undefined
  if (!Array.isArray(run.taken) || !run.taken.every((id) => isInt(id) && id >= 0)) return undefined
  return {
    variant: 'endless',
    speed: run.speed,
    seed: run.seed,
    x: run.x,
    y: run.y,
    vy: run.vy,
    drops: run.drops,
    taken: [...run.taken],
    score: scoreOf(run.x, run.drops),
    ticks: run.ticks,
    over: false,
  }
}
