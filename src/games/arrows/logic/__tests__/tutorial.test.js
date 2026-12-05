import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { dependencyDepth, freeArrows, parallelNeighbours, solveOrder } from '../analysis';
import { tapArrow } from '../rules';
import { ARROWS_TUTORIAL, TUTORIAL_ARROWS, TUTORIAL_PUZZLE, tutorialStart } from '../tutorial';
import { isArrowsPuzzle, LIVES } from '../types';
describe('Arrows tutorial', () => {
    it('is a valid, solvable, fully covered board', () => {
        expect(isArrowsPuzzle(TUTORIAL_PUZZLE)).toBe(true);
        expect(solveOrder(TUTORIAL_PUZZLE)).toHaveLength(TUTORIAL_PUZZLE.arrows.length);
        expect(dependencyDepth(TUTORIAL_PUZZLE)).toBe(TUTORIAL_PUZZLE.depth);
        const cells = TUTORIAL_PUZZLE.arrows.flatMap((arrow) => arrow.cells);
        expect(new Set(cells).size).toBe(25);
        // A is free from the start, B is blocked by C.
        expect(freeArrows(TUTORIAL_PUZZLE)).toContain(TUTORIAL_ARROWS.A);
        expect(freeArrows(TUTORIAL_PUZZLE)).not.toContain(TUTORIAL_ARROWS.B);
        // Like a generated puzzle: no two heads side by side point the same way.
        expect(parallelNeighbours(TUTORIAL_PUZZLE)).toEqual([]);
    });
    it('can be played through, losing exactly the one heart it teaches', () => {
        let game = tutorialStart();
        let state = startTutorial();
        const refusals = [];
        for (let guard = 0; guard < 100 && !state.done; guard++) {
            const step = currentStep(ARROWS_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(ARROWS_TUTORIAL, state);
                continue;
            }
            if (step.kind !== 'act')
                throw new Error('Arrows has no event steps');
            // A wrong tap is refused with the nudge.
            const wrong = TUTORIAL_PUZZLE.arrows.find((arrow) => !game.removed.includes(arrow.id) && !step.expects(arrow.id, game) && !step.allows?.(arrow.id, game));
            if (wrong)
                refusals.push({ ...offerMove(ARROWS_TUTORIAL, state, wrong.id, game), nudge: step.nudge });
            const move = step.target?.kind === 'item' ? step.target.id : freeArrows(game.puzzle, game.removed)[0];
            const offer = offerMove(ARROWS_TUTORIAL, state, move, game);
            expect(offer.accept).toBe(true);
            const outcome = tapArrow(game.puzzle, game, move);
            expect(outcome.kind).not.toBe('none');
            if (outcome.kind === 'none')
                break;
            const next = { ...game, ...outcome.state };
            state = afterMove(ARROWS_TUTORIAL, offer.state, move, game, next);
            game = next;
        }
        expect(state.done).toBe(true);
        expect(game.removed).toHaveLength(TUTORIAL_PUZZLE.arrows.length);
        expect(game.lives).toBe(LIVES - 1);
        expect(refusals.length).toBeGreaterThan(3);
        for (const refusal of refusals)
            expect(refusal).toMatchObject({ accept: false, state: { nudge: refusal.nudge } });
    });
});
