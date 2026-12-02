/**
 * The Spider tutorial (plan 28): an endgame on the two-suit deck – five runs are already
 * collected; one run of hearts and two of spades are left – and the steps that teach the rules.
 * Two suits, because with one suit every run would move as a whole.
 *
 * ```
 *  done: 5 runs                                 stock: one deal (♥2 onto t0 … ♥A onto t9)
 *  t0 ♥K ♥Q ♥J ♥10 ♥9 ♥8 ♥7   t1 ▮ ♥6 ♥5 ♥4   t2 ▮ ♠5 ♠4   t3 ▮ ♥3   t4 ▮ ♠K ♠Q
 *  t5 ▮ ♠8                    t6 ▮ ♠J         t7 ▮ ♠10     t8 ▮ ♠7   t9 ▮ ♠9
 * ```
 */
import { faceDown } from '@/core/cards/cards'
import type { TutorialScript } from '@/core/tutorial'
import { rules, type Move, type State } from './rules'

const SPADES = 0
const HEARTS = 1
/** Card id in the two-suit deck: blocks of 13 alternate spades and hearts, `copy` 0–3 picks one. */
const card = (suit: number, rank: number, copy: number): number => (copy * 2 + suit) * 13 + rank - 1
/** The hearts left on the table (copy 3) and the two sets of spades (copies 2 and 3). */
const h = (rank: number): number => card(HEARTS, rank, 3)
const a = (rank: number): number => card(SPADES, rank, 2)
const b = (rank: number): number => card(SPADES, rank, 3)

export function tutorialStart(): State {
  return {
    variant: 'suits2',
    t: [
      [h(13), h(12), h(11), h(10), h(9), h(8), h(7)],
      [faceDown(a(13)), h(6), h(5), h(4)],
      [faceDown(a(12)), a(5), a(4)],
      [faceDown(b(11)), h(3)],
      [faceDown(a(6)), b(13), b(12)],
      [faceDown(a(3)), b(8)],
      [faceDown(b(9)), a(11)],
      [faceDown(b(2)), a(10)],
      [faceDown(a(1)), a(7)],
      [faceDown(b(5)), a(9)],
    ],
    // Dealt from the end: the last card goes onto t0, the first onto t9.
    s: [h(1), b(1), b(6), b(4), b(7), a(2), b(10), b(3), a(8), h(2)],
    // The kings of the five collected runs.
    done: [card(SPADES, 13, 0), card(HEARTS, 13, 0), card(SPADES, 13, 1), card(HEARTS, 13, 1), card(HEARTS, 13, 2)],
  }
}

const isMove = (move: Move, from: string, n: number, to: string): boolean =>
  move.k === 'move' && move.from === from && move.n === n && move.to === to

export const SPIDER_TUTORIAL: TutorialScript<State, Move> = {
  steps: [
    { kind: 'explain', text: 'spider.tutorial.goal', target: { kind: 'piles', ids: ['f0'] } },
    {
      kind: 'act',
      text: 'spider.tutorial.anySuit',
      target: { kind: 'piles', ids: ['t3', 't2'], moved: { pile: 't3', n: 1 } },
      expects: (move) => isMove(move, 't3', 1, 't2'),
      nudge: 'spider.tutorial.followMarks',
    },
    {
      kind: 'act',
      text: 'spider.tutorial.run',
      target: { kind: 'piles', ids: ['t1', 't0'], moved: { pile: 't1', n: 3 } },
      expects: (move) => isMove(move, 't1', 3, 't0'),
      nudge: 'spider.tutorial.followMarks',
    },
    { kind: 'explain', text: 'spider.tutorial.mixed', target: { kind: 'piles', ids: ['t2'] } },
    {
      kind: 'act',
      text: 'spider.tutorial.liftPart',
      target: { kind: 'piles', ids: ['t2', 't0'], moved: { pile: 't2', n: 1 } },
      expects: (move) => isMove(move, 't2', 1, 't0'),
      nudge: 'spider.tutorial.followMarks',
    },
    {
      kind: 'act',
      text: 'spider.tutorial.deal',
      target: { kind: 'piles', ids: ['s'] },
      expects: (move) => move.k === 'deal',
      nudge: 'spider.tutorial.tapStock',
    },
    {
      kind: 'act',
      text: 'spider.tutorial.complete',
      target: { kind: 'piles', ids: ['t9', 't0'], moved: { pile: 't9', n: 1 } },
      expects: (move) => isMove(move, 't9', 1, 't0'),
      nudge: 'spider.tutorial.followMarks',
    },
    {
      kind: 'act',
      text: 'spider.tutorial.finish',
      // Free play: every legal move.
      expects: (move, state) => rules.apply(state, move) !== null,
      doneWhen: (state) => rules.isWon(state),
    },
    { kind: 'explain', text: 'spider.tutorial.tools' },
  ],
}
