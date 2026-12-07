import { isInt } from '@/core/guards'

export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

function isDifficulty(value: unknown): value is Difficulty {
  return (DIFFICULTIES as readonly unknown[]).includes(value)
}

/**
 * The two kinds of room: crates onto the loading `platforms`, or a way to the `exit` cleared
 * of crates (*Way out*).
 */
export const MODES = ['platforms', 'exit'] as const
export type CratesMode = (typeof MODES)[number]

export function isMode(value: unknown): value is CratesMode {
  return (MODES as readonly unknown[]).includes(value)
}

/** The kind of a room: with an exit it is a *Way out* room. */
export const modeOf = (room: { exit?: number }): CratesMode => (room.exit === undefined ? 'platforms' : 'exit')

/** Statistics variant: platform rooms keep the plain difficulty, *Way out* rooms are prefixed. */
export const statVariant = (mode: CratesMode, difficulty: Difficulty): string =>
  mode === 'exit' ? `exit-${difficulty}` : difficulty

/** Crates (and platforms) per difficulty of platform rooms. */
export const CRATE_COUNT: Record<Difficulty, number> = { easy: 2, medium: 3, hard: 4, expert: 5 }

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
  /**
   * *Way out* rooms only: the exit, a cell in the rock edge that only the figure can enter.
   * Such rooms have no targets – the way to the exit has to be cleared.
   */
  exit?: number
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
 * Validates a room from storage: sizes in range, walls only 0/1, as many targets as crates
 * (none with an exit), and targets, crates and the figure on distinct floor cells (crates on
 * targets allowed); an exit lies on the room's edge.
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
  if (r.crates.length === 0) return false
  if (r.exit === undefined ? r.targets.length !== r.crates.length : r.targets.length > 0) return false
  if (!isInt(r.player) || r.player < 0 || r.player >= cells) return false
  const walls = r.walls
  const onFloor = (c: number) => walls[c] === 0
  if (r.exit !== undefined && !isExit(r.cols, r.rows, walls, r.exit, r.player)) return false
  if (!r.targets.every(onFloor) || !r.crates.every(onFloor) || !onFloor(r.player)) return false
  if (new Set(r.targets).size !== r.targets.length) return false
  const crates = new Set(r.crates)
  return crates.size === r.crates.length && !crates.has(r.player)
}

/** An exit: a floor cell on the edge, not a corner, with one floor neighbour inside. */
function isExit(cols: number, rows: number, walls: number[], exit: unknown, player: number): boolean {
  if (!isInt(exit) || exit < 0 || exit >= cols * rows || walls[exit] !== 0 || exit === player) return false
  const col = exit % cols
  const row = Math.floor(exit / cols)
  const edgeCol = col === 0 || col === cols - 1
  const edgeRow = row === 0 || row === rows - 1
  if (edgeCol === edgeRow) return false
  const inside = edgeCol ? exit + (col === 0 ? 1 : -1) : exit + (row === 0 ? cols : -cols)
  return walls[inside] === 0
}

/** A generated room with what the app keeps about it. */
export interface CratesPuzzle extends Room {
  seed: number
  difficulty: Difficulty
  /** Push-optimal solution from the start (LURD) – the first hint needs no search. */
  solution: string
  rating: number
}

/**
 * The running game (save slots `crates:current:v1` and `crates:exit:current:v1`). Where things
 * stand follows from `moves`.
 */
export interface CratesSave {
  puzzle: CratesPuzzle
  /** Every move so far (LURD); undo removes the last letters. */
  moves: string
  elapsedMs: number
  hintsUsed: number
  undos: number
}

export function isCratesPuzzle(value: unknown): value is CratesPuzzle {
  if (!isRoom(value)) return false
  const p = value as Partial<CratesPuzzle>
  return isInt(p.seed) && isDifficulty(p.difficulty) && isMoveList(p.solution) && typeof p.rating === 'number'
}

/** Shape only – whether the moves fit the room is checked by replaying them (`parseSave`). */
export function isCratesSave(value: unknown): value is CratesSave {
  if (typeof value !== 'object' || value === null) return false
  const s = value as Partial<CratesSave>
  return (
    isCratesPuzzle(s.puzzle) &&
    isMoveList(s.moves) &&
    typeof s.elapsedMs === 'number' &&
    s.elapsedMs >= 0 &&
    isInt(s.hintsUsed) &&
    s.hintsUsed >= 0 &&
    isInt(s.undos) &&
    s.undos >= 0
  )
}
