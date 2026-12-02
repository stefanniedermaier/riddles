/**
 * The Code Breaker tutorial (plan 28): a fixed code on the Easy board (4 pegs, 6 colours, no
 * colour twice) and the steps that teach the dots.
 *
 * The guesses are the player's own, so no step asks for a particular code: the first guess may
 * be anything, every later one has to fit the dots so far (the Hint fills one in), and after
 * `REVEAL_AFTER` guesses the code is shown – the tutorial always comes to an end. A guess that
 * hits the code early jumps to the last step (`finishIfSolved`).
 */
import type { TutorialScript, TutorialState } from '@/core/tutorial'
import { isConsistent, isValidGuess, score } from './logic'
import { PARAMS, type CodePuzzle } from './types'

/** Red circle, yellow diamond, blue square, orange star. */
export const TUTORIAL_PUZZLE: CodePuzzle = { seed: 0, difficulty: 'easy', code: [0, 3, 1, 4] }

/** After this many guesses without the code, the tutorial shows it. */
export const REVEAL_AFTER = 6

export interface TutorialGame {
  puzzle: CodePuzzle
  /** Submitted guesses, oldest first. */
  guesses: number[][]
}

export const tutorialStart = (): TutorialGame => ({ puzzle: TUTORIAL_PUZZLE, guesses: [] })

/** A move is a submitted guess (entering the colours is only the row being filled). */
export type TutorialMove = number[]

export const isCracked = (game: TutorialGame): boolean => {
  const last = game.guesses.at(-1)
  return !!last && score(game.puzzle.code, last).exact === PARAMS[game.puzzle.difficulty].positions
}

/** Is the code shown? Once cracked, or after `REVEAL_AFTER` guesses. */
export const isRevealed = (game: TutorialGame): boolean => isCracked(game) || game.guesses.length >= REVEAL_AFTER

const fits = (move: TutorialMove, game: TutorialGame): boolean =>
  isValidGuess(move, game.puzzle.difficulty) && isConsistent(move, game.guesses, game.puzzle.code)

export const CODEBREAKER_TUTORIAL: TutorialScript<TutorialGame, TutorialMove> = {
  steps: [
    { kind: 'explain', text: 'codebreaker.tutorial.secret', target: { kind: 'control', id: 'secret' } },
    {
      kind: 'act',
      text: 'codebreaker.tutorial.firstGuess',
      target: { kind: 'control', id: 'entry' },
      expects: (move, game) => isValidGuess(move, game.puzzle.difficulty),
    },
    // The view fills in the dots of the first row ({exact}, {partial}).
    { kind: 'explain', text: 'codebreaker.tutorial.dots', target: { kind: 'item', id: 0 } },
    { kind: 'explain', text: 'codebreaker.tutorial.possible', target: { kind: 'control', id: 'possible' } },
    {
      kind: 'act',
      text: 'codebreaker.tutorial.useDots',
      target: { kind: 'control', id: 'entry' },
      expects: fits,
      nudge: 'codebreaker.tutorial.contradicts',
    },
    {
      kind: 'act',
      text: 'codebreaker.tutorial.crack',
      target: { kind: 'control', id: 'hint' },
      expects: fits,
      nudge: 'codebreaker.tutorial.contradicts',
      doneWhen: isCracked,
    },
    { kind: 'explain', text: 'codebreaker.tutorial.done' },
  ],
}

/** A cracked code skips the steps that would ask for more guesses: on to the last one. */
export function finishIfSolved(state: TutorialState, game: TutorialGame): TutorialState {
  const last = CODEBREAKER_TUTORIAL.steps.length - 1
  return isCracked(game) && !state.done && state.index < last ? { ...state, index: last, nudge: null } : state
}
