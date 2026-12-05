import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { consistentGuess, isConsistent } from '../logic';
import { CODEBREAKER_TUTORIAL, finishIfSolved, isCracked, isRevealed, REVEAL_AFTER, TUTORIAL_PUZZLE, tutorialStart, } from '../tutorial';
import { isCodePuzzle } from '../types';
/** Offers a guess and, when accepted, submits it (as the view does). */
function guess(state, game, move) {
    const offer = offerMove(CODEBREAKER_TUTORIAL, state, move, game);
    if (!offer.accept)
        return { accept: false, state: offer.state, game };
    const next = { ...game, guesses: [...game.guesses, move] };
    return { accept: true, state: finishIfSolved(afterMove(CODEBREAKER_TUTORIAL, offer.state, move, game, next), next), game: next };
}
/**
 * Plays the tutorial: `first` is the first guess, later guesses come from `pick` (the player)
 * – or, once the tutorial shows the code, the code itself. Wrong guesses are tried and must be
 * refused with the nudge.
 */
function playThrough(first, pick) {
    let game = tutorialStart();
    let state = startTutorial();
    const refusals = [];
    for (let n = 0; n < 50 && !state.done; n++) {
        const step = currentStep(CODEBREAKER_TUTORIAL, state);
        if (step.kind === 'explain') {
            state = nextStep(CODEBREAKER_TUTORIAL, state);
            continue;
        }
        if (step.kind !== 'act')
            throw new Error('Code Breaker has no event steps');
        if (game.guesses.length > 0) {
            // A code that contradicts the dots so far is refused with the nudge, nothing changes.
            const wrong = [[0, 1, 2, 3], [5, 4, 3, 2], [2, 0, 5, 1]].find((code) => !isConsistent(code, game.guesses, game.puzzle.code));
            if (wrong)
                refusals.push({ refused: guess(state, game, wrong), nudge: step.nudge, game });
        }
        const move = game.guesses.length === 0 ? first : isRevealed(game) ? [...game.puzzle.code] : pick(game, n);
        const result = guess(state, game, move);
        expect(result.accept).toBe(true);
        state = result.state;
        game = result.game;
    }
    for (const { refused, nudge, game } of refusals)
        expect(refused).toMatchObject({ accept: false, state: { nudge }, game });
    return { state, game, refusals: refusals.length };
}
describe('Code Breaker tutorial', () => {
    it('has a valid code', () => {
        expect(isCodePuzzle(TUTORIAL_PUZZLE)).toBe(true);
    });
    it.each([
        ['two rings', [2, 5, 0, 3]],
        ['two filled dots', [0, 2, 5, 4]],
        ['a dot and a ring', [0, 1, 2, 5]],
        ['four rings', [4, 1, 3, 0]],
    ])('ends cracked after a first guess with %s, then fitting guesses', (_, first) => {
        for (const seed of [1, 2, 3]) {
            const { state, game } = playThrough(first, (g, n) => consistentGuess(g.puzzle, g.guesses, seed * 100 + n));
            expect(state.done).toBe(true);
            expect(isCracked(game)).toBe(true);
            expect(game.guesses.length).toBeLessThanOrEqual(REVEAL_AFTER + 1);
        }
    });
    it('shows the code after a few guesses, so a slow player always finishes', () => {
        // The player keeps guessing codes that fit but are not the secret, as long as there are any.
        const { state, game, refusals } = playThrough([1, 2, 5, 0], (g) => {
            const code = g.puzzle.code;
            for (let seed = 0; seed < 50; seed++) {
                const candidate = consistentGuess(g.puzzle, g.guesses, seed);
                if (candidate.join() !== code.join())
                    return candidate;
            }
            return [...code];
        });
        expect(state.done).toBe(true);
        expect(isCracked(game)).toBe(true);
        expect(refusals).toBeGreaterThan(0);
    });
    it('jumps to the last step when the very first guess cracks the code', () => {
        const { state, game } = playThrough([...TUTORIAL_PUZZLE.code], () => {
            throw new Error('no second guess needed');
        });
        expect(state.done).toBe(true);
        expect(game.guesses).toHaveLength(1);
    });
    it('stops at the last explanation after cracking', () => {
        const { state } = guess(nextStep(CODEBREAKER_TUTORIAL, startTutorial()), tutorialStart(), [...TUTORIAL_PUZZLE.code]);
        expect(state.index).toBe(CODEBREAKER_TUTORIAL.steps.length - 1);
        expect(currentStep(CODEBREAKER_TUTORIAL, state)?.kind).toBe('explain');
    });
});
