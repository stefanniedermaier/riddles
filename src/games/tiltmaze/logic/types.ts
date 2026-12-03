export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export const isDifficulty = (value: unknown): value is Difficulty =>
  typeof value === 'string' && (DIFFICULTIES as readonly string[]).includes(value)

/** A wall on a side of a cell (bit flags in `Maze.walls`). */
export const NORTH = 1
export const EAST = 2
export const SOUTH = 4
export const WEST = 8

/** What a difficulty is made of. The board is always portrait (taller than wide). */
export interface DifficultySpec {
  cols: number
  rows: number
  /** Holes the generator places (fewer if the maze has no room for them). */
  holes: number
  /** How many of them may sit on the shortest way (with a way around). */
  onPath: number
  /**
   * Extra holes right beside the way with no wall between (Hard, Expert): preferably straight
   * ahead where the way turns, so a ball that overshoots the turn falls in.
   */
  traps: number
  /** Share of inner walls removed after carving: loops, so holes on the way can be avoided. */
  loops: number
  checkpoints: number
  /** Radius of the ball (cell = 1). */
  ball: number
  /** Strength of the slope into a hole, relative to the normal one (Expert: holes pull harder). */
  pull?: number
}

export const SPECS: Record<Difficulty, DifficultySpec> = {
  easy: { cols: 5, rows: 8, holes: 0, onPath: 0, traps: 0, loops: 0, checkpoints: 0, ball: 0.3 },
  medium: { cols: 7, rows: 11, holes: 5, onPath: 0, traps: 0, loops: 0.04, checkpoints: 1, ball: 0.3 },
  hard: { cols: 9, rows: 14, holes: 10, onPath: 2, traps: 8, loops: 0.08, checkpoints: 2, ball: 0.28 },
  // Expert (v4): the board of Hard, but as dense with holes as the larger Expert of v3, no
  // flags (a fall goes back to the start) and holes that pull harder.
  expert: { cols: 9, rows: 14, holes: 16, onPath: 5, traps: 11, loops: 0.12, checkpoints: 0, ball: 0.29, pull: 1.6 },
}

/** A maze: cells in rows, cell `i` at column `i % cols`, row `floor(i / cols)`. */
export interface Maze {
  difficulty: Difficulty
  cols: number
  rows: number
  /** Per cell: the walls on its sides (`NORTH | EAST | SOUTH | WEST`). */
  walls: Uint8Array
  start: number
  goal: number
  /** Cells with a hole in their centre. */
  holes: number[]
  /** Cells with a checkpoint flag, in the order they are passed. */
  checkpoints: number[]
  /** The shortest way from start to goal around all holes (cells). */
  solution: number[]
  ball: number
}

/** Input of a step: the board's tilt, −1 … 1 on each axis (x right, y down). */
export interface Tilt {
  x: number
  y: number
}
