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
import { freePlayStep, moveStep } from '@/core/cards/tutorial';
import { rules } from './rules';
const SPADES = 0;
const HEARTS = 1;
const DIAMONDS = 2;
const CLUBS = 3;
/** Card id of a suit and rank (ace = 1). */
const card = (suit, rank) => suit * 13 + rank - 1;
export function tutorialStart() {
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
    };
}
export const FREECELL_TUTORIAL = {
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
        moveStep('freecell.tutorial.foundation', ['t0', 1, 'f1'], 'freecell.tutorial.followMarks'),
        moveStep('freecell.tutorial.build', ['t4', 1, 't3'], 'freecell.tutorial.followMarks'),
        {
            kind: 'explain',
            text: 'freecell.tutorial.capacity',
            target: { kind: 'piles', ids: ['c1', 'c2', 'c3', 't0'] },
        },
        moveStep('freecell.tutorial.group', ['t2', 3, 't0'], 'freecell.tutorial.followRun'),
        freePlayStep('freecell.tutorial.finish', rules),
        { kind: 'explain', text: 'freecell.tutorial.tools' },
    ],
};
