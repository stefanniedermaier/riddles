import type { Rng } from '@/core/rng'

/**
 * Shape of a board: its size and which cells are playable. Zen and Time always use
 * `CLASSIC` (8×8, every cell playable); levels may be smaller, larger and have void cells.
 */
export interface Geometry {
  width: number
  height: number
  /** 1 = playable cell, 0 = void (no field: never holds a piece). Row-major. */
  mask: number[]
}

/** Limits of level boards. */
export const GEO_LIMITS = { minWidth: 6, maxWidth: 9, minHeight: 6, maxHeight: 10, minCells: 36 } as const

/** A rectangular board without voids. */
export function rectGeometry(width: number, height: number): Geometry {
  return { width, height, mask: new Array<number>(width * height).fill(1) }
}

/** Width and height of the classic board (Zen, Time). */
export const SIZE = 8
/** Cells of the classic board. */
export const CELLS = SIZE * SIZE
/** The classic 8×8 board. */
export const CLASSIC: Geometry = rectGeometry(SIZE, SIZE)

/** Number of cells (playable or void) of a geometry. */
export const cellCount = (geo: Geometry): number => geo.width * geo.height

export const isPlayable = (geo: Geometry, cell: number): boolean => geo.mask[cell] === 1

/** Playable cells in reading order. */
export function playableCells(geo: Geometry): number[] {
  const cells: number[] = []
  for (let cell = 0; cell < geo.mask.length; cell++) if (geo.mask[cell] === 1) cells.push(cell)
  return cells
}

/**
 * Exit cell of every column: its lowest playable cell (drop items are collected there).
 * `-1` for a column without playable cells.
 */
export function exitCells(geo: Geometry): number[] {
  const exits: number[] = []
  for (let col = 0; col < geo.width; col++) {
    let exit = -1
    for (let row = geo.height - 1; row >= 0 && exit < 0; row--) {
      if (isPlayable(geo, row * geo.width + col)) exit = row * geo.width + col
    }
    exits.push(exit)
  }
  return exits
}

/** Number of different piece kinds (shapes) that exist. Levels may use fewer. */
export const KIND_COUNT = 6

/** Kind of the colourless prism special – never part of a regular match. */
export const PRISM_KIND = -1

/** Kind of a drop item (levels): never matches, cannot be cleared, collected at the bottom. */
export const ITEM_KIND = -2

export type Special = 'none' | 'line-h' | 'line-v' | 'burst' | 'prism'

export interface Piece {
  /** Unique per run; used as rendering key so DOM elements are reused while animating. */
  id: number
  /** 0 … KIND_COUNT − 1, or `PRISM_KIND`. */
  kind: number
  special: Special
}

/**
 * Row-major board (`geo.width × geo.height`), index = row * width + col. `null` on void
 * cells, mid-resolution and – in levels – permanently on cells blocked by an obstacle
 * (crate, pot, hive, weeds).
 */
export type Board = (Piece | null)[]

/** Conveyor belt directions (`Field.belts`): 0 = no belt. */
export const BELT = { up: 1, right: 2, down: 3, left: 4 } as const

/**
 * Obstacles and objectives of a level, stored per cell (arrays with one entry per cell).
 * Zen and Time runs have no field.
 */
export interface Field {
  /** Remaining hit points of the crate on a cell (0 = no crate). A crate cell has no piece. */
  crates: number[]
  /**
   * Remaining layers of the target tile on a cell: 1 = garden bed, 2 = frost bed (the piece on
   * it must be cleared twice). 0 = none.
   */
  targets: number[]
  /** 1 = the piece on this cell is chained: it cannot be swapped and does not fall. */
  chains: number[]
  /** Flower pot: kind + 1 of the matches that break it (0 = none). A pot cell has no piece. */
  pots: number[]
  /** 1 = weeds grow on this cell (no piece). They spread when left alone. */
  weeds: number[]
  /** Beehive: hits still needed to fill it (0 = none). A hive cell has no piece. */
  hives: number[]
  /** Conveyor belt direction (`BELT`), 0 = none. */
  belts: number[]
  /** Moves in a row in which no weeds were removed (weeds spread every second such move). */
  weedClock: number
  /** Drop items that still have to enter the board from the top. */
  itemsPending: number
  /** Maximum number of drop items on the board at the same time. */
  maxItems: number
}

