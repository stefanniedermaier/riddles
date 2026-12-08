/**
 * The Crates tutorial (plan 29 §10, plan 28): one small room, two crates.
 *
 * ```
 *   ########
 *   #      #     1  walk right to the crate
 *   #@ $.  #     2  push it onto the platform – its lantern lights up
 *   #      #     3  step away: crates are never pulled
 *   # $   .#     4  push the lower crate left into the corner – stuck for good …
 *   ########     5  … and take that push back with Undo push; then finish the room
 * ```
 */
import type { TutorialScript } from '@/core/tutorial'
import { parseRoom } from './room'
import { isWon, move, replay, undoPushLength } from './rules'
import type { Dir, MoveLetter, Position, Room } from './types'

export const TUTORIAL_ROOM: Room = parseRoom(`
########
#      #
#@ $.  #
#      #
# $   .#
########
`)

const cell = (col: number, row: number) => row * TUTORIAL_ROOM.cols + col

/** Places the steps point at. */
export const TUTORIAL_CELLS = {
  nextToCrate: cell(2, 2),
  firstCrate: cell(3, 2),
  platform: cell(4, 2),
  lowerCrate: cell(2, 4),
  corner: cell(1, 4),
  lastPlatform: cell(6, 4),
} as const

export interface TutorialGame {
  moves: string
}

export const tutorialStart = (): TutorialGame => ({ moves: '' })

export const positionOf = (game: TutorialGame): Position => replay(TUTORIAL_ROOM, game.moves)!

/** A move: a step or push (LURD letter), Undo or Undo push. */
export type TutorialMove = MoveLetter | 'undo' | 'undoPush'

/** Applies a move the rules allow; the same game if it is not possible. */
export function applyTutorialMove(game: TutorialGame, m: TutorialMove): TutorialGame {
  if (m === 'undo') return { moves: game.moves.slice(0, -1) }
  if (m === 'undoPush') return { moves: game.moves.slice(0, undoPushLength(game.moves)) }
  const done = move(TUTORIAL_ROOM, positionOf(game), m.toLowerCase() as Dir)
  return done && done.letter === m ? { moves: game.moves + m } : game
}

/** Whether a letter is what the rules make of that direction here. */
const legal = (m: TutorialMove, game: TutorialGame): boolean =>
  m !== 'undo' && m !== 'undoPush' && move(TUTORIAL_ROOM, positionOf(game), m.toLowerCase() as Dir)?.letter === m

const isStep = (m: TutorialMove): boolean => m === 'l' || m === 'u' || m === 'r' || m === 'd'

const { nextToCrate, lowerCrate, corner } = TUTORIAL_CELLS

export const CRATES_TUTORIAL: TutorialScript<TutorialGame, TutorialMove> = {
  steps: [
    { kind: 'explain', text: 'crates.tutorial.goal', target: { kind: 'cells', cells: [TUTORIAL_CELLS.firstCrate, TUTORIAL_CELLS.platform] } },
    {
      kind: 'act',
      text: 'crates.tutorial.walk',
      target: { kind: 'cells', cells: [nextToCrate] },
      expects: (m) => m === 'r',
      nudge: 'crates.tutorial.walk',
    },
    {
      kind: 'act',
      text: 'crates.tutorial.push',
      target: { kind: 'cells', cells: [TUTORIAL_CELLS.platform] },
      expects: (m) => m === 'R',
      nudge: 'crates.tutorial.push',
    },
    {
      kind: 'act',
      text: 'crates.tutorial.noPull',
      expects: (m, game) => m === 'l' && legal(m, game),
      nudge: 'crates.tutorial.noPull',
    },
    {
      kind: 'act',
      text: 'crates.tutorial.corner',
      target: { kind: 'cells', cells: [lowerCrate, corner] },
      // Walking is free; the one push asked for moves the lower crate into the corner.
      expects: (m, game) => m === 'L' && legal(m, game) && positionOf(game).player === lowerCrate + 1,
      allows: (m, game) => isStep(m) && legal(m, game),
      nudge: 'crates.tutorial.corner',
    },
    {
      kind: 'act',
      text: 'crates.tutorial.undoPush',
      target: { kind: 'control', id: 'undoPush' },
      expects: (m) => m === 'undoPush',
      nudge: 'crates.tutorial.undoPush',
    },
    {
      kind: 'act',
      text: 'crates.tutorial.order',
      target: { kind: 'control', id: 'toolbar' },
      expects: (m, game) => legal(m, game),
      allows: (m, game) => (m === 'undo' || m === 'undoPush') && game.moves.length > 0,
      nudge: 'crates.tutorial.blocked',
      doneWhen: (game) => isWon(TUTORIAL_ROOM, positionOf(game).crates),
    },
    { kind: 'explain', text: 'crates.tutorial.done' },
  ],
}
