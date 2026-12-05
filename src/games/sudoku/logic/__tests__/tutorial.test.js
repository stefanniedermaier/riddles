import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { en } from '../../i18n';
import { de } from '../../i18n.de';
import { gradePuzzle } from '../grader';
import { countSolutions, isSolvedGrid } from '../solver';
import { applyMove, isSolved, NOTES_STEP, SUDOKU_TUTORIAL, TUTORIAL_CELLS, TUTORIAL_PUZZLE, tutorialStart, } from '../tutorial';
import { isSudokuPuzzle, modeOfPuzzle } from '../types';
/** The moves of a player who follows the coach: notes where asked, else the right digits in order. */
function movesFor(index, game) {
    if (index === NOTES_STEP) {
        return [1, 5]
            .filter((digit) => !(game.notes[TUTORIAL_CELLS.notes] & (1 << digit)))
            .map((digit) => ({ cell: TUTORIAL_CELLS.notes, digit, notes: true }));
    }
    return game.values.flatMap((digit, cell) => digit === 0 ? [{ cell, digit: game.puzzle.solution[cell], notes: false }] : []);
}
describe('Sudoku tutorial', () => {
    it('is a valid mini puzzle with a unique solution, solved by singles', () => {
        expect(isSudokuPuzzle(TUTORIAL_PUZZLE)).toBe(true);
        expect(modeOfPuzzle(TUTORIAL_PUZZLE)).toBe('mini');
        expect(isSolvedGrid(TUTORIAL_PUZZLE.solution)).toBe(true);
        expect(TUTORIAL_PUZZLE.givens.every((digit, cell) => digit === 0 || digit === TUTORIAL_PUZZLE.solution[cell])).toBe(true);
        expect(countSolutions(TUTORIAL_PUZZLE.givens)).toBe(1);
        const grade = gradePuzzle(TUTORIAL_PUZZLE.givens);
        expect(grade).toMatchObject({
            solved: true,
            hardestLevel: TUTORIAL_PUZZLE.hardestLevel,
            hardestTechnique: TUTORIAL_PUZZLE.hardestTechnique,
            score: TUTORIAL_PUZZLE.score,
        });
    });
    it('can be played through with the real rules and ends solved', () => {
        let game = tutorialStart();
        let state = startTutorial();
        let refusals = 0;
        for (let guard = 0; guard < 100 && !state.done; guard++) {
            const step = currentStep(SUDOKU_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(SUDOKU_TUTORIAL, state);
                continue;
            }
            if (step.kind !== 'act')
                throw new Error('Sudoku has no event steps');
            // A wrong digit is refused with the nudge and changes nothing.
            const empty = game.values.findIndex((digit) => digit === 0);
            const wrong = { cell: empty, digit: (game.puzzle.solution[empty] % 6) + 1, notes: false };
            const refused = offerMove(SUDOKU_TUTORIAL, state, wrong, game);
            expect(refused).toMatchObject({ accept: false, state: { nudge: step.nudge } });
            refusals++;
            const move = movesFor(state.index, game).find((candidate) => step.expects(candidate, game));
            expect(move).toBeDefined();
            const offer = offerMove(SUDOKU_TUTORIAL, state, move, game);
            expect(offer.accept).toBe(true);
            const next = applyMove(game, move, true);
            expect(next).not.toBe(game);
            state = afterMove(SUDOKU_TUTORIAL, offer.state, move, game, next);
            game = next;
        }
        expect(state.done).toBe(true);
        expect(isSolved(game)).toBe(true);
        expect(refusals).toBeGreaterThanOrEqual(4);
    });
    it('asks for notes, not for the digit, and refuses notes where a digit is asked for', () => {
        const notesStep = SUDOKU_TUTORIAL.steps[NOTES_STEP];
        const columnStep = SUDOKU_TUTORIAL.steps[NOTES_STEP + 1];
        if (notesStep.kind !== 'act' || columnStep.kind !== 'act')
            throw new Error('act steps expected');
        const game = tutorialStart();
        expect(notesStep.expects({ cell: TUTORIAL_CELLS.notes, digit: 1, notes: false }, game)).toBe(false);
        expect(notesStep.expects({ cell: TUTORIAL_CELLS.notes, digit: 5, notes: true }, game)).toBe(true);
        expect(columnStep.expects({ cell: TUTORIAL_CELLS.col, digit: 5, notes: true }, game)).toBe(false);
        expect(columnStep.expects({ cell: TUTORIAL_CELLS.col, digit: 5, notes: false }, game)).toBe(true);
    });
    it('has every text in English and German', () => {
        for (const step of SUDOKU_TUTORIAL.steps) {
            for (const key of [step.text, step.kind === 'act' ? step.nudge : undefined]) {
                if (!key)
                    continue;
                const name = key.replace('sudoku.tutorial.', '');
                expect(en.tutorial[name]).toBeTruthy();
                expect(de.tutorial[name]).toBeTruthy();
            }
        }
    });
});
