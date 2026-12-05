/**
 * The Solitaire tutorial (plan 28): a short endgame – ace to nine of every suit are already on
 * the foundations, the 16 cards ten to king are left – and the steps that teach the rules.
 *
 * ```
 *  stock: Q♦ 10♦ J♦ Q♥ (top first)     foundations: A–9 of ♠ ♥ ♦ ♣
 *  t0 ▮J♣ ▮K♦ 10♥   t1 J♠   t2 ▮Q♣ 10♠   t3 K♣   t4 ▮K♥ 10♣   t5 ▮Q♠ J♥   t6 K♠
 * ```
 */
import { faceDown } from '@/core/cards/cards';
import { freePlayStep, moveStep } from '@/core/cards/tutorial';
import { rules } from './rules';
const SPADES = 0;
const HEARTS = 1;
const DIAMONDS = 2;
const CLUBS = 3;
/** Card id of a suit and rank (ace = 1). */
const card = (suit, rank) => suit * 13 + rank - 1;
const up = card;
const down = (suit, rank) => faceDown(card(suit, rank));
export function tutorialStart() {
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
    };
}
export const SOLITAIRE_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'solitaire.tutorial.goal', target: { kind: 'piles', ids: ['f0', 'f1', 'f2', 'f3'] } },
        moveStep('solitaire.tutorial.build', ['t0', 1, 't1'], 'solitaire.tutorial.followMarks'),
        { kind: 'explain', text: 'solitaire.tutorial.turnedUp', target: { kind: 'piles', ids: ['t0'] } },
        moveStep('solitaire.tutorial.foundation', ['t2', 1, 'f0'], 'solitaire.tutorial.followMarks'),
        {
            kind: 'act',
            text: 'solitaire.tutorial.draw',
            target: { kind: 'piles', ids: ['s'] },
            expects: (move) => move.k === 'draw',
            nudge: 'solitaire.tutorial.tapStock',
        },
        moveStep('solitaire.tutorial.waste', ['w', 1, 't3'], 'solitaire.tutorial.followMarks'),
        moveStep('solitaire.tutorial.run', ['t1', 2, 't3'], 'solitaire.tutorial.followMarks'),
        moveStep('solitaire.tutorial.king', ['t0', 1, 't1'], 'solitaire.tutorial.followMarks'),
        freePlayStep('solitaire.tutorial.finish', rules),
        { kind: 'explain', text: 'solitaire.tutorial.tools' },
    ],
};
