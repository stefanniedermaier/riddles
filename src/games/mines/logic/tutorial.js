import { neighbourTable } from './board';
import { initialCells, isMineCell, isSolved } from './rules';
const WIDTH = 6;
const at = (row, col) => row * WIDTH + col;
/** Cells of the board, by their role in the steps. */
export const TUTORIAL_CELLS = { A: at(2, 3), C: at(2, 4), M: at(3, 4), S: at(4, 4) };
const { A, C, M, S } = TUTORIAL_CELLS;
export const TUTORIAL_PUZZLE = {
    seed: 0,
    difficulty: 'easy',
    width: WIDTH,
    height: 6,
    mines: [at(0, 5), at(3, 4), at(4, 5), at(5, 1)],
    start: at(0, 0),
    grade: [4, 0, 0, 0],
};
export const tutorialStart = () => ({ puzzle: TUTORIAL_PUZZLE, cells: initialCells(TUTORIAL_PUZZLE) });
/** A number and its neighbours. */
const around = (cell) => [cell, ...neighbourTable(WIDTH, TUTORIAL_PUZZLE.height)[cell]].sort((a, b) => a - b);
/** A move that is right on this board: never onto a mine, flags only on mines. */
function isSound(move, game) {
    if (move.kind === 'reveal')
        return !isMineCell(game.puzzle, move.cell);
    if (move.kind === 'flag')
        return isMineCell(game.puzzle, move.cell);
    // With only correct flags (wrong ones are refused), a chord opens safe cells only.
    return move.kind === 'chord';
}
export const MINES_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'mines.tutorial.numbers', target: { kind: 'cells', cells: around(A) } },
        {
            kind: 'act',
            text: 'mines.tutorial.flag',
            target: { kind: 'cells', cells: [M] },
            expects: (move) => move.kind === 'flag' && move.cell === M,
            nudge: 'mines.tutorial.flagMarked',
        },
        {
            kind: 'act',
            text: 'mines.tutorial.open',
            target: { kind: 'cells', cells: [S] },
            expects: (move) => move.kind === 'reveal' && move.cell === S,
            nudge: 'mines.tutorial.openMarked',
        },
        {
            kind: 'act',
            text: 'mines.tutorial.chord',
            target: { kind: 'cells', cells: [C] },
            expects: (move) => move.kind === 'chord' && move.cell === C,
            nudge: 'mines.tutorial.chordMarked',
        },
        {
            kind: 'act',
            text: 'mines.tutorial.rest',
            expects: isSound,
            allows: (move) => move.kind === 'unflag',
            nudge: 'mines.tutorial.wrongFlag',
            doneWhen: (game) => isSolved(game.puzzle, game.cells),
        },
        { kind: 'explain', text: 'mines.tutorial.logic', target: { kind: 'control', id: 'hint' } },
    ],
};
