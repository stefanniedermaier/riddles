/**
 * The FreeCell tutorial (plan 28): a short endgame – ace to nine of every suit are already on
 * the foundations, the 16 cards ten to king are left, all face up – and the steps that teach
 * the free cells, the foundations, building down and how many cards move at once.
 *
 * ```
 *  free cells: – – – –                 foundations: A–9 of ♠ ♥ ♦ ♣
 *  t0 10♥ K♠   t1 K♦   t2 10♠ K♥ Q♣ J♦   t3 Q♥   t4 10♦ J♠   t5 K♣ Q♦   t6 Q♠ J♥   t7 J♣ 10♣
 * ```
 *
 * The columns stay out of order (`autoFinish` stays off) until the group move of step 6.
 */
import type { TutorialScript } from '@/core/tutorial'
import { rules, type Move, type State } from './rules'

const SPADES = 0
const HEARTS = 1
const DIAMONDS = 2
const CLUBS = 3
/** Card id of a suit and rank (ace = 1). */
const card = (suit: number, rank: number): number => suit * 13 + rank - 1

export function tutorialStart(): State {
  return {
    variant: 'cells4',
    t: [
      [card(HEARTS, 10), card(SPADES, 13)],
      [card(DIAMONDS, 13)],
      [card(SPADES, 10), card(HEARTS, 13), card(CLUBS, 12), card(DIAMONDS, 11)],
      [card(HEARTS, 12)],
      [card(DIAMONDS, 10), card(SPADES, 11)],
      [card(CLUBS, 13), card(DIAMONDS, 12)],
      [card(SPADES, 12), card(HEARTS, 11)],
      [card(CLUBS, 11), card(CLUBS, 10)],
    ],
    c: [-1, -1, -1, -1],
    f: [SPADES, HEARTS, DIAMONDS, CLUBS].map((suit) => Array.from({ length: 9 }, (_, i) => card(suit, i + 1))),
  }
}

const isMove = (move: Move, from: string, n: number, to: string): boolean =>
  move.from === from && move.n === n && move.to === to

export const FREECELL_TUTORIAL: TutorialScript<State, Move> = {
  steps: [
    {
      kind: 'explain',
      text: 'freecell.tutorial.goal',
      target: { kind: 'piles', ids: ['c0', 'c1', 'c2', 'c3', 'f0', 'f1', 'f2', 'f3'] },
    },
    {
      kind: 'act',
      text: 'freecell.tutorial.cell',
      target: { kind: 'piles', ids: ['t0', 'c0'], moved: { pile: 't0', n: 1 } },
      // Any free cell will do.
      expects: (move) => move.from === 't0' && move.n === 1 && move.to[0] === 'c',
      nudge: 'freecell.tutorial.followMarks',
    },
    {
      kind: 'act',
      text: 'freecell.tutorial.foundation',
      target: { kind: 'piles', ids: ['t0', 'f1'], moved: { pile: 't0', n: 1 } },
      expects: (move) => isMove(move, 't0', 1, 'f1'),
      nudge: 'freecell.tutorial.followMarks',
    },
    {
      kind: 'act',
      text: 'freecell.tutorial.build',
      target: { kind: 'piles', ids: ['t4', 't3'], moved: { pile: 't4', n: 1 } },
      expects: (move) => isMove(move, 't4', 1, 't3'),
      nudge: 'freecell.tutorial.followMarks',
    },
    {
      kind: 'explain',
      text: 'freecell.tutorial.capacity',
      target: { kind: 'piles', ids: ['c1', 'c2', 'c3', 't0'] },
    },
    {
      kind: 'act',
      text: 'freecell.tutorial.group',
      target: { kind: 'piles', ids: ['t2', 't0'], moved: { pile: 't2', n: 3 } },
      expects: (move) => isMove(move, 't2', 3, 't0'),
      nudge: 'freecell.tutorial.followRun',
    },
    {
      kind: 'act',
      text: 'freecell.tutorial.finish',
      // Free play: every legal move.
      expects: (move, state) => rules.apply(state, move) !== null,
      doneWhen: (state) => rules.isWon(state),
    },
    { kind: 'explain', text: 'freecell.tutorial.tools' },
  ],
}
