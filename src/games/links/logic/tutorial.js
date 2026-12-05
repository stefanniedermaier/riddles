import { isSolved, sameLine } from './rules';
/** Colour ids of the board, by their role in the steps. */
export const TUTORIAL_COLORS = { short: 0, corner: 1, rest: 2 };
const { short, corner, rest } = TUTORIAL_COLORS;
export const TUTORIAL_PUZZLE = {
    seed: 0,
    difficulty: 'easy',
    size: 5,
    endpoints: [
        { color: short, a: 0, b: 2 },
        { color: corner, a: 6, b: 10 },
        { color: rest, a: 3, b: 21 },
    ],
    solution: [
        [0, 1, 2],
        [6, 5, 10],
        [3, 4, 9, 14, 19, 24, 23, 22, 17, 18, 13, 8, 7, 12, 11, 16, 15, 20, 21],
    ],
};
export const tutorialStart = () => ({ puzzle: TUTORIAL_PUZZLE, paths: TUTORIAL_PUZZLE.endpoints.map(() => []) });
/** The stroke draws (part of) the solution line of `color`, from either of its dots. */
function partOf(color, move) {
    if (move.color !== color)
        return false;
    const line = TUTORIAL_PUZZLE.solution[color];
    const n = move.path.length;
    return sameLine(move.path, line.slice(0, n)) || sameLine(move.path, line.slice(-n));
}
/** An act step that asks for the whole line of one colour along its marked cells. */
const drawLine = (color, text) => ({
    kind: 'act',
    text,
    target: { kind: 'cells', cells: TUTORIAL_PUZZLE.solution[color] },
    expects: (move) => move.color === color && sameLine(move.path, TUTORIAL_PUZZLE.solution[color]),
    // Lifting the finger half-way is fine: the line can be drawn on from its end.
    allows: (move) => partOf(color, move),
    nudge: 'links.tutorial.followMarks',
});
export const LINKS_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'links.tutorial.goal' },
        drawLine(short, 'links.tutorial.short'),
        drawLine(corner, 'links.tutorial.corner'),
        { kind: 'explain', text: 'links.tutorial.noCross' },
        {
            kind: 'act',
            text: 'links.tutorial.fill',
            // The two dots: the way is for the player to find (the empty cells show what to fill).
            target: { kind: 'cells', cells: [TUTORIAL_PUZZLE.endpoints[rest].a, TUTORIAL_PUZZLE.endpoints[rest].b] },
            // Free play, as in a real game: any stroke counts; done once the board is solved.
            expects: () => true,
            doneWhen: (game) => isSolved(game.puzzle, game.paths),
        },
        { kind: 'explain', text: 'links.tutorial.tools', target: { kind: 'control', id: 'tools' } },
    ],
};
