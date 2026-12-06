import { isInt } from '@/core/guards'

export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export function isDifficulty(value: unknown): value is Difficulty {
  return (DIFFICULTIES as readonly unknown[]).includes(value)
}

/** Largest room (cols × rows, outline included) – keeps a cell ≥ 32 px on a 360 px screen. */
export const MAX_COLS = 12
export const MAX_ROWS = 14

/**
 * A room: a grid of walls and floor with targets, crates and the figure's start. Cells are
 * indices `row * cols + col`. An array (not a typed array), so the room survives JSON in the
 * save and the puzzle pool.
 */
export interface Room {
  cols: number
  rows: number
  /** Per cell: 1 = wall (also everything outside the room), 0 = floor. */
  walls: number[]
  /** Target cells, as many as crates, sorted. */
  targets: number[]
  /** Start cells of the crates. */
  crates: number[]
  /** Start cell of the figure. */
  player: number
}

/** Where the figure and the crates stand. The crates keep their order (one index per crate). */
export interface Position {
  player: number
  crates: number[]
}

/** Directions in LURD notation: lower case = step, upper case = push. */
export const DIRS = ['l', 'u', 'r', 'd'] as const
export type Dir = (typeof DIRS)[number]
export type Push = Uppercase<Dir>
/** One move as stored in the move list. */
export type MoveLetter = Dir | Push

export const isMoveList = (value: unknown): value is string =>
  typeof value === 'string' && /^[lurdLURD]*$/.test(value)

function isCellList(value: unknown, cells: number): value is number[] {
  return Array.isArray(value) && value.every((c) => isInt(c) && c >= 0 && c < cells)
}

/**
 * Validates a room from storage: sizes in range, walls only 0/1, as many targets as crates,
 * and targets, crates and the figure on distinct floor cells (crates on targets allowed).
 */
export function isRoom(value: unknown): value is Room {
  if (typeof value !== 'object' || value === null) return false
  const r = value as Partial<Room>
  if (!isInt(r.cols) || !isInt(r.rows) || r.cols < 3 || r.rows < 3) return false
  if (r.cols > MAX_COLS || r.rows > MAX_ROWS) return false
  const cells = r.cols * r.rows
  if (!Array.isArray(r.walls) || r.walls.length !== cells || !r.walls.every((w) => w === 0 || w === 1)) {
    return false
  }
  if (!isCellList(r.targets, cells) || !isCellList(r.crates, cells)) return false
  if (r.crates.length === 0 || r.targets.length !== r.crates.length) return false
  if (!isInt(r.player) || r.player < 0 || r.player >= cells) return false
  const walls = r.walls
  const onFloor = (c: number) => walls[c] === 0
  if (!r.targets.every(onFloor) || !r.crates.every(onFloor) || !onFloor(r.player)) return false
  if (new Set(r.targets).size !== r.targets.length) return false
  const crates = new Set(r.crates)
  return crates.size === r.crates.length && !crates.has(r.player)
}
