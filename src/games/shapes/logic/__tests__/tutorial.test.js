import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { findAnyMove, listMoves } from '../board';
import { findMatches } from '../match';
import { parseRun } from '../modes';
import { geometryProblems } from '../shapes';
import { MOVES, PRACTICE_MOVES, SHAPES_TUTORIAL, tutorialMove, tutorialStart } from '../tutorial';
describe('Shapes tutorial', () => {
    it('starts on a valid, stable board with moves', () => {
        const run = tutorialStart();
        expect(geometryProblems(run.geo)).toEqual([]);
        expect(findMatches(run.board, run.geo)).toEqual([]);
        expect(findAnyMove(run.board, undefined, run.geo)).not.toBeNull();
        // A valid Zen run (the tutorial itself never saves one).
        expect(parseRun(run, 'zen')).toEqual(run);
        expect(new Set(run.board.map((piece) => piece.id)).size).toBe(run.board.length);
    });
    it('always plays the guided matches the same way: three, four → rocket, the rocket row', () => {
        let run = tutorialStart();
        const three = tutorialMove(run, MOVES.three.a, MOVES.three.b);
        expect(three.result.summary).toMatchObject({ cleared: 3, maxCascade: 1, specialsCreated: 0 });
        run = three.run;
        const four = tutorialMove(run, MOVES.four.a, MOVES.four.b);
        expect(four.result.summary).toMatchObject({ cleared: 3, maxCascade: 1, specialsCreated: 1 });
        expect(four.run.board[MOVES.four.b]).toMatchObject({ special: 'line-h' });
        run = four.run;
        const rocket = tutorialMove(run, MOVES.rocket.a, MOVES.rocket.b);
        // The rocket clears its whole row of six.
        expect(rocket.result.summary).toMatchObject({ cleared: 6, maxCascade: 1 });
        expect(findMatches(rocket.run.board, rocket.run.geo)).toEqual([]);
        expect(tutorialMove(tutorialStart(), MOVES.three.a, MOVES.three.b).run.board).toEqual(three.run.board);
    });
    it('can be played through with the real engine, refusing other moves with a nudge', () => {
        let run = tutorialStart();
        let state = startTutorial();
        let refusals = 0;
        for (let guard = 0; guard < 50 && !state.done; guard++) {
            const step = currentStep(SHAPES_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(SHAPES_TUTORIAL, state);
                continue;
            }
            if (step.kind !== 'act')
                throw new Error('Shapes has no event steps');
            // A swap without a match is refused with the step's nudge.
            const wrong = { a: 0, b: 1 };
            const refused = offerMove(SHAPES_TUTORIAL, state, wrong, run);
            expect(refused.accept).toBe(false);
            expect(refused.state.nudge).toBe(step.nudge);
            // In a guided step, another valid swap is refused as well.
            if (step.target?.kind === 'cells') {
                const [a, b] = step.target.cells;
                const other = listMoves(run.board, undefined, run.geo).find((move) => !(move.a === Math.min(a, b) && move.b === Math.max(a, b)));
                if (!offerMove(SHAPES_TUTORIAL, state, other, run).accept)
                    refusals++;
            }
            const move = step.target?.kind === 'cells'
                ? { a: step.target.cells[0], b: step.target.cells[1] }
                : listMoves(run.board, undefined, run.geo)[0];
            const offer = offerMove(SHAPES_TUTORIAL, state, move, run);
            expect(offer.accept).toBe(true);
            const outcome = tutorialMove(run, move.a, move.b);
            expect(outcome.result.valid).toBe(true);
            state = afterMove(SHAPES_TUTORIAL, offer.state, move, run, outcome.run);
            run = outcome.run;
        }
        expect(state.done).toBe(true);
        expect(refusals).toBe(3);
        expect(run.movesMade).toBe(3 + PRACTICE_MOVES);
    });
});
