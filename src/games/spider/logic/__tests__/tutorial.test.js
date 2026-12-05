import { describe, expect, it } from 'vitest';
import { idOf, isUp } from '@/core/cards/cards';
import { solve } from '@/core/cards/solver';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { DECKS, dropMove, rules, runLength, tapMove } from '../rules';
import { SPIDER_TUTORIAL, tutorialStart } from '../tutorial';
const deck = DECKS.suits2;
/** Every card of the start: the table, the stock and the 13 cards of each collected run. */
function allCards(state) {
    const collected = state.done.flatMap((king) => Array.from({ length: 13 }, (_, i) => king - i));
    return [...state.t.flat().map(idOf), ...state.s, ...collected];
}
function playMove(game, state, move) {
    const offer = offerMove(SPIDER_TUTORIAL, state, move, game);
    expect(offer.accept).toBe(true);
    const next = rules.apply(game, move).state;
    return { game: next, state: afterMove(SPIDER_TUTORIAL, offer.state, move, game, next) };
}
/** What a tap does in the tutorial view: the move the step expects from that card, else the usual tap. */
function tap(game, state, pile, at) {
    const step = currentStep(SPIDER_TUTORIAL, state);
    if (step?.kind === 'act') {
        for (const to of ['s', ...game.t.map((_, i) => `t${i}`)]) {
            const move = dropMove(game, pile, at, to);
            if (move && step.expects(move, game))
                return move;
        }
    }
    return tapMove(game, pile, at);
}
/** Plays the script through: the marked cards by drag or tap, the stock by a tap, the free part by the solver. */
function playThrough(input) {
    let game = tutorialStart();
    let state = startTutorial();
    for (let guard = 0; guard < 300 && !state.done; guard++) {
        const step = currentStep(SPIDER_TUTORIAL, state);
        if (step.kind === 'explain') {
            state = nextStep(SPIDER_TUTORIAL, state);
            continue;
        }
        if (step.kind !== 'act')
            throw new Error('Spider has no event steps');
        const target = step.target?.kind === 'piles' ? step.target : null;
        let move;
        if (target?.moved) {
            const from = target.moved.pile;
            const at = game.t[Number(from.slice(1))].length - target.moved.n;
            const to = target.ids.find((id) => id !== from);
            move = input === 'drag' ? dropMove(game, from, at, to) : tap(game, state, from, at);
        }
        else if (target?.ids[0] === 's') {
            move = tap(game, state, 's', 0);
        }
        else {
            move = solve(rules, game).moves?.[0] ?? null;
        }
        expect(move).not.toBeNull();
        ({ game, state } = playMove(game, state, move));
    }
    return { game, state };
}
describe('Spider tutorial', () => {
    it('starts from both decks with five runs collected, every column face up on top', () => {
        const start = tutorialStart();
        const cards = allCards(start);
        expect(cards).toHaveLength(104);
        expect(new Set(cards).size).toBe(104);
        // The collected runs are kings of their suit, and the stock holds exactly one deal.
        expect(start.done.every((king) => deck[king].rank === 13)).toBe(true);
        expect(start.s).toHaveLength(10);
        expect(start.t.every((pile) => pile.length > 0 && isUp(pile.at(-1)))).toBe(true);
        expect(solve(rules, start).moves).not.toBeNull();
    });
    it('cannot lift the mixed run, only its lower part', () => {
        let game = tutorialStart();
        game = rules.apply(game, { k: 'move', from: 't3', n: 1, to: 't2' }).state;
        expect(runLength(game, 2)).toBe(1);
        expect(rules.apply(game, { k: 'move', from: 't2', n: 3, to: 't6' })).toBeNull();
    });
    it.each(['drag', 'tap'])('can be played through by %s to a won game', (input) => {
        const { game, state } = playThrough(input);
        expect(state.done).toBe(true);
        expect(rules.isWon(game)).toBe(true);
    });
    it('completes the hearts on the guided ace and deals onto every column', () => {
        let game = tutorialStart();
        let state = startTutorial();
        let dealtOnto = [];
        let dealt = null;
        while (currentStep(SPIDER_TUTORIAL, state)?.text !== 'spider.tutorial.finish') {
            const step = currentStep(SPIDER_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(SPIDER_TUTORIAL, state);
                continue;
            }
            const target = step.target?.kind === 'piles' ? step.target : null;
            const move = target?.moved
                ? { k: 'move', from: target.moved.pile, n: target.moved.n, to: target.ids.find((id) => id !== target.moved.pile) }
                : { k: 'deal' };
            if (move.k === 'deal')
                dealtOnto = game.t.map((pile) => pile.length + 1);
            ({ game, state } = playMove(game, state, move));
            if (move.k === 'deal')
                dealt = game.t.map((pile) => pile.length);
        }
        expect(dealt).toEqual(dealtOnto);
        expect(game.done).toHaveLength(6);
        expect(game.s).toHaveLength(0);
    });
    it('refuses another move with a nudge', () => {
        let state = nextStep(SPIDER_TUTORIAL, startTutorial());
        // The 3 of hearts onto the 4 of hearts is legal, but the step asks for the 4 of spades.
        const move = { k: 'move', from: 't3', n: 1, to: 't1' };
        expect(rules.apply(tutorialStart(), move)).not.toBeNull();
        const offer = offerMove(SPIDER_TUTORIAL, state, move, tutorialStart());
        expect(offer.accept).toBe(false);
        state = offer.state;
        expect(state.nudge).toBe('spider.tutorial.followMarks');
        expect(offerMove(SPIDER_TUTORIAL, state, { k: 'deal' }, tutorialStart()).accept).toBe(false);
    });
});
