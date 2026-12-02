/**
 * The Arrows tutorial (plan 28): a hand-made 5×5 board and the steps that teach it.
 *
 * ```
 *   G P A A A      A → free from the start (taught first)
 *   G P P C Q      C ↑ blocked by A, then free
 *   B B B C C      B → blocked by C (tapped on purpose: a heart is lost)
 *   R R R S S      S ↓ free from the start; R →, T → wait for S
 *   T T T T S      G ↓ waits for B, R and T; P → waits for C and Q
 * ```
 */
import type { TutorialScript } from '@/core/tutorial'
import { blockerOf, occupancy } from './analysis'
import type { PlayState } from './rules'
import { LIVES, type ArrowsPuzzle, type Direction } from './types'

const UP: Direction = 0
const RIGHT: Direction = 1
const DOWN: Direction = 2

/** Arrow ids of the board, by their role in the steps. */
export const TUTORIAL_ARROWS = { A: 0, B: 1, C: 2, P: 3, Q: 4, R: 5, S: 6, T: 7, G: 8 } as const
const { A, B, C } = TUTORIAL_ARROWS

export const TUTORIAL_PUZZLE: ArrowsPuzzle = {
  seed: 0,
  difficulty: 'easy',
  size: 5,
  depth: 4,
  arrows: [
    { id: A, cells: [2, 3, 4], dir: RIGHT },
    { id: B, cells: [10, 11, 12], dir: RIGHT },
    { id: C, cells: [14, 13, 8], dir: UP },
    { id: 3, cells: [1, 6, 7], dir: RIGHT },
    { id: 4, cells: [9], dir: UP },
    { id: 5, cells: [15, 16, 17], dir: RIGHT },
    { id: 6, cells: [18, 19, 24], dir: DOWN },
    { id: 7, cells: [20, 21, 22, 23], dir: RIGHT },
    { id: 8, cells: [0, 5], dir: DOWN },
  ],
}

export interface TutorialGame extends PlayState {
  puzzle: ArrowsPuzzle
}

export const tutorialStart = (): TutorialGame => ({ puzzle: TUTORIAL_PUZZLE, removed: [], lives: LIVES })

/** A move is a tap on an arrow (its id). */
export type TutorialMove = number

const isFree = (game: TutorialGame, id: number): boolean =>
  blockerOf(game.puzzle, occupancy(game.puzzle, game.removed), game.puzzle.arrows[id]!) === null

export const ARROWS_TUTORIAL: TutorialScript<TutorialGame, TutorialMove> = {
  steps: [
    { kind: 'explain', text: 'arrows.tutorial.slide' },
    {
      kind: 'act',
      text: 'arrows.tutorial.tapFree',
      target: { kind: 'item', id: A },
      expects: (move) => move === A,
      nudge: 'arrows.tutorial.tapHighlighted',
    },
    {
      kind: 'act',
      text: 'arrows.tutorial.tapBlocked',
      target: { kind: 'item', id: B },
      expects: (move) => move === B,
      nudge: 'arrows.tutorial.tapHighlighted',
    },
    { kind: 'explain', text: 'arrows.tutorial.heart', target: { kind: 'control', id: 'lives' } },
    {
      kind: 'act',
      text: 'arrows.tutorial.clearWay',
      target: { kind: 'item', id: C },
      expects: (move) => move === C,
      nudge: 'arrows.tutorial.tapHighlighted',
    },
    {
      kind: 'act',
      text: 'arrows.tutorial.nowFree',
      target: { kind: 'item', id: B },
      expects: (move) => move === B,
      nudge: 'arrows.tutorial.tapHighlighted',
    },
    {
      kind: 'act',
      text: 'arrows.tutorial.rest',
      // Any arrow with a free way; blocked ones are refused (no more hearts lost).
      expects: (move, game) => isFree(game, move),
      nudge: 'arrows.tutorial.stillBlocked',
      doneWhen: (game) => game.removed.length === game.puzzle.arrows.length,
    },
    { kind: 'explain', text: 'arrows.tutorial.hint', target: { kind: 'control', id: 'hint' } },
  ],
}
