/**
 * The Nonogram tutorial (plan 28): a hand-made 5×5 picture and the steps that teach it.
 *
 * ```
 *                2               row 1 [5]: the full row (taught first)
 *          1  4  2  4  2         row 2 [4]: the overlap – its three middle cells are sure
 *   5      ■  ■  ■  ■  ■         column 1 [1]: its top cell is filled, so the rest is
 *   4      ·  ■  ■  ■  ■           crossed out (the Cross tool)
 *   1 1    ·  ■  ·  ■  ·         then the rest by the clues
 *   3      ·  ■  ■  ■  ·
 *   1      ·  ·  ■  ·  ·
 * ```
 */
import type { TutorialScript } from '@/core/tutorial'
import { cluesFor, lineCells } from './lines'
import { isSolved, isWrong } from './rules'
import { CROSSED, FILLED, UNKNOWN, type CellMark, type NonogramPuzzle } from './types'

const SIZE = 5

// prettier-ignore
const SOLUTION: (0 | 1)[] = [
  1, 1, 1, 1, 1,
  0, 1, 1, 1, 1,
  0, 1, 0, 1, 0,
  0, 1, 1, 1, 0,
  0, 0, 1, 0, 0,
]

export const TUTORIAL_PUZZLE: NonogramPuzzle = {
  seed: 0,
  difficulty: 'easy',
  width: SIZE,
  height: SIZE,
  solution: SOLUTION,
  ...cluesFor(SOLUTION, SIZE, SIZE),
  passes: 2,
}

export interface TutorialGame {
  puzzle: NonogramPuzzle
  cells: CellMark[]
}

export const tutorialStart = (): TutorialGame => ({
  puzzle: TUTORIAL_PUZZLE,
  cells: new Array<CellMark>(SIZE * SIZE).fill(UNKNOWN),
})

/**
 * A move is a stroke (or a tap): the cells it changes and the mark they get. Offered once when
 * it starts too (its first cell), so a stroke with the wrong tool is refused at once.
 */
export interface TutorialMove {
  cells: number[]
  mark: CellMark
}

/** The cells of each step, by their role. */
export const TUTORIAL_CELLS = {
  fullRow: lineCells(SIZE, SIZE, { kind: 'row', index: 0 }),
  overlap: [6, 7, 8],
  cross: lineCells(SIZE, SIZE, { kind: 'col', index: 0 }).slice(1),
} as const

/** The step that teaches the Cross tool, and the free one after it (the view points at the tool). */
export const CROSS_STEP = 'nonogram.tutorial.cross'
export const FINISH_STEP = 'nonogram.tutorial.finish'

/** A step that asks for `mark` on exactly `cells` (one stroke or several taps). */
function markCells(
  cells: readonly number[],
  mark: CellMark,
  text: 'nonogram.tutorial.fullRow' | 'nonogram.tutorial.overlap' | typeof CROSS_STEP,
  nudge: 'nonogram.tutorial.fullRowNudge' | 'nonogram.tutorial.overlapNudge' | 'nonogram.tutorial.crossNudge',
) {
  return {
    kind: 'act',
    text,
    target: { kind: 'cells', cells: cells.slice() },
    expects: (move: TutorialMove) => move.mark === mark && move.cells.every((cell) => cells.includes(cell)),
    nudge,
    doneWhen: (game: TutorialGame) => cells.every((cell) => game.cells[cell] === mark),
  } as const
}

export const NONOGRAM_TUTORIAL: TutorialScript<TutorialGame, TutorialMove> = {
  steps: [
    { kind: 'explain', text: 'nonogram.tutorial.clues' },
    markCells(TUTORIAL_CELLS.fullRow, FILLED, 'nonogram.tutorial.fullRow', 'nonogram.tutorial.fullRowNudge'),
    markCells(TUTORIAL_CELLS.overlap, FILLED, 'nonogram.tutorial.overlap', 'nonogram.tutorial.overlapNudge'),
    markCells(TUTORIAL_CELLS.cross, CROSSED, CROSS_STEP, 'nonogram.tutorial.crossNudge'),
    {
      kind: 'act',
      text: FINISH_STEP,
      // Free play, but a mark that contradicts the picture is refused (clearing is fine).
      expects: (move, game) => {
        const after = game.cells.slice()
        for (const cell of move.cells) after[cell] = move.mark
        return move.cells.every((cell) => !isWrong(game.puzzle, after, cell))
      },
      nudge: 'nonogram.tutorial.finishNudge',
      doneWhen: (game) => isSolved(game.puzzle, game.cells),
    },
    { kind: 'explain', text: 'nonogram.tutorial.tools', target: { kind: 'control', id: 'tools' } },
  ],
}
