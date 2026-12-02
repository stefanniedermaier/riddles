/**
 * The Blocks tutorial (plan 28): a hand-made 8×8 board and fixed trays instead of random ones,
 * so every step works the same way each time.
 *
 * ```
 *   r0  # . . . . . . .     the square goes anywhere (it fits in neither gap);
 *   r1  # . . . . . . .     the flat line fills the bottom row's gap → the row clears;
 *   r2  # . . . . . . .     then the left column has a gap of three at the bottom,
 *   r3  # . . . . . . .     and the upright line clears it.
 *   r4  # . . . . . . .
 *   r5  . # . . . . . .     The blocks above the gaps keep other pieces out of them.
 *   r6  . # . . . # # #
 *   r7  # # # # # . . .
 * ```
 * Then three more pieces to place freely, and a last tray that is only shown.
 */
import type { TutorialScript } from '@/core/tutorial'
import { SIZE, fitsAnywhere, place, type BlocksRun, type Piece, type PlaceResult } from './engine'

/** Shape indexes in `SHAPES` (pieces.ts). */
const SINGLE = 0
const LINE_FLAT = 3
const LINE_UPRIGHT = 4
const SQUARE = 9
const CORNER = 13
const T_SHAPE = 25

/** The board, row by row: a digit is a block of that colour, `.` is empty. */
const BOARD = [
  '3.......',
  '3.......',
  '3.......',
  '3.......',
  '3.......',
  '.5......',
  '.5...222',
  '11446...',
]

/** The trays, in order: the first one, then one after every three pieces placed. */
const TRAYS: Piece[][] = [
  [
    { shape: SQUARE, color: 2 },
    { shape: LINE_FLAT, color: 5 },
    { shape: LINE_UPRIGHT, color: 7 },
  ],
  [
    { shape: LINE_FLAT, color: 4 },
    { shape: SINGLE, color: 1 },
    { shape: T_SHAPE, color: 6 },
  ],
  [
    { shape: CORNER, color: 3 },
    { shape: SQUARE, color: 5 },
    { shape: LINE_UPRIGHT, color: 2 },
  ],
]

const cell = (row: number, col: number) => row * SIZE + col
/** The gap of the bottom row and – once that row is cleared – of the left column. */
export const ROW_GAP = [cell(7, 5), cell(7, 6), cell(7, 7)]
export const COLUMN_GAP = [cell(5, 0), cell(6, 0), cell(7, 0)]
/** Tray slots, by their role in the steps. */
export const SLOTS = { square: 0, flat: 1, upright: 2 } as const
/** Pieces placed freely in the practice step (one whole tray). */
export const PRACTICE_PIECES = 3

export function tutorialStart(): BlocksRun {
  const board = BOARD.join('')
    .split('')
    .map((ch) => (ch === '.' ? 0 : Number(ch)))
  return { board, tray: TRAYS[0]!.map((piece) => ({ ...piece })), score: 0, combo: 0, moves: 0, lines: 0, rngState: 1, over: false }
}

/** A move: a piece of the tray (`slot`) with its top-left corner on `anchor`. */
export interface BlocksMove {
  slot: number
  anchor: number
}

/** The engine's placement, with the tutorial's next tray instead of a random one. */
export function tutorialPlace(run: BlocksRun, move: BlocksMove): PlaceResult | null {
  const outcome = place(run, move.slot, move.anchor)
  if (!outcome?.dealt) return outcome
  const tray = TRAYS[Math.min(outcome.run.moves / 3, TRAYS.length - 1)]!.map((piece) => ({ ...piece }))
  const next: BlocksRun = { ...outcome.run, tray, rngState: run.rngState }
  next.over = !tray.some((piece) => fitsAnywhere(next.board, piece))
  return { ...outcome, run: next }
}

const clears = (kind: 'row' | 'col', line: number) => (move: BlocksMove, run: BlocksRun) => {
  const outcome = place(run, move.slot, move.anchor)
  return !!outcome && (kind === 'row' ? outcome.clearedRows : outcome.clearedCols).includes(line)
}

/**
 * Targets: `item` – the tray piece of that slot; `cells` – board cells (a gap to fill).
 */
export const BLOCKS_TUTORIAL: TutorialScript<BlocksRun, BlocksMove> = {
  steps: [
    { kind: 'explain', text: 'blocks.tutorial.tray' },
    {
      kind: 'act',
      text: 'blocks.tutorial.place',
      target: { kind: 'item', id: SLOTS.square },
      expects: (move) => move.slot === SLOTS.square,
      nudge: 'blocks.tutorial.takeSquare',
    },
    {
      kind: 'act',
      text: 'blocks.tutorial.row',
      target: { kind: 'cells', cells: ROW_GAP },
      expects: clears('row', SIZE - 1),
      nudge: 'blocks.tutorial.fillRow',
    },
    { kind: 'explain', text: 'blocks.tutorial.rowsCols' },
    {
      kind: 'act',
      text: 'blocks.tutorial.column',
      target: { kind: 'cells', cells: COLUMN_GAP },
      expects: clears('col', 0),
      nudge: 'blocks.tutorial.fillColumn',
    },
    {
      kind: 'act',
      text: 'blocks.tutorial.practice',
      // Anywhere: done when the whole new tray is on the board.
      expects: () => true,
      doneWhen: (run) => run.moves >= 3 + PRACTICE_PIECES,
    },
    { kind: 'explain', text: 'blocks.tutorial.gameOver' },
  ],
}
