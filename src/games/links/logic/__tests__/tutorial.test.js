import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { beginStroke, extendStroke, isSolved, strokePaths } from '../rules';
import { solve } from '../solver';
import { LINKS_TUTORIAL, TUTORIAL_COLORS, TUTORIAL_PUZZLE, tutorialStart } from '../tutorial';
import { isLinksPuzzle } from '../types';
import { validSolution } from './helpers';
/** Draws `cells` as one stroke with the real rules (the first cell starts it), as the view does. */
function draw(game, state, cells) {
    const stroke = beginStroke(game.puzzle, game.paths, cells[0]);
    if (!stroke)
        throw new Error(`no stroke from ${cells[0]}`);
    const start = offerMove(LINKS_TUTORIAL, state, { color: stroke.color, path: stroke.path.slice() }, game);
    if (!start.accept)
        return { accepted: false, game, state: start.state };
    for (const cell of cells.slice(1))
        extendStroke(game.puzzle, stroke, cell);
    const move = { color: stroke.color, path: stroke.path.slice() };
    const end = offerMove(LINKS_TUTORIAL, start.state, move, game);
    if (!end.accept)
        return { accepted: false, game, state: end.state };
    const next = { ...game, paths: strokePaths(stroke) };
    return { accepted: true, game: next, state: afterMove(LINKS_TUTORIAL, end.state, move, game, next) };
}
describe('Links tutorial', () => {
    it('is a valid puzzle with exactly its solution', () => {
        expect(isLinksPuzzle(TUTORIAL_PUZZLE)).toBe(true);
        const result = solve(TUTORIAL_PUZZLE.size, TUTORIAL_PUZZLE.endpoints);
        expect(result.count).toBe(1);
        expect(result.aborted).toBe(false);
        expect(validSolution(TUTORIAL_PUZZLE.size, TUTORIAL_PUZZLE.endpoints, TUTORIAL_PUZZLE.solution)).toBe('ok');
        expect(isSolved(TUTORIAL_PUZZLE, TUTORIAL_PUZZLE.solution)).toBe(true);
    });
    it('can be played through along the marked lines', () => {
        let game = tutorialStart();
        let state = startTutorial();
        const refusals = [];
        for (let guard = 0; guard < 50 && !state.done; guard++) {
            const step = currentStep(LINKS_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(LINKS_TUTORIAL, state);
                continue;
            }
            if (step.kind !== 'act' || step.target?.kind !== 'cells')
                throw new Error('every action step marks cells');
            // The marks start at a dot of the colour the step is about; its line is drawn.
            const first = step.target.cells[0];
            const { color } = TUTORIAL_PUZZLE.endpoints.find((endpoint) => endpoint.a === first || endpoint.b === first);
            const line = TUTORIAL_PUZZLE.solution[color];
            // A stroke on another colour is refused when it starts, with the nudge (not in free play).
            const other = TUTORIAL_PUZZLE.endpoints.find((endpoint) => endpoint.color !== color);
            const wrong = draw(game, state, [other.a]);
            if (!wrong.accepted)
                refusals.push({ nudge: wrong.state.nudge, expected: step.nudge, kept: wrong.game === game });
            // Lifted half-way, then drawn on from the end of the line.
            const half = Math.ceil(line.length / 2);
            const part = draw(game, state, line.slice(0, half));
            expect(part.accepted).toBe(true);
            expect(part.state.index).toBe(state.index);
            const second = draw(part.game, part.state, line.slice(half - 1));
            expect(second.accepted).toBe(true);
            game = second.game;
            state = second.state;
        }
        expect(state.done).toBe(true);
        expect(isSolved(game.puzzle, game.paths)).toBe(true);
        expect(refusals).toHaveLength(2);
        for (const refusal of refusals)
            expect(refusal).toEqual({ nudge: refusal.expected, expected: refusal.expected, kept: true });
    });
    it('refuses a link drawn the wrong way round, with a nudge', () => {
        const state = nextStep(LINKS_TUTORIAL, startTutorial());
        const game = tutorialStart();
        // Red through the row below instead of straight along the top.
        const wrong = draw(game, state, [0, 5, 6, 7, 2]);
        expect(wrong.accepted).toBe(false);
        expect(wrong.state.nudge).toBe('links.tutorial.followMarks');
        expect(wrong.game.paths[TUTORIAL_COLORS.short]).toEqual([]);
    });
});
