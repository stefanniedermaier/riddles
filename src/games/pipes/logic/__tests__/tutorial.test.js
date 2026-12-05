import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { en } from '../../i18n';
import { de } from '../../i18n.de';
import { flow, isRight, isSolved, opposite, step as neighbour } from '../rules';
import { PIPES_TUTORIAL, TUTORIAL_CELLS, TUTORIAL_PUZZLE, tutorialStart } from '../tutorial';
import { DIRECTIONS, isPipesPuzzle } from '../types';
const { SOURCE, T } = TUTORIAL_CELLS;
/** A move with the real rules (as `PipesPlay` applies it). */
function apply(game, move) {
    if (move.kind === 'undo') {
        const cell = game.undo[game.undo.length - 1];
        return {
            ...game,
            turns: game.turns.map((turn, c) => (c === cell ? (turn + 3) % 4 : turn)),
            locked: game.locked.filter((c) => c !== cell),
            undo: game.undo.slice(0, -1),
        };
    }
    if (move.kind === 'rotate') {
        expect(game.locked).not.toContain(move.cell);
        return { ...game, turns: game.turns.map((turn, c) => (c === move.cell ? (turn + 1) % 4 : turn)), undo: [...game.undo, move.cell] };
    }
    return { ...game, locked: move.kind === 'lock' ? [...game.locked, move.cell] : game.locked.filter((c) => c !== move.cell) };
}
describe('Pipes tutorial', () => {
    it('is a valid puzzle: one tree from the source, not solved at the start', () => {
        expect(isPipesPuzzle(TUTORIAL_PUZZLE)).toBe(true);
        const { width, height, solution } = TUTORIAL_PUZZLE;
        // Every pipe end meets its neighbour's (no open ends) and the network has no loop: a tree.
        let edges = 0;
        solution.forEach((mask, cell) => {
            for (const dir of DIRECTIONS) {
                if (!(mask & dir))
                    continue;
                const next = neighbour(width, height, cell, dir);
                expect(next).toBeGreaterThanOrEqual(0);
                expect(solution[next] & opposite(dir)).toBeTruthy();
                edges++;
            }
        });
        expect(edges / 2).toBe(width * height - 1);
        expect(isSolved(TUTORIAL_PUZZLE, solution.map(() => 0))).toBe(true);
        expect(isSolved(TUTORIAL_PUZZLE, TUTORIAL_PUZZLE.scramble)).toBe(false);
        // The first tile to turn is next to the source and starts out of place.
        expect(isRight(TUTORIAL_PUZZLE, TUTORIAL_PUZZLE.scramble, T)).toBe(false);
        expect(flow(TUTORIAL_PUZZLE, TUTORIAL_PUZZLE.scramble)[SOURCE]).toBe(true);
    });
    it('can be played through with the real rules and ends solved', () => {
        let game = tutorialStart();
        let state = startTutorial();
        const refusals = [];
        for (let guard = 0; guard < 200 && !state.done; guard++) {
            const step = currentStep(PIPES_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(PIPES_TUTORIAL, state);
                continue;
            }
            if (step.kind !== 'act')
                throw new Error('Pipes has no event steps');
            let move;
            if (step.target?.kind === 'cells') {
                const cell = step.target.cells[0];
                // Another tile is refused with the nudge.
                refusals.push({ ...offerMove(PIPES_TUTORIAL, state, { kind: 'rotate', cell: cell + 1 }, game), nudge: step.nudge });
                move = step.text === 'pipes.tutorial.lock' ? { kind: 'lock', cell } : { kind: 'rotate', cell };
            }
            else {
                // Free play: turn the first tile out of place (never a locked one).
                const cell = TUTORIAL_PUZZLE.solution.findIndex((_, c) => !isRight(TUTORIAL_PUZZLE, game.turns, c));
                move = { kind: 'rotate', cell };
            }
            const offer = offerMove(PIPES_TUTORIAL, state, move, game);
            expect(offer.accept).toBe(true);
            const next = apply(game, move);
            state = afterMove(PIPES_TUTORIAL, offer.state, move, game, next);
            game = next;
        }
        expect(state.done).toBe(true);
        expect(refusals).toHaveLength(3);
        for (const refusal of refusals)
            expect(refusal).toMatchObject({ accept: false, state: { nudge: refusal.nudge } });
        expect(game.locked).toEqual([T]);
        expect(isSolved(game.puzzle, game.turns)).toBe(true);
    });
    it('refuses a tap on the tile to lock, and counts an undo that finishes the network', () => {
        const game = tutorialStart();
        const lockStep = { ...startTutorial(), index: 3 };
        expect(offerMove(PIPES_TUTORIAL, lockStep, { kind: 'rotate', cell: T }, game)).toMatchObject({
            accept: false,
            state: { nudge: 'pipes.tutorial.lockMarked' },
        });
        // Free play: the network is finished by undoing one turn too many.
        const free = { ...startTutorial(), index: 4 };
        const almost = { ...game, turns: TUTORIAL_PUZZLE.solution.map((_, c) => (c === T ? 1 : 0)), undo: [T] };
        const after = apply(almost, { kind: 'undo' });
        expect(isSolved(TUTORIAL_PUZZLE, after.turns)).toBe(true);
        expect(afterMove(PIPES_TUTORIAL, free, { kind: 'undo' }, almost, after).index).toBe(5);
    });
    it('has every text in English and German', () => {
        expect(Object.keys(de.tutorial).sort()).toEqual(Object.keys(en.tutorial).sort());
        for (const step of PIPES_TUTORIAL.steps) {
            const keys = [step.text, ...(step.kind === 'act' && step.nudge ? [step.nudge] : [])];
            for (const key of keys)
                expect(Object.keys(en.tutorial)).toContain(key.replace('pipes.tutorial.', ''));
        }
    });
});
