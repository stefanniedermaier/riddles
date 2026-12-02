/**
 * The Solitaire tutorial (plan 28): a short endgame – ace to nine of every suit are already on
 * the foundations, the 16 cards ten to king are left – and the steps that teach the rules.
 *
 * ```
 *  stock: Q♦ 10♦ J♦ Q♥ (top first)     foundations: A–9 of ♠ ♥ ♦ ♣
 *  t0 ▮J♣ ▮K♦ 10♥   t1 J♠   t2 ▮Q♣ 10♠   t3 K♣   t4 ▮K♥ 10♣   t5 ▮Q♠ J♥   t6 K♠
 * ```
 */
import { faceDown } from '@/core/cards/cards'
import type { TutorialScript } from '@/core/tutorial'
import { rules, type Move, type State } from './rules'

const SPADES = 0
const HEARTS = 1
const DIAMONDS = 2
const CLUBS = 3
/** Card id of a suit and rank (ace = 1). */
const card = (suit: number, rank: number): number => suit * 13 + rank - 1
const up = card
const down = (suit: number, rank: number): number => faceDown(card(suit, rank))

export function tutorialStart(): State {
  return {
    variant: 'draw1',
    t: [
      [down(CLUBS, 11), down(DIAMONDS, 13), up(HEARTS, 10)],
      [up(SPADES, 11)],
      [down(CLUBS, 12), up(SPADES, 10)],
      [up(CLUBS, 13)],
      [down(HEARTS, 13), up(CLUBS, 10)],
      [down(SPADES, 12), up(HEARTS, 11)],
      [up(SPADES, 13)],
    ],
    f: [SPADES, HEARTS, DIAMONDS, CLUBS].map((suit) => Array.from({ length: 9 }, (_, i) => card(suit, i + 1))),
    // Top = last: Q♦ is drawn first.
    s: [down(HEARTS, 12), down(DIAMONDS, 11), down(DIAMONDS, 10), down(DIAMONDS, 12)],
    w: [],
    recycles: 0,
  }
}

const isMove = (move: Move, from: string, n: number, to: string): boolean =>
  move.k === 'move' && move.from === from && move.n === n && move.to === to

export const SOLITAIRE_TUTORIAL: TutorialScript<State, Move> = {
  steps: [
    { kind: 'explain', text: 'solitaire.tutorial.goal', target: { kind: 'piles', ids: ['f0', 'f1', 'f2', 'f3'] } },
    {
      kind: 'act',
      text: 'solitaire.tutorial.build',
      target: { kind: 'piles', ids: ['t0', 't1'], moved: { pile: 't0', n: 1 } },
      expects: (move) => isMove(move, 't0', 1, 't1'),
      nudge: 'solitaire.tutorial.followMarks',
    },
    { kind: 'explain', text: 'solitaire.tutorial.turnedUp', target: { kind: 'piles', ids: ['t0'] } },
    {
      kind: 'act',
      text: 'solitaire.tutorial.foundation',
      target: { kind: 'piles', ids: ['t2', 'f0'], moved: { pile: 't2', n: 1 } },
      expects: (move) => isMove(move, 't2', 1, 'f0'),
      nudge: 'solitaire.tutorial.followMarks',
    },
    {
      kind: 'act',
      text: 'solitaire.tutorial.draw',
      target: { kind: 'piles', ids: ['s'] },
      expects: (move) => move.k === 'draw',
      nudge: 'solitaire.tutorial.tapStock',
    },
    {
      kind: 'act',
      text: 'solitaire.tutorial.waste',
      target: { kind: 'piles', ids: ['w', 't3'], moved: { pile: 'w', n: 1 } },
      expects: (move) => isMove(move, 'w', 1, 't3'),
      nudge: 'solitaire.tutorial.followMarks',
    },
    {
      kind: 'act',
      text: 'solitaire.tutorial.run',
      target: { kind: 'piles', ids: ['t1', 't3'], moved: { pile: 't1', n: 2 } },
      expects: (move) => isMove(move, 't1', 2, 't3'),
      nudge: 'solitaire.tutorial.followMarks',
    },
    {
      kind: 'act',
      text: 'solitaire.tutorial.king',
      target: { kind: 'piles', ids: ['t0', 't1'], moved: { pile: 't0', n: 1 } },
      expects: (move) => isMove(move, 't0', 1, 't1'),
      nudge: 'solitaire.tutorial.followMarks',
    },
    {
      kind: 'act',
      text: 'solitaire.tutorial.finish',
      // Free play: every legal move.
      expects: (move, state) => rules.apply(state, move) !== null,
      doneWhen: (state) => rules.isWon(state),
    },
    { kind: 'explain', text: 'solitaire.tutorial.tools' },
  ],
}
