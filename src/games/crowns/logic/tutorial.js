import { createGeometry } from './geometry';
import { isSolved } from './rules';
import { CROWN, EMPTY, MARK } from './types';
const SIZE = 5;
export const TUTORIAL_PUZZLE = {
    seed: 0,
    difficulty: 'easy',
    size: SIZE,
    // prettier-ignore
    regions: [
        0, 0, 0, 1, 1,
        0, 0, 1, 1, 1,
        2, 2, 2, 1, 1,
        2, 2, 3, 3, 1,
        3, 3, 3, 3, 4,
    ],
    solution: [1, 3, 0, 2, 4],
    hardestLevel: 1,
};
const GEO = createGeometry(SIZE, TUTORIAL_PUZZLE.regions);
const cellOf = (row) => row * SIZE + TUTORIAL_PUZZLE.solution[row];
const SOLUTION_CELLS = new Set(TUTORIAL_PUZZLE.solution.map((_, row) => cellOf(row)));
/** The cells of the steps. */
export const TUTORIAL_CELLS = {
    /** The one-cell region's star (bottom right). */
    first: cellOf(4),
    /** The rest of its row and column. */
    lines: [20, 21, 22, 23, 4, 9, 14, 19],
    /** The cell touching it diagonally. */
    touching: 18,
    /** The region left with one free cell, and that cell. */
    region: GEO.unitCells[2 * SIZE + 3],
    second: cellOf(3),
};
export const tutorialStart = () => ({
    puzzle: TUTORIAL_PUZZLE,
    cells: new Array(SIZE * SIZE).fill(EMPTY),
});
/** The state a tap gives a cell (as in the play view). */
export function tapped(state) {
    return state === EMPTY ? MARK : state === MARK ? CROWN : EMPTY;
}
export function applyMove(game, move) {
    const cells = game.cells.slice();
    cells[move.cell] = move.to;
    return { ...game, cells };
}
export const isTutorialSolved = (game) => isSolved(GEO, game.cells);
/** A star on `cell` – or the ✕ on the way there when tapping (the first of two taps). */
const starOn = (cell) => ({
    expects: (move) => move.cell === cell && move.to === CROWN,
    allows: (move) => move.cell === cell && move.to === MARK,
});
export const CROWNS_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'crowns.tutorial.rules' },
        {
            kind: 'act',
            text: 'crowns.tutorial.oneCell',
            target: { kind: 'cells', cells: [TUTORIAL_CELLS.first] },
            ...starOn(TUTORIAL_CELLS.first),
            nudge: 'crowns.tutorial.tapTwice',
        },
        {
            kind: 'act',
            text: 'crowns.tutorial.lines',
            target: { kind: 'cells', cells: [...TUTORIAL_CELLS.lines, TUTORIAL_CELLS.first] },
            expects: (move) => move.to === MARK && TUTORIAL_CELLS.lines.includes(move.cell),
            nudge: 'crowns.tutorial.markHighlighted',
            doneWhen: (game) => TUTORIAL_CELLS.lines.every((cell) => game.cells[cell] === MARK),
        },
        {
            kind: 'act',
            text: 'crowns.tutorial.touch',
            target: { kind: 'cells', cells: [TUTORIAL_CELLS.touching] },
            expects: (move) => move.cell === TUTORIAL_CELLS.touching && move.to === MARK,
            nudge: 'crowns.tutorial.markHighlighted',
        },
        {
            kind: 'act',
            text: 'crowns.tutorial.lastCell',
            target: { kind: 'cells', cells: TUTORIAL_CELLS.region },
            ...starOn(TUTORIAL_CELLS.second),
            nudge: 'crowns.tutorial.lastCellNudge',
        },
        {
            kind: 'act',
            text: 'crowns.tutorial.finish',
            expects: (move) => move.to === CROWN && SOLUTION_CELLS.has(move.cell),
            // Marking and clearing marks is free (a star takes two taps, the first one marks).
            allows: (move, game) => (move.to === MARK && game.cells[move.cell] === EMPTY) || (move.to === EMPTY && game.cells[move.cell] === MARK),
            nudge: 'crowns.tutorial.wrongStar',
            doneWhen: isTutorialSolved,
        },
        { kind: 'explain', text: 'crowns.tutorial.help', target: { kind: 'control', id: 'help' } },
    ],
};
