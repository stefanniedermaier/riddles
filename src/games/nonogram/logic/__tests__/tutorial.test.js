import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { applyStroke, beginStroke, isSolved, moveStroke, strokeCells } from '../rules';
import { solveByLines } from '../solver';
import { NONOGRAM_TUTORIAL, TUTORIAL_CELLS, TUTORIAL_PUZZLE, tutorialStart } from '../tutorial';
import { CROSSED, FILLED, isNonogramPuzzle } from '../types';
/** A stroke from `from` to `to` with the real rules, offered when it starts and when it ends, as the view does. */
function stroke(game, state, tool, from, to = from) {
    let current = beginStroke(game.cells, from, tool);
    const start = offerMove(NONOGRAM_TUTORIAL, state, { cells: [from], mark: current.to }, game);
    if (!start.accept)
        return { accepted: false, game, state: start.state };
    current = moveStroke(current, to, game.puzzle.width);
    const cells = applyStroke(game.cells, current, game.puzzle.width);
    const move = { cells: strokeCells(current, game.puzzle.width).filter((cell) => cells[cell] !== game.cells[cell]), mark: current.to };
    const end = offerMove(NONOGRAM_TUTORIAL, start.state, move, game);
    if (!end.accept)
        return { accepted: false, game, state: end.state };
    const next = { ...game, cells };
    return { accepted: true, game: next, state: afterMove(NONOGRAM_TUTORIAL, end.state, move, game, next) };
}
describe('Nonogram tutorial', () => {
    it('is a valid puzzle that line logic solves', () => {
        expect(isNonogramPuzzle(TUTORIAL_PUZZLE)).toBe(true);
        const solved = solveByLines(TUTORIAL_PUZZLE);
        expect(solved.solved).toBe(true);
        expect(solved.cells).toEqual(TUTORIAL_PUZZLE.solution);
        expect(solved.passes).toBe(TUTORIAL_PUZZLE.passes);
        expect(TUTORIAL_PUZZLE.rowClues).toEqual([[5], [4], [1, 1], [3], [1]]);
        expect(TUTORIAL_PUZZLE.colClues).toEqual([[1], [4], [2, 2], [4], [2]]);
    });
    it('can be played through by drags and taps, refusing what the step does not ask for', () => {
        let game = tutorialStart();
        let state = nextStep(NONOGRAM_TUTORIAL, startTutorial());
        const play = (tool, from, to) => {
            const result = stroke(game, state, tool, from, to);
            game = result.game;
            state = result.state;
            return result.accepted;
        };
        // The full row: a drag along the wrong row is refused; a drag across the marked one is fine.
        expect(play('fill', 5, 9)).toBe(false);
        expect(state.nudge).toBe('nonogram.tutorial.fullRowNudge');
        expect(play('fill', 0, 4)).toBe(true);
        expect(state.index).toBe(2);
        // The overlap: the whole row is too much; three taps on the middle cells are right.
        expect(play('fill', 5, 9)).toBe(false);
        expect(state.nudge).toBe('nonogram.tutorial.overlapNudge');
        for (const cell of TUTORIAL_CELLS.overlap)
            expect(play('fill', cell)).toBe(true);
        expect(state.index).toBe(3);
        // The crosses: the Fill tool is refused at once; Cross down the column.
        expect(play('fill', 5)).toBe(false);
        expect(state.nudge).toBe('nonogram.tutorial.crossNudge');
        expect(play('cross', 5, 20)).toBe(true);
        expect(TUTORIAL_CELLS.cross.every((cell) => game.cells[cell] === CROSSED)).toBe(true);
        expect(state.index).toBe(4);
        // The rest: a wrong mark is refused, every right one is taken.
        expect(play('fill', 14)).toBe(false);
        expect(state.nudge).toBe('nonogram.tutorial.finishNudge');
        expect(play('cross', 9)).toBe(false);
        const rest = TUTORIAL_PUZZLE.solution.flatMap((value, cell) => (value === 1 && game.cells[cell] !== FILLED ? [cell] : []));
        expect(rest.map((cell) => play('fill', cell))).toEqual(rest.map(() => true));
        expect(isSolved(game.puzzle, game.cells)).toBe(true);
        expect(currentStep(NONOGRAM_TUTORIAL, state)?.kind).toBe('explain');
        state = nextStep(NONOGRAM_TUTORIAL, state);
        expect(state.done).toBe(true);
    });
});
