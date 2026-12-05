import { cluesFor, lineCells } from './lines';
import { isSolved, isWrong } from './rules';
import { CROSSED, FILLED, UNKNOWN } from './types';
const SIZE = 5;
// prettier-ignore
const SOLUTION = [
    1, 1, 1, 1, 1,
    0, 1, 1, 1, 1,
    0, 1, 0, 1, 0,
    0, 1, 1, 1, 0,
    0, 0, 1, 0, 0,
];
export const TUTORIAL_PUZZLE = {
    seed: 0,
    difficulty: 'easy',
    width: SIZE,
    height: SIZE,
    solution: SOLUTION,
    ...cluesFor(SOLUTION, SIZE, SIZE),
    passes: 2,
};
export const tutorialStart = () => ({
    puzzle: TUTORIAL_PUZZLE,
    cells: new Array(SIZE * SIZE).fill(UNKNOWN),
});
/** The cells of each step, by their role. */
export const TUTORIAL_CELLS = {
    fullRow: lineCells(SIZE, SIZE, { kind: 'row', index: 0 }),
    overlap: [6, 7, 8],
    cross: lineCells(SIZE, SIZE, { kind: 'col', index: 0 }).slice(1),
};
/** The step that teaches the Cross tool, and the free one after it (the view points at the tool). */
export const CROSS_STEP = 'nonogram.tutorial.cross';
export const FINISH_STEP = 'nonogram.tutorial.finish';
/** A step that asks for `mark` on exactly `cells` (one stroke or several taps). */
function markCells(cells, mark, text, nudge) {
    return {
        kind: 'act',
        text,
        target: { kind: 'cells', cells: cells.slice() },
        expects: (move) => move.mark === mark && move.cells.every((cell) => cells.includes(cell)),
        nudge,
        doneWhen: (game) => cells.every((cell) => game.cells[cell] === mark),
    };
}
export const NONOGRAM_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'nonogram.tutorial.clues' },
        markCells(TUTORIAL_CELLS.fullRow, FILLED, 'nonogram.tutorial.fullRow', 'nonogram.tutorial.fullRowNudge'),
        markCells(TUTORIAL_CELLS.overlap, FILLED, 'nonogram.tutorial.overlap', 'nonogram.tutorial.overlapNudge'),
        markCells(TUTORIAL_CELLS.cross, CROSSED, CROSS_STEP, 'nonogram.tutorial.crossNudge'),
        {
            kind: 'act',
            text: FINISH_STEP,
            // Free play, but a mark that contradicts the picture is refused (clearing is fine).
            expects: (move, game) => {
                const after = game.cells.slice();
                for (const cell of move.cells)
                    after[cell] = move.mark;
                return move.cells.every((cell) => !isWrong(game.puzzle, after, cell));
            },
            nudge: 'nonogram.tutorial.finishNudge',
            doneWhen: (game) => isSolved(game.puzzle, game.cells),
        },
        { kind: 'explain', text: 'nonogram.tutorial.tools', target: { kind: 'control', id: 'tools' } },
    ],
};
