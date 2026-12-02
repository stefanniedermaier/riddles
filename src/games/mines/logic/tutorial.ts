/**
 * The Mines tutorial (plan 28): a hand-made 6×6 board with four mines and the steps that teach
 * it. The start area (top left) is open from the beginning; every later cell follows from a
 * single number – no guessing.
 *
 * ```
 *   . . . . 1 *      * mine, # covered
 *   . . . . 1 #
 *   . . . A C #      A: its only covered neighbour is the mine M (explained, then flagged)
 *   . . . 1 M #      C: touches M – tapped to open its other neighbours at once (chord)
 *   1 1 1 1 S *      S: safe next to M (opened by a tap)
 *   # * # # # #
 * ```
 */
import type { TutorialScript } from '@/core/tutorial'
import { neighbourTable } from './board'
import { initialCells, isMineCell, isSolved } from './rules'
import type { CellState, MinesPuzzle } from './types'

const WIDTH = 6
const at = (row: number, col: number): number => row * WIDTH + col

/** Cells of the board, by their role in the steps. */
export const TUTORIAL_CELLS = { A: at(2, 3), C: at(2, 4), M: at(3, 4), S: at(4, 4) } as const
const { A, C, M, S } = TUTORIAL_CELLS

export const TUTORIAL_PUZZLE: MinesPuzzle = {
  seed: 0,
  difficulty: 'easy',
  width: WIDTH,
  height: 6,
  mines: [at(0, 5), at(3, 4), at(4, 5), at(5, 1)],
  start: at(0, 0),
  grade: [4, 0, 0, 0],
}

export interface TutorialGame {
  puzzle: MinesPuzzle
  cells: CellState[]
}

export const tutorialStart = (): TutorialGame => ({ puzzle: TUTORIAL_PUZZLE, cells: initialCells(TUTORIAL_PUZZLE) })

/**
 * A move: open a covered cell, flag or unflag one, or open around a number (chord) – as the
 * player's input resolves in the real game.
 */
export interface TutorialMove {
  kind: 'reveal' | 'flag' | 'unflag' | 'chord'
  cell: number
}

/** A number and its neighbours. */
const around = (cell: number): number[] => [cell, ...neighbourTable(WIDTH, TUTORIAL_PUZZLE.height)[cell]!].sort((a, b) => a - b)

/** A move that is right on this board: never onto a mine, flags only on mines. */
function isSound(move: TutorialMove, game: TutorialGame): boolean {
  if (move.kind === 'reveal') return !isMineCell(game.puzzle, move.cell)
  if (move.kind === 'flag') return isMineCell(game.puzzle, move.cell)
  // With only correct flags (wrong ones are refused), a chord opens safe cells only.
  return move.kind === 'chord'
}

export const MINES_TUTORIAL: TutorialScript<TutorialGame, TutorialMove> = {
  steps: [
    { kind: 'explain', text: 'mines.tutorial.numbers', target: { kind: 'cells', cells: around(A) } },
    {
      kind: 'act',
      text: 'mines.tutorial.flag',
      target: { kind: 'cells', cells: [M] },
      expects: (move) => move.kind === 'flag' && move.cell === M,
      nudge: 'mines.tutorial.flagMarked',
    },
    {
      kind: 'act',
      text: 'mines.tutorial.open',
      target: { kind: 'cells', cells: [S] },
      expects: (move) => move.kind === 'reveal' && move.cell === S,
      nudge: 'mines.tutorial.openMarked',
    },
    {
      kind: 'act',
      text: 'mines.tutorial.chord',
      target: { kind: 'cells', cells: [C] },
      expects: (move) => move.kind === 'chord' && move.cell === C,
      nudge: 'mines.tutorial.chordMarked',
    },
    {
      kind: 'act',
      text: 'mines.tutorial.rest',
      expects: isSound,
      allows: (move) => move.kind === 'unflag',
      nudge: 'mines.tutorial.wrongFlag',
      doneWhen: (game) => isSolved(game.puzzle, game.cells),
    },
    { kind: 'explain', text: 'mines.tutorial.logic', target: { kind: 'control', id: 'hint' } },
  ],
}
