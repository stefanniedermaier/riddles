/**
 * The Water Sort tutorial (plan 28): three colours in five tubes and the steps that teach them.
 *
 * ```
 *   tube   1   2   3   4   5      top
 *          b       r
 *          b   r   g              1 → 4: both blue layers onto blue (taught first)
 *          g   r   g              1 → 5: green into the empty tube
 *          r   g   b   b   ·      then the rest is free play (Undo and Hint work)
 * ```
 */
import type { TutorialScript } from '@/core/tutorial'
import { isSolved, pourAmount, unpour } from './rules'
import type { Move, PouredMove, Tubes, WaterSortPuzzle } from './types'

const RED = 0
const BLUE = 1
const GREEN = 2

export const TUTORIAL_PUZZLE: WaterSortPuzzle = {
  seed: 0,
  difficulty: 'easy',
  colors: 3,
  tubes: [[RED, GREEN, BLUE, BLUE], [GREEN, RED, RED], [BLUE, GREEN, GREEN, RED], [BLUE], []],
}

/** The two guided pours (tube indexes, 0-based). */
export const TUTORIAL_POURS = { sameColor: { from: 0, to: 3 }, intoEmpty: { from: 0, to: 4 } } as const

export interface TutorialGame {
  tubes: Tubes
  /** Pours made, newest last (Undo pours them back). */
  history: PouredMove[]
}

export const tutorialStart = (): TutorialGame => ({ tubes: TUTORIAL_PUZZLE.tubes.map((tube) => [...tube]), history: [] })

/** A move is a pour (picking up a tube is only a selection on the board) or *Undo*. */
export type TutorialMove = Move | 'undo'

const isPour = (move: TutorialMove, expected: Move): boolean =>
  move !== 'undo' && move.from === expected.from && move.to === expected.to

/** Undoes the last pour. */
export function undoLast(game: TutorialGame): TutorialGame {
  const last = game.history[game.history.length - 1]
  return last ? { tubes: unpour(game.tubes, last), history: game.history.slice(0, -1) } : game
}

const { sameColor, intoEmpty } = TUTORIAL_POURS

export const WATERSORT_TUTORIAL: TutorialScript<TutorialGame, TutorialMove> = {
  steps: [
    { kind: 'explain', text: 'watersort.tutorial.goal' },
    {
      kind: 'act',
      text: 'watersort.tutorial.sameColor',
      target: { kind: 'cells', cells: [sameColor.from, sameColor.to] },
      expects: (move) => isPour(move, sameColor),
      nudge: 'watersort.tutorial.marked',
    },
    {
      kind: 'act',
      text: 'watersort.tutorial.intoEmpty',
      target: { kind: 'cells', cells: [intoEmpty.from, intoEmpty.to] },
      expects: (move) => isPour(move, intoEmpty),
      nudge: 'watersort.tutorial.marked',
    },
    { kind: 'explain', text: 'watersort.tutorial.onlySame' },
    {
      kind: 'act',
      text: 'watersort.tutorial.finish',
      target: { kind: 'control', id: 'toolbar' },
      // Any pour the rules allow, and Undo (a hint is no move: it only marks a pour).
      expects: (move, game) => move !== 'undo' && pourAmount(game.tubes, move) > 0,
      allows: (move, game) => move === 'undo' && game.history.length > 0,
      nudge: 'watersort.tutorial.notAllowed',
      doneWhen: (game) => isSolved(game.tubes),
    },
    { kind: 'explain', text: 'watersort.tutorial.done' },
  ],
}