/** Per-cell obstacle arrays of a field. */
export const FIELD_LAYERS = ['crates', 'targets', 'chains', 'pots', 'weeds', 'hives', 'belts'] as const

/** Cells that hold no piece because an obstacle occupies them. */
export function isBlocked(field: Field | undefined, cell: number): boolean {
  return (
    field !== undefined &&
    (field.crates[cell]! > 0 || field.pots[cell]! > 0 || field.hives[cell]! > 0 || field.weeds[cell]! > 0)
  )
}

/** Mutable state the engine needs to create new pieces deterministically. */
export interface EngineContext {
  rng: Rng
  /** Shape of the board. */
  geo: Geometry
  /** Number of kinds in play (5 or 6). */
  kinds: number
  /** Next free piece id. */
  nextId: number
}

export interface Move {
  a: number
  b: number
}

export const rowOf = (cell: number, geo: Geometry = CLASSIC): number => Math.floor(cell / geo.width)
export const colOf = (cell: number, geo: Geometry = CLASSIC): number => cell % geo.width
export const cellAt = (row: number, col: number, geo: Geometry = CLASSIC): number =>
  row * geo.width + col

/** Two playable, orthogonally neighbouring cells. */
export function areAdjacent(a: number, b: number, geo: Geometry = CLASSIC): boolean {
  if (!isPlayable(geo, a) || !isPlayable(geo, b)) return false
  const dr = Math.abs(rowOf(a, geo) - rowOf(b, geo))
  const dc = Math.abs(colOf(a, geo) - colOf(b, geo))
  return dr + dc === 1
}

/** Playable orthogonal neighbours of a cell. */
export function neighbours(cell: number, geo: Geometry): number[] {
  const list: number[] = []
  const row = rowOf(cell, geo)
  const col = colOf(cell, geo)
  if (row > 0) list.push(cell - geo.width)
  if (row < geo.height - 1) list.push(cell + geo.width)
  if (col > 0) list.push(cell - 1)
  if (col < geo.width - 1) list.push(cell + 1)
  return list.filter((next) => isPlayable(geo, next))
}

export function isMatchable(piece: Piece | null | undefined): piece is Piece {
  return piece != null && piece.kind >= 0
}

export function isItem(piece: Piece | null | undefined): piece is Piece {
  return piece != null && piece.kind === ITEM_KIND
}

export function cloneField(field: Field): Field {
  return {
    crates: field.crates.slice(),
    targets: field.targets.slice(),
    chains: field.chains.slice(),
    pots: field.pots.slice(),
    weeds: field.weeds.slice(),
    hives: field.hives.slice(),
    belts: field.belts.slice(),
    weedClock: field.weedClock,
    itemsPending: field.itemsPending,
    maxItems: field.maxItems,
  }
}

/** A field without any obstacle. */
export function emptyField(cells = CELLS): Field {
  const zeros = () => new Array<number>(cells).fill(0)
  return {
    crates: zeros(),
    targets: zeros(),
    chains: zeros(),
    pots: zeros(),
    weeds: zeros(),
    hives: zeros(),
    belts: zeros(),
    weedClock: 0,
    itemsPending: 0,
    maxItems: 0,
  }
}

const count = (cells: number[]) => cells.reduce((sum, value) => sum + (value > 0 ? 1 : 0), 0)
const sum = (cells: number[]) => cells.reduce((total, value) => total + value, 0)

/** Remaining obstacles of a field (targets: remaining layers). */
export function fieldCounts(field: Field): {
  crates: number
  targets: number
  chains: number
  pots: number
  weeds: number
  hives: number
} {
  return {
    crates: count(field.crates),
    targets: sum(field.targets),
    chains: count(field.chains),
    pots: count(field.pots),
    weeds: count(field.weeds),
    hives: count(field.hives),
  }
}

/** Game modes. */
export const MODES = ['zen', 'time', 'levels'] as const
export type Mode = (typeof MODES)[number]
