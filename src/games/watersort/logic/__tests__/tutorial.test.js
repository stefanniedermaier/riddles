import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { isSolved, pour, pourAmount } from '../rules';
import { solve } from '../solver';
import { TUTORIAL_POURS, TUTORIAL_PUZZLE, tutorialStart, undoLast, WATERSORT_TUTORIAL, } from '../tutorial';
import { isWaterSortPuzzle } from '../types';
/** Offers a move and applies it with the real rules when accepted. */
function play(state, game, move) {
    const offer = offerMove(WATERSORT_TUTORIAL, state, move, game);
    if (!offer.accept)
        return { accept: false, state: offer.state, game };
    let next;
    if (move === 'undo')
        next = undoLast(game);
    else {
        const step = pour(game.tubes, move);
        next = { tubes: step.tubes, history: [...game.history, step.move] };
    }
    return { accept: true, state: afterMove(WATERSORT_TUTORIAL, offer.state, move, game, next), game: next };
}
describe('Water Sort tutorial', () => {
    it('is a valid, solvable position', () => {
        expect(isWaterSortPuzzle(TUTORIAL_PUZZLE)).toBe(true);
        expect(solve(TUTORIAL_PUZZLE.tubes)).not.toBeNull();
        // The guided pours are allowed in turn: two blue layers onto blue, then green into the empty tube.
        const first = pour(TUTORIAL_PUZZLE.tubes, TUTORIAL_POURS.sameColor);
        expect(first.move.amount).toBe(2);
        expect(TUTORIAL_PUZZLE.tubes[TUTORIAL_POURS.intoEmpty.to]).toEqual([]);
        expect(pourAmount(first.tubes, TUTORIAL_POURS.intoEmpty)).toBe(1);
    });
    it('can be played through to a sorted board, refusing wrong pours with a nudge', () => {
        let game = tutorialStart();
        let state = startTutorial();
        const refusals = [];
        for (let guard = 0; guard < 100 && !state.done; guard++) {
            const step = currentStep(WATERSORT_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(WATERSORT_TUTORIAL, state);
                continue;
            }
            if (step.kind !== 'act')
                throw new Error('Water Sort has no event steps');
            // A pour the step does not ask for (in free play: one onto another colour) is refused
            // with the step's nudge, and nothing changes.
            const pairs = game.tubes.flatMap((_, from) => game.tubes.map((_, to) => ({ from, to })));
            const wrong = pairs.find((move) => move.from !== move.to && !step.expects(move, game) && !step.allows?.(move, game));
            if (wrong)
                refusals.push({ refused: play(state, game, wrong), nudge: step.nudge, game });
            const move = step.target?.kind === 'cells' ? { from: step.target.cells[0], to: step.target.cells[1] } : solve(game.tubes)[0];
            const result = play(state, game, move);
            expect(result.accept).toBe(true);
            state = result.state;
            game = result.game;
        }
        expect(state.done).toBe(true);
        expect(isSolved(game.tubes)).toBe(true);
        expect(refusals.length).toBeGreaterThanOrEqual(3);
        for (const { refused, nudge, game } of refusals)
            expect(refused).toMatchObject({ accept: false, state: { nudge }, game });
    });
    it('allows Undo while the player sorts the rest, but not in the guided pours', () => {
        let game = tutorialStart();
        let state = nextStep(WATERSORT_TUTORIAL, startTutorial());
        ({ state, game } = play(state, game, TUTORIAL_POURS.sameColor));
        expect(play(state, game, 'undo').accept).toBe(false);
        ({ state, game } = play(state, game, TUTORIAL_POURS.intoEmpty));
        state = nextStep(WATERSORT_TUTORIAL, state);
        const undone = play(state, game, 'undo');
        expect(undone.accept).toBe(true);
        expect(undone.game.history).toHaveLength(1);
        expect(undone.state.index).toBe(state.index);
    });
});
