/**
 * The Sudoku tutorial (plan 28): a hand-made 6×6 mini grid with seven empty cells (·) and
 * the steps that teach it.
 *
 * ```
 *   3 6 1 | 5 · 4     row 1: only the 2 is missing (taught first)
 *   · 2 4 | 3 6 1
 *   ------+------
 *   6 1 3 | 2 4 5
 *   2 · 5 | 6 · 3     box 4: only the 1 is missing (row 4 still misses two)
 *   ------+------
 *   · 3 6 | 4 · 2     R5C1 can be 1 or 5: noted; then column 5 misses only the 5
 *   4 · 2 | 1 3 6
 * ```
 */
import type { TutorialScript } from '@/core/tutorial'
import { MINI } from './board'
import type { Grid, SudokuPuzzle } from './types'

const SOLUTION: Grid = [
  3, 6, 1, 5, 2, 4,
  5, 2, 4, 3, 6, 1,
  6, 1, 3, 2, 4, 5,
  2, 4, 5, 6, 1, 3,
  1, 3, 6, 4, 5, 2,
  4, 5, 2, 1, 3, 6,
]

/** The cells of the steps (row-major indexes of the 6×6 grid). */
export const TUTORIAL_CELLS = {
  /** Row 1's only gap (2). */
  row: 4,
  /** Box 4's only gap (1). */
  box: 22,
  /** The cell taught with notes (1 or 5). */
  notes: 24,
  /** Column 5's only gap once the box is done (5). */
  col: 28,
} as const
const EMPTY_CELLS = [4, 6, 19, 22, 24, 28, 31]

export const TUTORIAL_PUZZLE: SudokuPuzzle = {
  seed: 0,
  difficulty: 'easy',
  givens: SOLUTION.map((digit, cell) => (EMPTY_CELLS.includes(cell) ? 0 : digit)),
  solution: SOLUTION,
  score: 7,
  hardestLevel: 1,
  hardestTechnique: 'hiddenSingle',
}

/** The tutorial's board: no time, no hints, no history – nothing is saved. */
export interface TutorialGame {
  puzzle: SudokuPuzzle
  values: Grid
  /** Candidate notes per cell, bitmask (bit d = candidate d). */
  notes: number[]
}

export const tutorialStart = (): TutorialGame => ({
  puzzle: TUTORIAL_PUZZLE,
  values: TUTORIAL_PUZZLE.givens.slice(),
  notes: new Array<number>(TUTORIAL_PUZZLE.givens.length).fill(0),
})

/** A move: a digit written into a cell (`notes`: toggled as a note), or the cell erased (digit 0). */
export interface TutorialMove {
  cell: number
  digit: number
  notes: boolean
}

/**
 * The game's own rules (as in `useSudokuGame`): writing a digit replaces the entry and clears the
 * cell's notes (and, with `autoCleanNotes`, removes the digit from the notes of its peers); the
 * same digit again clears it; a note toggles; erasing clears entry and notes. Givens never change.
 */
export function applyMove(game: TutorialGame, move: TutorialMove, autoCleanNotes: boolean): TutorialGame {
  const { cell, digit } = move
  if (game.puzzle.givens[cell] !== 0) return game
  const values = game.values.slice()
  const notes = game.notes.slice()
  if (digit === 0) {
    values[cell] = 0
    notes[cell] = 0
  } else if (move.notes) {
    if (values[cell] !== 0) return game
    notes[cell]! ^= 1 << digit
  } else if (values[cell] === digit) {
    values[cell] = 0
  } else {
    values[cell] = digit
    notes[cell] = 0
    if (autoCleanNotes) for (const peer of MINI.peers[cell]!) notes[peer]! &= ~(1 << digit)
  }
  return { ...game, values, notes }
}

export const isSolved = (game: TutorialGame): boolean =>
  game.values.every((digit, cell) => digit === game.puzzle.solution[cell])

/** The right digit written into an empty cell. */
const fillsIn = (move: TutorialMove, game: TutorialGame, cell?: number): boolean =>
  (cell === undefined || move.cell === cell) &&
  !move.notes &&
  move.digit !== 0 &&
  game.puzzle.givens[move.cell] === 0 &&
  game.values[move.cell] !== move.digit &&
  game.puzzle.solution[move.cell] === move.digit

const NOTED = (1 << 1) | (1 << 5)

/** The index of the step that asks for notes (the view marks the Notes button while it is off). */
export const NOTES_STEP = 3

export const SUDOKU_TUTORIAL: TutorialScript<TutorialGame, TutorialMove> = {
  steps: [
    { kind: 'explain', text: 'sudoku.tutorial.rules', target: { kind: 'cells', cells: [...MINI.boxes[0]!] } },
    {
      kind: 'act',
      text: 'sudoku.tutorial.row',
      target: { kind: 'cells', cells: [...MINI.rows[0]!] },
      expects: (move, game) => fillsIn(move, game, TUTORIAL_CELLS.row),
      nudge: 'sudoku.tutorial.missing',
    },
    {
      kind: 'act',
      text: 'sudoku.tutorial.box',
      target: { kind: 'cells', cells: [...MINI.boxes[3]!] },
      expects: (move, game) => fillsIn(move, game, TUTORIAL_CELLS.box),
      nudge: 'sudoku.tutorial.missing',
    },
    {
      kind: 'act',
      text: 'sudoku.tutorial.notes',
      target: { kind: 'cells', cells: [TUTORIAL_CELLS.notes] },
      expects: (move) => move.cell === TUTORIAL_CELLS.notes && move.notes && (move.digit === 1 || move.digit === 5),
      // Erasing the cell's notes is fine; they can be written again.
      allows: (move) => move.cell === TUTORIAL_CELLS.notes && move.digit === 0,
      nudge: 'sudoku.tutorial.notesNudge',
      doneWhen: (game) => (game.notes[TUTORIAL_CELLS.notes]! & NOTED) === NOTED,
    },
    {
      kind: 'act',
      text: 'sudoku.tutorial.column',
      target: { kind: 'cells', cells: [...MINI.cols[4]!] },
      expects: (move, game) => fillsIn(move, game, TUTORIAL_CELLS.col),
      nudge: 'sudoku.tutorial.notesOff',
    },
    {
      kind: 'act',
      text: 'sudoku.tutorial.finish',
      expects: (move, game) => fillsIn(move, game),
      // Notes and erasing are part of the game, as long as no given is touched.
      allows: (move, game) => game.puzzle.givens[move.cell] === 0 && (move.digit === 0 || move.notes),
      nudge: 'sudoku.tutorial.wrong',
      doneWhen: isSolved,
    },
    { kind: 'explain', text: 'sudoku.tutorial.help', target: { kind: 'control', id: 'help' } },
  ],
}
