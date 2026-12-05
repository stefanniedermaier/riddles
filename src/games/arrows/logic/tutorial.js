import { blockerOf, occupancy } from './analysis';
import { LIVES } from './types';
const UP = 0;
const RIGHT = 1;
const DOWN = 2;
const LEFT = 3;
/** Arrow ids of the board, by their role in the steps. */
export const TUTORIAL_ARROWS = { A: 0, B: 1, C: 2, P: 3, Q: 4, R: 5, S: 6, T: 7, G: 8 };
const { A, B, C } = TUTORIAL_ARROWS;
export const TUTORIAL_PUZZLE = {
    seed: 0,
    difficulty: 'easy',
    size: 5,
    depth: 4,
    arrows: [
        { id: A, cells: [2, 3, 4], dir: RIGHT },
        { id: B, cells: [10, 11, 12], dir: RIGHT },
        { id: C, cells: [14, 13, 8], dir: UP },
        { id: 3, cells: [7, 6, 1], dir: UP },
        { id: 4, cells: [9], dir: DOWN },
        { id: 5, cells: [17, 16, 15], dir: LEFT },
        { id: 6, cells: [18, 19, 24], dir: DOWN },
        { id: 7, cells: [20, 21, 22, 23], dir: RIGHT },
        { id: 8, cells: [0, 5], dir: DOWN },
    ],
};
export const tutorialStart = () => ({ puzzle: TUTORIAL_PUZZLE, removed: [], lives: LIVES });
const isFree = (game, id) => blockerOf(game.puzzle, occupancy(game.puzzle, game.removed), game.puzzle.arrows[id]) === null;
export const ARROWS_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'arrows.tutorial.slide' },
        {
            kind: 'act',
            text: 'arrows.tutorial.tapFree',
            target: { kind: 'item', id: A },
            expects: (move) => move === A,
            nudge: 'arrows.tutorial.tapHighlighted',
        },
        {
            kind: 'act',
            text: 'arrows.tutorial.tapBlocked',
            target: { kind: 'item', id: B },
            expects: (move) => move === B,
            nudge: 'arrows.tutorial.tapHighlighted',
        },
        { kind: 'explain', text: 'arrows.tutorial.heart', target: { kind: 'control', id: 'lives' } },
        {
            kind: 'act',
            text: 'arrows.tutorial.clearWay',
            target: { kind: 'item', id: C },
            expects: (move) => move === C,
            nudge: 'arrows.tutorial.tapHighlighted',
        },
        {
            kind: 'act',
            text: 'arrows.tutorial.nowFree',
            target: { kind: 'item', id: B },
            expects: (move) => move === B,
            nudge: 'arrows.tutorial.tapHighlighted',
        },
        {
            kind: 'act',
            text: 'arrows.tutorial.rest',
            // Any arrow with a free way; blocked ones are refused (no more hearts lost).
            expects: (move, game) => isFree(game, move),
            nudge: 'arrows.tutorial.stillBlocked',
            doneWhen: (game) => game.removed.length === game.puzzle.arrows.length,
        },
        { kind: 'explain', text: 'arrows.tutorial.hint', target: { kind: 'control', id: 'hint' } },
    ],
};
