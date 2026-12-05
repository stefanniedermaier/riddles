import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { en } from '../../i18n';
import { de } from '../../i18n.de';
import { createGeometry } from '../geometry';
import { solveLogically } from '../logic';
import { isValidSolution } from '../rules';
import { countSolutions } from '../solver';
import { applyMove, CROWNS_TUTORIAL, isTutorialSolved, tapped, TUTORIAL_CELLS, TUTORIAL_PUZZLE, tutorialStart, } from '../tutorial';
import { CROWN, EMPTY, MARK, isCrownsPuzzle } from '../types';
const { size, solution } = TUTORIAL_PUZZLE;
const solutionCells = solution.map((col, row) => row * size + col);
/** A player who follows the coach: taps the step's target (or the next star of the solution). */
function nextTap(index, game) {
    const step = CROWNS_TUTORIAL.steps[index];
    if (index === 2)
        return TUTORIAL_CELLS.lines.find((cell) => game.cells[cell] === EMPTY);
    if (step.target?.kind === 'cells' && step.target.cells.length === 1)
        return step.target.cells[0];
    if (index === 4)
        return TUTORIAL_CELLS.second;
    return solutionCells.find((cell) => game.cells[cell] !== CROWN);
}
describe('Stars tutorial', () => {
    it('is a valid puzzle with a unique solution and a one-cell region', () => {
        expect(isCrownsPuzzle(TUTORIAL_PUZZLE)).toBe(true);
        expect(isValidSolution(size, TUTORIAL_PUZZLE.regions, solution)).toBe(true);
        const count = countSolutions(size, TUTORIAL_PUZZLE.regions);
        expect(count.count).toBe(1);
        expect(count.solutions[0]).toEqual(solution);
        const grade = solveLogically(createGeometry(size, TUTORIAL_PUZZLE.regions));
        expect(grade).toMatchObject({ solved: true, hardestLevel: TUTORIAL_PUZZLE.hardestLevel });
        const firstRegion = TUTORIAL_PUZZLE.regions[TUTORIAL_CELLS.first];
        expect(TUTORIAL_PUZZLE.regions.filter((region) => region === firstRegion)).toHaveLength(1);
        expect(solutionCells).toContain(TUTORIAL_CELLS.first);
        expect(solutionCells).toContain(TUTORIAL_CELLS.second);
    });
    it('can be played through by tapping, with the real rules, and ends solved', () => {
        let game = tutorialStart();
        let state = startTutorial();
        let refusals = 0;
        for (let guard = 0; guard < 100 && !state.done; guard++) {
            const step = currentStep(CROWNS_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(CROWNS_TUTORIAL, state);
                continue;
            }
            if (step.kind !== 'act')
                throw new Error('Stars has no event steps');
            // A star off the solution is refused with the nudge.
            const wrongCell = game.cells.findIndex((cell, index) => cell !== CROWN && !solutionCells.includes(index));
            const wrong = { cell: wrongCell, to: CROWN };
            expect(offerMove(CROWNS_TUTORIAL, state, wrong, game)).toMatchObject({ accept: false, state: { nudge: step.nudge } });
            refusals++;
            const cell = nextTap(state.index, game);
            const move = { cell, to: tapped(game.cells[cell]) };
            const offer = offerMove(CROWNS_TUTORIAL, state, move, game);
            expect(offer.accept).toBe(true);
            const next = applyMove(game, move);
            state = afterMove(CROWNS_TUTORIAL, offer.state, move, game, next);
            game = next;
        }
        expect(state.done).toBe(true);
        expect(isTutorialSolved(game)).toBe(true);
        expect(refusals).toBeGreaterThanOrEqual(5);
    });
    it('lets a drag mark the lines of the first star, but nothing else', () => {
        const step = CROWNS_TUTORIAL.steps[2];
        if (step.kind !== 'act')
            throw new Error('act step expected');
        const game = tutorialStart();
        expect(TUTORIAL_CELLS.lines.every((cell) => step.expects({ cell, to: MARK }, game))).toBe(true);
        expect(step.expects({ cell: 0, to: MARK }, game)).toBe(false);
        expect(step.expects({ cell: TUTORIAL_CELLS.lines[0], to: CROWN }, game)).toBe(false);
    });
    it('has every text in English and German', () => {
        for (const step of CROWNS_TUTORIAL.steps) {
            for (const key of [step.text, step.kind === 'act' ? step.nudge : undefined]) {
                if (!key)
                    continue;
                const name = key.replace('crowns.tutorial.', '');
                expect(en.tutorial[name]).toBeTruthy();
                expect(de.tutorial[name]).toBeTruthy();
            }
        }
    });
});
