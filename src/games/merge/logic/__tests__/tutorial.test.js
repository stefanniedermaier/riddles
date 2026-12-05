import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { en } from '../../i18n';
import { de } from '../../i18n.de';
import { highestTile, parseRun, slide } from '../engine';
import { MERGE_TUTORIAL, PRACTICE_GOAL, tilesOf, tutorialSlide, tutorialStart } from '../tutorial';
const DIRECTIONS = ['up', 'left', 'down', 'right'];
/** A simple player for the practice step: the move with the biggest merge, else any that moves. */
function choose(run) {
    const scored = DIRECTIONS.map((direction) => ({ direction, outcome: slide(run, direction) }))
        .filter(({ outcome }) => outcome.moved)
        .sort((a, b) => highestTile(b.outcome.run.tiles) - highestTile(a.outcome.run.tiles) || b.outcome.gained - a.outcome.gained);
    return scored[0].direction;
}
/** Plays one move through the tutorial, as the view does. */
function play(state, run, move) {
    const offer = offerMove(MERGE_TUTORIAL, state, move, run);
    if (!offer.accept)
        return { state: offer.state, run, accepted: false };
    const outcome = tutorialSlide(run, move);
    expect(outcome.moved).toBe(true);
    return { state: afterMove(MERGE_TUTORIAL, offer.state, move, run, outcome.run), run: outcome.run, accepted: true };
}
describe('Merge tutorial', () => {
    it('starts on a valid board', () => {
        expect(parseRun(tutorialStart(), 'classic')).toBeDefined();
    });
    it('puts new tiles on fixed cells, always a 2', () => {
        const a = tutorialSlide(tutorialStart(), 'right');
        const b = tutorialSlide(tutorialStart(), 'right');
        expect(a.run).toEqual(b.run);
        expect(a.spawned).toMatchObject({ value: 2, cell: 3 });
        expect(new Set(a.run.tiles.map((tile) => tile.cell)).size).toBe(a.run.tiles.length);
    });
    it('can be played through with the real moves, refusing the wrong ones', () => {
        let run = tutorialStart();
        let state = startTutorial();
        const marked = [];
        const refusals = [];
        for (let guard = 0; guard < 100 && !state.done; guard++) {
            const step = currentStep(MERGE_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(MERGE_TUTORIAL, state);
                continue;
            }
            if (step.kind !== 'act')
                throw new Error('Merge has no event steps');
            // The tiles a step points at are on the board (two of them for a merge).
            if (step.target?.kind === 'item')
                marked.push(tilesOf(run, step.target.id).length);
            // A wrong swipe is refused with the nudge and changes nothing.
            const wrong = DIRECTIONS.find((direction) => !step.expects(direction, run) && !step.allows?.(direction, run));
            if (wrong)
                refusals.push({ result: play(state, run, wrong), run, index: state.index, nudge: step.nudge });
            const move = step.doneWhen ? choose(run) : DIRECTIONS.find((direction) => step.expects(direction, run));
            const result = play(state, run, move);
            expect(result.accepted).toBe(true);
            expect(result.run.over).toBe(false);
            ({ state, run } = result);
        }
        expect(state.done).toBe(true);
        expect(highestTile(run.tiles)).toBeGreaterThanOrEqual(PRACTICE_GOAL);
        // Several merges of practice, not one.
        expect(run.moves).toBeGreaterThanOrEqual(6);
        expect(marked).toEqual([2, 2]);
        expect(refusals.length).toBeGreaterThanOrEqual(3);
        for (const { result, run: before, index, nudge } of refusals) {
            expect(result).toMatchObject({ accepted: false, run: before, state: { index, nudge } });
        }
    });
    it('accepts both ways that merge the tiles a step points at', () => {
        let state = nextStep(MERGE_TUTORIAL, startTutorial());
        let run = tutorialStart();
        ({ state, run } = play(state, run, 'right'));
        state = nextStep(MERGE_TUTORIAL, state);
        for (const move of ['up', 'down']) {
            const result = play(state, run, move);
            expect(result.accepted).toBe(true);
            expect(tilesOf(result.run, 4)).toHaveLength(2);
            const merged = play(result.state, result.run, move);
            expect(merged.accepted).toBe(true);
            expect(tilesOf(merged.run, 8)).toHaveLength(1);
        }
    });
    it('has every text in English and German', () => {
        const keys = MERGE_TUTORIAL.steps.flatMap((step) => [step.text, ...(step.kind === 'act' && step.nudge ? [step.nudge] : [])]);
        for (const key of keys) {
            const name = key.replace('merge.tutorial.', '');
            expect(en.tutorial[name]).toBeTruthy();
            expect(de.tutorial[name]).toBeTruthy();
        }
    });
});
