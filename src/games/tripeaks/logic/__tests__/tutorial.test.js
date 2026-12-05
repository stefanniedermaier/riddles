import { describe, expect, it } from 'vitest';
import { solve } from '@/core/cards/solver';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { tripeaks } from '../../game';
import { POSITIONS, apply, isFree, isStuck, rules } from '../rules';
import { TRIPEAKS_TUTORIAL, tutorialStart } from '../tutorial';
const script = TRIPEAKS_TUTORIAL;
function playMove(game, state, move) {
    expect(rules.isMove(move)).toBe(true);
    const offer = offerMove(script, state, move, game);
    expect(offer.accept).toBe(true);
    const next = rules.apply(game, move).state;
    return { game: next, state: afterMove(script, offer.state, move, game, next) };
}
/** The moves the guided steps ask for: a drag (or a tap) of a marked card, the stock, then a solver. */
function guidedMove(game, state, byTap) {
    const step = currentStep(script, state);
    if (step?.kind !== 'act')
        throw new Error('not an act step');
    const target = step.target?.kind === 'piles' ? step.target : null;
    if (target?.ids[0] === 's')
        return tripeaks.tapMove(game, 's', 0);
    // The first marked peak card that is free.
    const pile = target?.ids.find((id) => id[0] === 'p' && isFree(game, Number(id.slice(1))));
    if (pile)
        return byTap ? tripeaks.tapMove(game, pile, 0) : tripeaks.dropMove(game, pile, 0, 'w');
    return solve(rules, game).moves?.[0] ?? null;
}
/** Plays the script up to its free-play step (the last one). */
function upToFreePlay() {
    let game = tutorialStart();
    let state = startTutorial();
    while (state.index < script.steps.length - 1) {
        if (currentStep(script, state).kind === 'explain')
            state = nextStep(script, state);
        else
            ({ game, state } = playMove(game, state, guidedMove(game, state, false)));
    }
    return { game, state };
}
const key = (state) => `${state.removed}#${state.s.length}#${state.w.at(-1)}`;
describe('TriPeaks tutorial', () => {
    it('starts from a whole deck on the real layout, and the deal can be won', () => {
        const start = tutorialStart();
        expect(start.variant).toBe(rules.variants[0]);
        expect(start.peaks).toHaveLength(POSITIONS.length);
        expect(start.w).toHaveLength(1);
        expect(start.s).toHaveLength(23);
        expect(new Set([...start.peaks, ...start.s, ...start.w]).size).toBe(52);
        expect([...start.peaks, ...start.s, ...start.w].every((id) => Number.isInteger(id) && id >= 0 && id < 52)).toBe(true);
        expect(start.removed).toBe(0);
        expect(solve(rules, start).moves).not.toBeNull();
    });
    for (const byTap of [false, true]) {
        it(`can be played through to the win (${byTap ? 'tap' : 'drag'})`, () => {
            let game = tutorialStart();
            let state = startTutorial();
            for (let guard = 0; guard < 200 && !state.done; guard++) {
                const step = currentStep(script, state);
                if (step.kind === 'explain') {
                    state = nextStep(script, state);
                    continue;
                }
                const move = guidedMove(game, state, byTap);
                expect(move).not.toBeNull();
                ({ game, state } = playMove(game, state, move));
            }
            expect(state.done).toBe(true);
            expect(rules.isWon(game)).toBe(true);
        });
    }
    it('needs the stock when the chain ends: no open card fits the 9', () => {
        let game = tutorialStart();
        let state = startTutorial();
        while (currentStep(script, state).text !== 'tripeaks.tutorial.draw') {
            if (currentStep(script, state).kind === 'explain')
                state = nextStep(script, state);
            else
                ({ game, state } = playMove(game, state, guidedMove(game, state, false)));
        }
        expect(POSITIONS.some((_, i) => apply(game, { k: 'play', i }))).toBe(false);
    });
    it('in free play, every order that draws only when stuck wins', () => {
        const { game } = upToFreePlay();
        const seen = new Set();
        const walk = (state) => {
            if (rules.isWon(state) || seen.has(key(state)))
                return;
            seen.add(key(state));
            expect(isStuck(state)).toBe(false);
            const plays = POSITIONS.flatMap((_, i) => apply(state, { k: 'play', i })?.state ?? []);
            for (const next of plays.length ? plays : [apply(state, { k: 'draw' }).state])
                walk(next);
        };
        walk(game);
    });
    it('refuses a move that would leave free play unwinnable', () => {
        let { game, state } = upToFreePlay();
        // Drawing the whole stock early runs out of cards at some point.
        let refused = null;
        for (let guard = 0; guard < 30 && !refused; guard++) {
            const offer = offerMove(script, state, { k: 'draw' }, game);
            if (offer.accept)
                ({ game, state } = playMove(game, state, { k: 'draw' }));
            else
                refused = offer.state;
        }
        expect(refused?.nudge).toBe('tripeaks.tutorial.stuckLater');
    });
    it('refuses another move with a nudge', () => {
        let state = nextStep(script, nextStep(script, startTutorial()));
        // The 4 of spades fits the 5 as well, but the step asks for the 6.
        const offer = offerMove(script, state, { k: 'play', i: 22 }, tutorialStart());
        expect(offer.accept).toBe(false);
        state = offer.state;
        expect(state.nudge).toBe('tripeaks.tutorial.followMarks');
        expect(offerMove(script, state, { k: 'draw' }, tutorialStart()).accept).toBe(false);
    });
});
