/**
 * The Pipes tutorial (plan 28): a hand-made 5×5 network (one source, a tree) with a few tiles
 * turned, and the steps that teach it.
 *
 * ```
 *   ┌ ─ ┬ ─ ┐      S  the source (centre)
 *   │ ╺ ┤ ╺ ┤      T  the tile turned first, then locked (left of the source)
 *   │ T S ╺ ┘
 *   │ ╹ │ ╺ ┐
 *   └ ╸ └ ─ ┘
 * ```
 */
import type { TutorialScript } from '@/core/tutorial'
import { isRight, isSolved } from './rules'
import { DOWN, LEFT, RIGHT, UP, type PipesPuzzle } from './types'

const WIDTH = 5
const at = (row: number, col: number): number => row * WIDTH + col

/** Cells of the board, by their role in the steps. */
export const TUTORIAL_CELLS = { SOURCE: at(2, 2), T: at(2, 1) } as const
const { SOURCE, T } = TUTORIAL_CELLS

// prettier-ignore
const SOLUTION = [
  RIGHT | DOWN, LEFT | RIGHT, LEFT | RIGHT | DOWN, LEFT | RIGHT, LEFT | DOWN,
  UP | DOWN, RIGHT, UP | DOWN | LEFT, RIGHT, UP | DOWN | LEFT,
  UP | DOWN, RIGHT | DOWN, UP | DOWN | LEFT, RIGHT, UP | LEFT,
  UP | DOWN, UP, UP | DOWN, RIGHT, LEFT | DOWN,
  UP | RIGHT, LEFT, UP | RIGHT, LEFT | RIGHT, LEFT | UP,
]

/** Clockwise quarter turns at the start: T needs two taps, the others one or two. */
// prettier-ignore
const SCRAMBLE = [
  0, 1, 0, 0, 3,
  0, 0, 3, 3, 0,
  0, 2, 0, 0, 2,
  0, 2, 1, 0, 3,
  2, 0, 0, 1, 0,
]

export const TUTORIAL_PUZZLE: PipesPuzzle = {
  seed: 0,
  difficulty: 'easy',
  width: WIDTH,
  height: 5,
  source: SOURCE,
  solution: SOLUTION,
  scramble: SCRAMBLE,
}

export interface TutorialGame {
  puzzle: PipesPuzzle
  turns: number[]
  locked: number[]
  /** Cells turned in this tutorial, newest last (undo turns them back). */
  undo: number[]
}

export const tutorialStart = (): TutorialGame => ({ puzzle: TUTORIAL_PUZZLE, turns: [...SCRAMBLE], locked: [], undo: [] })

/** A move: turn a tile, lock or unlock it, or undo the last turn. */
export type TutorialMove = { kind: 'rotate' | 'lock' | 'unlock'; cell: number } | { kind: 'undo' }

export const PIPES_TUTORIAL: TutorialScript<TutorialGame, TutorialMove> = {
  steps: [
    { kind: 'explain', text: 'pipes.tutorial.goal', target: { kind: 'cells', cells: [SOURCE] } },
    {
      kind: 'act',
      text: 'pipes.tutorial.rotate',
      target: { kind: 'cells', cells: [T] },
      expects: (move) => move.kind === 'rotate' && move.cell === T,
      nudge: 'pipes.tutorial.rotateMarked',
      doneWhen: (game) => isRight(game.puzzle, game.turns, T),
    },
    { kind: 'explain', text: 'pipes.tutorial.water', target: { kind: 'control', id: 'water' } },
    {
      kind: 'act',
      text: 'pipes.tutorial.lock',
      target: { kind: 'cells', cells: [T] },
      expects: (move) => move.kind === 'lock' && move.cell === T,
      nudge: 'pipes.tutorial.lockMarked',
    },
    {
      kind: 'act',
      text: 'pipes.tutorial.rest',
      // Turns and undo can finish the network; locks are allowed along the way.
      expects: (move) => move.kind === 'rotate' || move.kind === 'undo',
      allows: (move) => move.kind === 'lock' || move.kind === 'unlock',
      doneWhen: (game) => isSolved(game.puzzle, game.turns),
    },
    { kind: 'explain', text: 'pipes.tutorial.help', target: { kind: 'control', id: 'hint' } },
  ],
}
