import { beforeEach, describe, expect, it } from 'vitest';
import { afterMove, currentStep, isTutorialDone, markTutorialDone, nextStep, offerMove, reportEvent, startTutorial, } from '../tutorial';
const key = (k) => k;
const script = {
    steps: [
        { kind: 'explain', text: key('a') },
        { kind: 'act', text: key('b'), expects: (move) => move === 1, allows: (move) => move === 0, nudge: key('b.nudge') },
        { kind: 'act', text: key('c'), expects: (move) => move === 2, doneWhen: (state) => state >= 5 },
        { kind: 'event', text: key('d'), until: (event) => event === 'boom' },
    ],
};
describe('tutorial engine', () => {
    it('goes through explanation, action, multi-move and event steps', () => {
        let state = startTutorial();
        let game = 0;
        expect(currentStep(script, state)?.kind).toBe('explain');
        // No move is accepted on an explanation step; Next moves on.
        expect(offerMove(script, state, 1, game).accept).toBe(false);
        state = nextStep(script, state);
        expect(currentStep(script, state)?.text).toBe('b');
        // A wrong move is refused with the nudge, an allowed one is accepted but does not count.
        let offer = offerMove(script, state, 7, game);
        expect(offer).toEqual({ accept: false, state: { ...state, nudge: 'b.nudge' } });
        state = offer.state;
        offer = offerMove(script, state, 0, game);
        expect(offer.accept).toBe(true);
        expect(offer.state.nudge).toBeNull();
        state = afterMove(script, offer.state, 0, game, game);
        expect(state.index).toBe(1);
        // The expected move finishes the step (with a word of praise).
        state = offerMove(script, state, 1, game).state;
        state = afterMove(script, state, 1, game, (game += 1));
        expect(state).toEqual({ index: 2, nudge: null, praised: true, done: false });
        // Next does nothing on an action step.
        expect(nextStep(script, state)).toBe(state);
        // Several moves until the state is reached.
        for (const expected of [2, 2]) {
            const before = game;
            game += expected;
            state = afterMove(script, offerMove(script, state, expected, before).state, expected, before, game);
        }
        expect(game).toBe(5);
        expect(state.index).toBe(3);
        // Events: others are ignored, the expected one finishes the tutorial.
        expect(reportEvent(script, state, 'other')).toBe(state);
        state = reportEvent(script, state, 'boom');
        expect(state.done).toBe(true);
        expect(currentStep(script, state)).toBeNull();
        expect(offerMove(script, state, 1, game).accept).toBe(false);
    });
});
describe('finished tutorials', () => {
    beforeEach(() => localStorage.clear());
    it('remembers the games whose tutorial was done or skipped', () => {
        expect(isTutorialDone('arrows')).toBe(false);
        markTutorialDone('arrows');
        markTutorialDone('arrows');
        expect(isTutorialDone('arrows')).toBe(true);
        expect(isTutorialDone('spider')).toBe(false);
        expect(JSON.parse(localStorage.getItem('riddles:tutorial:done'))).toEqual(['arrows']);
    });
});
