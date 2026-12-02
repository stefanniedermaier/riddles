/**
 * The Shapes tutorial (plan 28): a hand-made 6 × 6 board with five kinds. The first three
 * moves are guided – a match of three at the top, a match of four at the bottom (a rocket)
 * and a match that sets the rocket off – and their refills come from a fixed list, so the
 * board always looks the same. The practice moves after them use the engine's own refills
 * from a fixed seed: still the same every time.
 */
import type { Rng } from '@/core/rng'
import type { TutorialScript } from '@/core/tutorial'
import { isValidSwap } from './board'
import { playMove, type ShapesRun } from './modes'
import { resolveMove, type ResolveResult } from './resolve'
import { areAdjacent, type Board, type EngineContext, type Geometry, type Move } from './types'

const WIDTH = 6
const KINDS = 5
const GEO: Geometry = { width: WIDTH, height: WIDTH, mask: new Array<number>(WIDTH * WIDTH).fill(1) }

/** Kinds: R strawberry, O orange, Y lemon, G leaf, B flower. */
const KIND: Record<string, number> = { R: 0, O: 1, Y: 2, G: 3, B: 4 }
const START = ['OYRBOY', 'RRYOBG', 'BOBYRO', 'YBOGYB', 'OGGYBR', 'GGBGRY']

/** The refills of the guided moves, in the order the engine asks for them. */
const REFILLS = [3, 0, 1, 4, 3, 0, 2, 1, 0, 3, 4, 0]
/** The seed of the practice moves' refills. */
const PRACTICE_SEED = 2804

const cell = (row: number, col: number) => row * WIDTH + col

/** The guided moves: the piece on `a` goes to `b`. */
export const MOVES = {
  three: { a: cell(0, 2), b: cell(1, 2) },
  four: { a: cell(4, 2), b: cell(5, 2) },
  rocket: { a: cell(4, 3), b: cell(5, 3) },
} as const satisfies Record<string, Move>
const GUIDED = Object.keys(MOVES).length

/** Moves to practise after the guided ones. */
export const PRACTICE_MOVES = 3

export function tutorialStart(): ShapesRun {
  const board: Board = START.join('')
    .split('')
    .map((letter, i) => ({ id: i + 1, kind: KIND[letter]!, special: 'none' }))
  return { mode: 'zen', geo: GEO, board, score: 0, rngState: 0, nextId: board.length + 1, kinds: KINDS, movesMade: 0 }
}

/** An `Rng` that hands out `REFILLS` one after the other (`state` = the next index). */
function refillRng(start: number): Rng {
  let state = start
  const next = () => ((REFILLS[state++ % REFILLS.length]! + 0.5) / KINDS)
  const int = (max: number) => Math.floor(next() * max)
  return {
    next,
    int,
    range: (min, max) => min + int(max - min + 1),
    chance: (p) => next() < p,
    pick: (items) => items[int(items.length)]!,
    shuffle: (items) => {
      for (let i = items.length - 1; i > 0; i--) {
        const j = int(i + 1)
        ;[items[i], items[j]] = [items[j]!, items[i]!]
      }
      return items
    },
    getState: () => state,
  }
}

/**
 * Plays a swap in the tutorial: the guided moves with the fixed refills, the practice moves
 * with the engine's own (seeded) ones.
 */
export function tutorialMove(run: ShapesRun, a: number, b: number): { result: ResolveResult; run: ShapesRun } {
  if (run.movesMade >= GUIDED) {
    const outcome = playMove(run, a, b)
    return { result: outcome.result, run: outcome.run }
  }
  const ctx: EngineContext = { rng: refillRng(run.rngState), geo: run.geo, kinds: run.kinds, nextId: run.nextId }
  const result = resolveMove(run.board, a, b, ctx)
  if (!result.valid) return { result, run }
  const movesMade = run.movesMade + 1
  return {
    result,
    run: {
      ...run,
      board: result.board,
      score: run.score + result.summary.score,
      rngState: movesMade === GUIDED ? PRACTICE_SEED : ctx.rng.getState(),
      nextId: ctx.nextId,
      movesMade,
    },
  }
}

const isMove = (move: Move, expected: Move) =>
  (move.a === expected.a && move.b === expected.b) || (move.a === expected.b && move.b === expected.a)

const pair = (move: Move): number[] => [move.a, move.b]

export const SHAPES_TUTORIAL: TutorialScript<ShapesRun, Move> = {
  steps: [
    { kind: 'explain', text: 'shapes.tutorial.swap' },
    {
      kind: 'act',
      text: 'shapes.tutorial.three',
      target: { kind: 'cells', cells: pair(MOVES.three) },
      expects: (move) => isMove(move, MOVES.three),
      nudge: 'shapes.tutorial.marked',
    },
    {
      kind: 'act',
      text: 'shapes.tutorial.four',
      target: { kind: 'cells', cells: pair(MOVES.four) },
      expects: (move) => isMove(move, MOVES.four),
      nudge: 'shapes.tutorial.marked',
    },
    {
      kind: 'act',
      text: 'shapes.tutorial.rocket',
      target: { kind: 'cells', cells: pair(MOVES.rocket) },
      expects: (move) => isMove(move, MOVES.rocket),
      nudge: 'shapes.tutorial.marked',
    },
    { kind: 'explain', text: 'shapes.tutorial.specials' },
    {
      kind: 'act',
      text: 'shapes.tutorial.practice',
      expects: (move, run) => areAdjacent(move.a, move.b, run.geo) && isValidSwap(run.board, move.a, move.b, undefined, run.geo),
      nudge: 'shapes.tutorial.noMatch',
      doneWhen: (run) => run.movesMade >= GUIDED + PRACTICE_MOVES,
    },
    { kind: 'explain', text: 'shapes.tutorial.modes' },
  ],
}
