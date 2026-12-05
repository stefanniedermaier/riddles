import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { en } from '../../i18n';
import { de } from '../../i18n.de';
import { neighbourTable, puzzleInfo } from '../board';
import { chord, isMineCell, isSolved, reveal, toggleFlag } from '../rules';
import { solveBoard } from '../solver';
import { MINES_TUTORIAL, TUTORIAL_CELLS, TUTORIAL_PUZZLE, tutorialStart } from '../tutorial';
import { COVERED, FLAGGED, REVEALED, isMinesPuzzle } from '../types';
const { A, C, M, S } = TUTORIAL_CELLS;
/** The board after a move, with the real rules (null: the move does nothing or hits a mine). */
function apply(game, move) {
    if (move.kind === 'flag' || move.kind === 'unflag') {
        const cells = toggleFlag(game.cells, move.cell);
        return cells ? { ...game, cells } : null;
    }
    const result = move.kind === 'chord' ? chord(game.puzzle, game.cells, move.cell) : reveal(game.puzzle, game.cells, move.cell);
    return result.kind === 'ok' ? { ...game, cells: result.cells } : null;
}
/** A move the free-play step accepts: flag a mine a number proves, or open a proven safe cell. */
function logicalMove(game) {
    const { counts } = puzzleInfo(game.puzzle);
    const table = neighbourTable(game.puzzle.width, game.puzzle.height);
    for (let cell = 0; cell < game.cells.length; cell++) {
        if (game.cells[cell] !== REVEALED || counts[cell] === 0)
            continue;
        const covered = table[cell].filter((n) => game.cells[n] === COVERED);
        const flags = table[cell].filter((n) => game.cells[n] === FLAGGED).length;
        if (covered.length === 0)
            continue;
        if (flags === counts[cell])
            return { kind: 'reveal', cell: covered[0] };
        if (flags + covered.length === counts[cell])
            return { kind: 'flag', cell: covered[0] };
    }
    throw new Error('no logical move');
}
describe('Mines tutorial', () => {
    it('is a valid board that single numbers solve, without guessing', () => {
        expect(isMinesPuzzle(TUTORIAL_PUZZLE)).toBe(true);
        const { counts, isMine } = puzzleInfo(TUTORIAL_PUZZLE);
        const { width, height, start, mines } = TUTORIAL_PUZZLE;
        const result = solveBoard(width, height, isMine, counts, start, mines.length);
        expect(result.solved).toBe(true);
        expect(result.grade).toEqual(TUTORIAL_PUZZLE.grade);
        expect(result.grade.slice(1)).toEqual([0, 0, 0]);
        // The roles of the steps: A is a 1 whose only covered neighbour is the mine M; S and C touch M.
        const cells = tutorialStart().cells;
        expect([cells[A], counts[A]]).toEqual([REVEALED, 1]);
        expect(neighbourTable(width, height)[A].filter((n) => cells[n] === COVERED)).toEqual([M]);
        expect(isMineCell(TUTORIAL_PUZZLE, M)).toBe(true);
        expect([cells[C], counts[C], cells[S]]).toEqual([REVEALED, 1, COVERED]);
    });
    it('can be played through with the real rules and ends solved', () => {
        let game = tutorialStart();
        let state = startTutorial();
        const refusals = [];
        for (let guard = 0; guard < 100 && !state.done; guard++) {
            const step = currentStep(MINES_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(MINES_TUTORIAL, state);
                continue;
            }
            if (step.kind !== 'act')
                throw new Error('Mines has no event steps');
            // A tap on a mine is refused, with the step's nudge.
            const mine = TUTORIAL_PUZZLE.mines.find((cell) => game.cells[cell] === COVERED);
            if (mine !== undefined)
                refusals.push({ ...offerMove(MINES_TUTORIAL, state, { kind: 'reveal', cell: mine }, game), nudge: step.nudge });
            const target = step.target?.kind === 'cells' ? step.target.cells[0] : -1;
            const move = state.index === 1
                ? { kind: 'flag', cell: target }
                : state.index === 3
                    ? { kind: 'chord', cell: target }
                    : target >= 0
                        ? { kind: 'reveal', cell: target }
                        : logicalMove(game);
            const offer = offerMove(MINES_TUTORIAL, state, move, game);
            expect(offer.accept).toBe(true);
            const next = apply(game, move);
            expect(next).not.toBeNull();
            state = afterMove(MINES_TUTORIAL, offer.state, move, game, next);
            game = next;
        }
        expect(state.done).toBe(true);
        expect(refusals.length).toBeGreaterThan(3);
        for (const refusal of refusals)
            expect(refusal).toMatchObject({ accept: false, state: { nudge: refusal.nudge } });
        expect(isSolved(game.puzzle, game.cells)).toBe(true);
    });
    it('refuses a wrong flag and other cells than the marked one', () => {
        const game = tutorialStart();
        const state = startTutorial();
        const flagStep = nextStep(MINES_TUTORIAL, state);
        // Flagging a different cell, or opening the marked one, is not the step's move.
        expect(offerMove(MINES_TUTORIAL, flagStep, { kind: 'flag', cell: 5 }, game)).toMatchObject({
            accept: false,
            state: { nudge: 'mines.tutorial.flagMarked' },
        });
        expect(offerMove(MINES_TUTORIAL, flagStep, { kind: 'reveal', cell: M }, game).accept).toBe(false);
        // Free play: a flag on a safe cell is refused.
        const free = { ...state, index: 4 };
        expect(offerMove(MINES_TUTORIAL, free, { kind: 'flag', cell: S }, game)).toMatchObject({
            accept: false,
            state: { nudge: 'mines.tutorial.wrongFlag' },
        });
    });
    it('has every text in English and German', () => {
        expect(Object.keys(de.tutorial).sort()).toEqual(Object.keys(en.tutorial).sort());
        for (const step of MINES_TUTORIAL.steps) {
            const keys = [step.text, ...(step.kind === 'act' && step.nudge ? [step.nudge] : [])];
            for (const key of keys)
                expect(Object.keys(en.tutorial)).toContain(key.replace('mines.tutorial.', ''));
        }
    });
});
