import { isRight, isSolved } from './rules';
import { DOWN, LEFT, RIGHT, UP } from './types';
const WIDTH = 5;
const at = (row, col) => row * WIDTH + col;
/** Cells of the board, by their role in the steps. */
export const TUTORIAL_CELLS = { SOURCE: at(2, 2), T: at(2, 1) };
const { SOURCE, T } = TUTORIAL_CELLS;
// prettier-ignore
const SOLUTION = [
    RIGHT | DOWN, LEFT | RIGHT, LEFT | RIGHT | DOWN, LEFT | RIGHT, LEFT | DOWN,
    UP | DOWN, RIGHT, UP | DOWN | LEFT, RIGHT, UP | DOWN | LEFT,
    UP | DOWN, RIGHT | DOWN, UP | DOWN | LEFT, RIGHT, UP | LEFT,
    UP | DOWN, UP, UP | DOWN, RIGHT, LEFT | DOWN,
    UP | RIGHT, LEFT, UP | RIGHT, LEFT | RIGHT, LEFT | UP,
];
/** Clockwise quarter turns at the start: T needs two taps, the others one or two. */
// prettier-ignore
const SCRAMBLE = [
    0, 1, 0, 0, 3,
    0, 0, 3, 3, 0,
    0, 2, 0, 0, 2,
    0, 2, 1, 0, 3,
    2, 0, 0, 1, 0,
];
export const TUTORIAL_PUZZLE = {
    seed: 0,
    difficulty: 'easy',
    width: WIDTH,
    height: 5,
    source: SOURCE,
    solution: SOLUTION,
    scramble: SCRAMBLE,
};
export const tutorialStart = () => ({ puzzle: TUTORIAL_PUZZLE, turns: [...SCRAMBLE], locked: [], undo: [] });
export const PIPES_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'pipes.tutorial.goal', target: { kind: 'cells', cells: [SOURCE] } },
        {
            kind: 'act',
            text: 'pipes.tutorial.rotate',
            target: { kind: 'cells', cells: [T] },
            expects: (move) => move.kind === 'rotate' && move.cell === T,
            nudge: 'pipes.tutorial.rotateMarked',
            doneWhen: (game) => isRight(game.puzzle, game.turns, T),
        },
        { kind: 'explain', text: 'pipes.tutorial.water', target: { kind: 'control', id: 'water' } },
        {
            kind: 'act',
            text: 'pipes.tutorial.lock',
            target: { kind: 'cells', cells: [T] },
            expects: (move) => move.kind === 'lock' && move.cell === T,
            nudge: 'pipes.tutorial.lockMarked',
        },
        {
            kind: 'act',
            text: 'pipes.tutorial.rest',
            // Turns and undo can finish the network; locks are allowed along the way.
            expects: (move) => move.kind === 'rotate' || move.kind === 'undo',
            allows: (move) => move.kind === 'lock' || move.kind === 'unlock',
            doneWhen: (game) => isSolved(game.puzzle, game.turns),
        },
        { kind: 'explain', text: 'pipes.tutorial.help', target: { kind: 'control', id: 'hint' } },
    ],
};
