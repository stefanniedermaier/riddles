import { SIZE, fitsAnywhere, place } from './engine';
/** Shape indexes in `SHAPES` (pieces.ts). */
const SINGLE = 0;
const LINE_FLAT = 3;
const LINE_UPRIGHT = 4;
const SQUARE = 9;
const CORNER = 13;
const T_SHAPE = 25;
/** The board, row by row: a digit is a block of that colour, `.` is empty. */
const BOARD = [
    '3.......',
    '3.......',
    '3.......',
    '3.......',
    '3.......',
    '.5......',
    '.5...222',
    '11446...',
];
/** The trays, in order: the first one, then one after every three pieces placed. */
const TRAYS = [
    [
        { shape: SQUARE, color: 2 },
        { shape: LINE_FLAT, color: 5 },
        { shape: LINE_UPRIGHT, color: 7 },
    ],
    [
        { shape: LINE_FLAT, color: 4 },
        { shape: SINGLE, color: 1 },
        { shape: T_SHAPE, color: 6 },
    ],
    [
        { shape: CORNER, color: 3 },
        { shape: SQUARE, color: 5 },
        { shape: LINE_UPRIGHT, color: 2 },
    ],
];
const cell = (row, col) => row * SIZE + col;
/** The gap of the bottom row and – once that row is cleared – of the left column. */
export const ROW_GAP = [cell(7, 5), cell(7, 6), cell(7, 7)];
export const COLUMN_GAP = [cell(5, 0), cell(6, 0), cell(7, 0)];
/** Tray slots, by their role in the steps. */
export const SLOTS = { square: 0, flat: 1, upright: 2 };
/** Pieces placed freely in the practice step (one whole tray). */
export const PRACTICE_PIECES = 3;
export function tutorialStart() {
    const board = BOARD.join('')
        .split('')
        .map((ch) => (ch === '.' ? 0 : Number(ch)));
    return { board, tray: TRAYS[0].map((piece) => ({ ...piece })), score: 0, combo: 0, moves: 0, lines: 0, rngState: 1, over: false };
}
/** The engine's placement, with the tutorial's next tray instead of a random one. */
export function tutorialPlace(run, move) {
    const outcome = place(run, move.slot, move.anchor);
    if (!outcome?.dealt)
        return outcome;
    const tray = TRAYS[Math.min(outcome.run.moves / 3, TRAYS.length - 1)].map((piece) => ({ ...piece }));
    const next = { ...outcome.run, tray, rngState: run.rngState };
    next.over = !tray.some((piece) => fitsAnywhere(next.board, piece));
    return { ...outcome, run: next };
}
const clears = (kind, line) => (move, run) => {
    const outcome = place(run, move.slot, move.anchor);
    return !!outcome && (kind === 'row' ? outcome.clearedRows : outcome.clearedCols).includes(line);
};
/**
 * Targets: `item` – the tray piece of that slot; `cells` – board cells (a gap to fill).
 */
export const BLOCKS_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'blocks.tutorial.tray' },
        {
            kind: 'act',
            text: 'blocks.tutorial.place',
            target: { kind: 'item', id: SLOTS.square },
            expects: (move) => move.slot === SLOTS.square,
            nudge: 'blocks.tutorial.takeSquare',
        },
        {
            kind: 'act',
            text: 'blocks.tutorial.row',
            target: { kind: 'cells', cells: ROW_GAP },
            expects: clears('row', SIZE - 1),
            nudge: 'blocks.tutorial.fillRow',
        },
        { kind: 'explain', text: 'blocks.tutorial.rowsCols' },
        {
            kind: 'act',
            text: 'blocks.tutorial.column',
            target: { kind: 'cells', cells: COLUMN_GAP },
            expects: clears('col', 0),
            nudge: 'blocks.tutorial.fillColumn',
        },
        {
            kind: 'act',
            text: 'blocks.tutorial.practice',
            // Anywhere: done when the whole new tray is on the board.
            expects: () => true,
            doneWhen: (run) => run.moves >= 3 + PRACTICE_PIECES,
        },
        { kind: 'explain', text: 'blocks.tutorial.gameOver' },
    ],
};
