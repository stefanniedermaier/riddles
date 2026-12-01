/**
 * The state of a game – kept apart from the physics, so validating a stored game (Home, the
 * lobby) does not load the generator and the physics into the start bundle.
 */
import { isInt } from '@/core/guards'

import { isDifficulty, type Difficulty } from './types'

export interface MazeRun {
  difficulty: Difficulty
  seed: number
  x: number
  y: number
  vx: number
  vy: number
  /** Index of the last checkpoint reached (−1 = start). */
  checkpoint: number
  falls: number
  /** Steps since the first movement (the clock). */
  ticks: number
  started: boolean
  won: boolean
  /** Steps left of a fall (0 = rolling) and the hole the ball falls into. */
  falling: number
  holeX: number
  holeY: number
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

/** A stored run, validated (`null` if it is not one). */
export function parseRun(raw: unknown): MazeRun | null {
  const r = raw as Partial<MazeRun> | null
  if (typeof r !== 'object' || r === null) return null
  if (!isDifficulty(r.difficulty) || !isInt(r.seed) || r.seed < 0 || r.seed > 0xffffffff) return null
  if (![r.x, r.y, r.vx, r.vy, r.holeX, r.holeY].every(isNumber)) return null
  if (![r.checkpoint, r.falls, r.ticks, r.falling].every(isInt)) return null
  if (typeof r.started !== 'boolean' || typeof r.won !== 'boolean') return null
  if (r.ticks! < 0 || r.falls! < 0 || r.falling! < 0 || r.checkpoint! < -1) return null
  return r as MazeRun
}
