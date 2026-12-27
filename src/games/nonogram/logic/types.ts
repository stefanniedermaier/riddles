import { isCellHistory, type CellUndoStep } from '@/core/history'
/** The generated puzzles, by difficulty. */
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

/**
 * Every kind of puzzle: the generated difficulties and *Pictures* – hand-drawn 10 × 10 motifs
 * (`pictures.ts`). Each is a statistics variant of its own.
 */
export const VARIANTS = [...DIFFICULTIES, 'pictures'] as const
export type Variant = (typeof VARIANTS)[number]

/** How many pictures *Pictures* has (the same as `PICTURES.length`, kept here for the lobby). */
export const PICTURE_COUNT = 100

/**
 * Grid size per difficulty (columns × rows). At most 10 columns, Hard is portrait (10 × 15):
 * wider grids plus clues leave cells on a 360 px wide phone too small to tap reliably.
 */
export const SIZES: Record<Variant, { width: number; height: number }> = {
  easy: { width: 5, height: 5 },
  medium: { width: 10, height: 10 },
  hard: { width: 10, height: 15 },
  pictures: { width: 10, height: 10 },
}

/** Inclusive range of the share of filled cells per difficulty. */
export const DENSITY: Record<Difficulty, readonly [number, number]> = {
  easy: [0.52, 0.68],
  medium: [0.48, 0.62],
  hard: [0.45, 0.58],
}

/** Player marks. */
export const UNKNOWN = 0
export const FILLED = 1
export const CROSSED = 2
export type CellMark = typeof UNKNOWN | typeof FILLED | typeof CROSSED

const isCellMark = (value: unknown): value is CellMark =>
  value === UNKNOWN || value === FILLED || value === CROSSED

export type Tool = 'fill' | 'cross'

export interface NonogramPuzzle {
  seed: number
  /** The kind of puzzle (named `difficulty` since before *Pictures*, for the stored games). */
  difficulty: Variant
  width: number
  height: number
  /** Row-major, 1 = filled. */
  solution: (0 | 1)[]
  rowClues: number[][]
  colClues: number[][]
  /** Propagation passes the line solver needed (rough difficulty measure). */
  passes: number
  /** *Pictures* only: the id of the picture (`pictures.ts`). */
  picture?: string
}

/** One undo step: the changed cells with their previous marks. */
type UndoStep = CellUndoStep<CellMark>

export interface NonogramSave {
  puzzle: NonogramPuzzle
  cells: CellMark[]
  elapsedMs: number
  hintsUsed: number
  /** Wrong marks counted (right away in instant mode, otherwise by "Check"). */
  mistakes: number
  /** Wrong cells found by the last "Check" (highlighted while they are still wrong). */
  checked?: number[]
  undo: UndoStep[]
}

export function isVariant(value: unknown): value is Variant {
  return (VARIANTS as readonly unknown[]).includes(value)
}

function isClueList(value: unknown, count: number, max: number): value is number[][] {
  return (
    Array.isArray(value) &&
    value.length === count &&
    value.every(
      (clue) =>
        Array.isArray(clue) && clue.every((n) => Number.isInteger(n) && n > 0 && n <= max),
    )
  )
}

export function isNonogramPuzzle(value: unknown): value is NonogramPuzzle {
  if (typeof value !== 'object' || value === null) return false
  const p = value as Partial<NonogramPuzzle>
  if (!isVariant(p.difficulty) || typeof p.seed !== 'number' || typeof p.passes !== 'number') {
    return false
  }
  // A picture has an id (checked against the pictures by the play view, which loads them).
  const picture = p.difficulty === 'pictures'
  if (picture ? typeof p.picture !== 'string' || !/^[a-z]+$/.test(p.picture) : p.picture !== undefined) return false
  const { width, height } = SIZES[p.difficulty]
  return (
    p.width === width &&
    p.height === height &&
    Array.isArray(p.solution) &&
    p.solution.length === width * height &&
    p.solution.every((v) => v === 0 || v === 1) &&
    isClueList(p.rowClues, height, width) &&
    isClueList(p.colClues, width, height)
  )
}

function isMarkList(value: unknown, length: number): value is CellMark[] {
  return Array.isArray(value) && value.length === length && value.every((v) => v === 0 || v === 1 || v === 2)
}

export function isNonogramSave(value: unknown): value is NonogramSave {
  if (typeof value !== 'object' || value === null) return false
  const s = value as Partial<NonogramSave>
  if (!isNonogramPuzzle(s.puzzle)) return false
  const cells = s.puzzle.width * s.puzzle.height
  return (
    isMarkList(s.cells, cells) &&
    typeof s.elapsedMs === 'number' &&
    typeof s.hintsUsed === 'number' &&
    typeof s.mistakes === 'number' &&
    (s.checked === undefined || (Array.isArray(s.checked) && s.checked.every(Number.isInteger))) &&
    isCellHistory(s.undo, cells, isCellMark)
  )
}
