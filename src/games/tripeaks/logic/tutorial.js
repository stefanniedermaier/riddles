/**
 * The TriPeaks tutorial (plan 28): a stacked deal on the real layout (Easy, so ace and king
 * connect). The first steps play a guided chain on the left, then the stock, then an ace onto
 * a king; the rest is free play. The deal is stacked so that playing any card that fits (and
 * drawing only when none does) always wins; a move that would leave the game unwinnable is
 * refused in free play, so the player can never get stuck.
 *
 * ```
 *  row 0:   5♥        Q♣        J♠
 *  row 1:  9♦ 8♥    J♣ 10♣    7♦ 10♠
 *  row 2: A♠ Q♦ 5♠ K♣ 2♦ 4♣ 5♦ A♥ 8♠
 *  row 3: 6♥ 7♠ 8♦ 9♣ 4♠ Q♠ K♠ 3♦ 3♣ K♦      waste: 5♣
 *  stock (top first): K♥ 10♦ 6♦ 6♠ A♣ 7♣ 9♥ 2♣ 3♥ 8♣ 7♥ 2♥ Q♥ J♦ J♥ 4♦ A♦ 3♠ 6♣ 10♥ 2♠ 9♠ 4♥
 * ```
 */
import { solve } from '@/core/cards/solver';
import { rules } from './rules';
const SPADES = 0;
const HEARTS = 1;
const DIAMONDS = 2;
const CLUBS = 3;
/** Card id of a suit and rank (ace = 1). */
const card = (suit, rank) => suit * 13 + rank - 1;
const S = (rank) => card(SPADES, rank);
const H = (rank) => card(HEARTS, rank);
const D = (rank) => card(DIAMONDS, rank);
const C = (rank) => card(CLUBS, rank);
/** Peak positions of the guided steps. */
const FIRST = 18;
const CHAIN = [19, 20, 21];
const ACE = 9;
export function tutorialStart() {
    return {
        variant: 'easy',
        peaks: [
            H(5), C(12), S(11),
            D(9), H(8), C(11), C(10), D(7), S(10),
            S(1), D(12), S(5), C(13), D(2), C(4), D(5), H(1), S(8),
            H(6), S(7), D(8), C(9), S(4), S(12), S(13), D(3), C(3), D(13),
        ],
        removed: 0,
        // Top = last: K♥ is drawn first.
        s: [
            H(4), S(9), S(2), H(10), C(6), S(3), D(1), D(4), H(11), D(11), H(12), H(2), H(7), C(8), H(3), C(2), H(9), C(7),
            C(1), S(6), D(6), D(10), H(13),
        ],
        w: [C(5)],
        streak: 0,
    };
}
const isPlay = (move, i) => move.k === 'play' && move.i === i;
const peak = (i) => `p${i}`;
/** A legal move after which the game can still be won. */
function keepsWinnable(move, state) {
    const next = rules.apply(state, move)?.state;
    if (!next)
        return false;
    const result = solve(rules, next, 20_000);
    return result.moves !== null || result.exhausted;
}
export const TRIPEAKS_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'tripeaks.tutorial.goal', target: { kind: 'piles', ids: ['p0', 'p1', 'p2'] } },
        { kind: 'explain', text: 'tripeaks.tutorial.fits', target: { kind: 'piles', ids: ['w'] } },
        {
            kind: 'act',
            text: 'tripeaks.tutorial.play',
            target: { kind: 'piles', ids: [peak(FIRST), 'w'], moved: { pile: peak(FIRST), n: 1 } },
            expects: (move) => isPlay(move, FIRST),
            nudge: 'tripeaks.tutorial.followMarks',
        },
        {
            kind: 'act',
            text: 'tripeaks.tutorial.chain',
            target: { kind: 'piles', ids: [...CHAIN.map(peak), 'w'] },
            expects: (move) => move.k === 'play' && CHAIN.includes(move.i),
            nudge: 'tripeaks.tutorial.followMarks',
            doneWhen: (state) => CHAIN.every((i) => (state.removed & (1 << i)) !== 0),
        },
        { kind: 'explain', text: 'tripeaks.tutorial.uncovered', target: { kind: 'piles', ids: ['p9', 'p10', 'p11'] } },
        {
            kind: 'act',
            text: 'tripeaks.tutorial.draw',
            target: { kind: 'piles', ids: ['s'] },
            expects: (move) => move.k === 'draw',
            nudge: 'tripeaks.tutorial.tapStock',
        },
        {
            kind: 'act',
            text: 'tripeaks.tutorial.wrap',
            target: { kind: 'piles', ids: [peak(ACE), 'w'], moved: { pile: peak(ACE), n: 1 } },
            expects: (move) => isPlay(move, ACE),
            nudge: 'tripeaks.tutorial.followMarks',
        },
        { kind: 'explain', text: 'tripeaks.tutorial.end', target: { kind: 'piles', ids: ['p0', 'p1', 'p2', 's'] } },
        {
            kind: 'act',
            text: 'tripeaks.tutorial.finish',
            // Free play: every move that keeps the game winnable.
            expects: keepsWinnable,
            nudge: 'tripeaks.tutorial.stuckLater',
            doneWhen: (state) => rules.isWon(state),
        },
    ],
};
