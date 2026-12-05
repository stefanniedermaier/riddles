import { isSolved, pourAmount, unpour } from './rules';
const RED = 0;
const BLUE = 1;
const GREEN = 2;
export const TUTORIAL_PUZZLE = {
    seed: 0,
    difficulty: 'easy',
    colors: 3,
    tubes: [[RED, GREEN, BLUE, BLUE], [GREEN, RED, RED], [BLUE, GREEN, GREEN, RED], [BLUE], []],
};
/** The two guided pours (tube indexes, 0-based). */
export const TUTORIAL_POURS = { sameColor: { from: 0, to: 3 }, intoEmpty: { from: 0, to: 4 } };
export const tutorialStart = () => ({ tubes: TUTORIAL_PUZZLE.tubes.map((tube) => [...tube]), history: [] });
const isPour = (move, expected) => move !== 'undo' && move.from === expected.from && move.to === expected.to;
/** Undoes the last pour. */
export function undoLast(game) {
    const last = game.history[game.history.length - 1];
    return last ? { tubes: unpour(game.tubes, last), history: game.history.slice(0, -1) } : game;
}
const { sameColor, intoEmpty } = TUTORIAL_POURS;
export const WATERSORT_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'watersort.tutorial.goal' },
        {
            kind: 'act',
            text: 'watersort.tutorial.sameColor',
            target: { kind: 'cells', cells: [sameColor.from, sameColor.to] },
            expects: (move) => isPour(move, sameColor),
            nudge: 'watersort.tutorial.marked',
        },
        {
            kind: 'act',
            text: 'watersort.tutorial.intoEmpty',
            target: { kind: 'cells', cells: [intoEmpty.from, intoEmpty.to] },
            expects: (move) => isPour(move, intoEmpty),
            nudge: 'watersort.tutorial.marked',
        },
        { kind: 'explain', text: 'watersort.tutorial.onlySame' },
        {
            kind: 'act',
            text: 'watersort.tutorial.finish',
            target: { kind: 'control', id: 'toolbar' },
            // Any pour the rules allow, and Undo (a hint is no move: it only marks a pour).
            expects: (move, game) => move !== 'undo' && pourAmount(game.tubes, move) > 0,
            allows: (move, game) => move === 'undo' && game.history.length > 0,
            nudge: 'watersort.tutorial.notAllowed',
            doneWhen: (game) => isSolved(game.tubes),
        },
        { kind: 'explain', text: 'watersort.tutorial.done' },
    ],
};
