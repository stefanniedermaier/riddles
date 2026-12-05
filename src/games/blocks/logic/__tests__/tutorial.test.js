import { describe, expect, it } from 'vitest';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { en } from '../../i18n';
import { de } from '../../i18n.de';
import { CELLS, footprint, parseRun } from '../engine';
import { BLOCKS_TUTORIAL, COLUMN_GAP, PRACTICE_PIECES, ROW_GAP, SLOTS, tutorialPlace, tutorialStart } from '../tutorial';
/** Every placement that fits now. */
function placements(run) {
    const moves = [];
    run.tray.forEach((piece, slot) => {
        if (!piece)
            return;
        for (let anchor = 0; anchor < CELLS; anchor++)
            if (footprint(run.board, piece, anchor))
                moves.push({ slot, anchor });
    });
    return moves;
}
/** Plays one placement through the tutorial, as the view does. */
function play(state, run, move) {
    const offer = offerMove(BLOCKS_TUTORIAL, state, move, run);
    if (!offer.accept)
        return { state: offer.state, run, accepted: false, outcome: null };
    const outcome = tutorialPlace(run, move);
    if (!outcome)
        throw new Error('an accepted move must fit');
    return { state: afterMove(BLOCKS_TUTORIAL, offer.state, move, run, outcome.run), run: outcome.run, accepted: true, outcome };
}
describe('Blocks tutorial', () => {
    it('starts on a valid board with the gaps open', () => {
        const start = tutorialStart();
        expect(parseRun(start)).toBeDefined();
        expect(start.over).toBe(false);
        expect(ROW_GAP.every((cell) => start.board[cell] === 0)).toBe(true);
    });
    it('keeps the square out of both gaps, and the upright line out of the column until the row is gone', () => {
        const start = tutorialStart();
        const gaps = new Set([...ROW_GAP, ...COLUMN_GAP]);
        const squares = placements(start).filter((move) => move.slot === SLOTS.square);
        expect(squares.length).toBeGreaterThan(10);
        for (const move of squares)
            expect(footprint(start.board, start.tray[move.slot], move.anchor).some((cell) => gaps.has(cell))).toBe(false);
        expect(footprint(start.board, start.tray[SLOTS.upright], COLUMN_GAP[0])).toBeNull();
    });
    it('can be played through with the real engine, refusing the wrong placements', () => {
        let run = tutorialStart();
        let state = startTutorial();
        const refusals = [];
        const cleared = [];
        for (let guard = 0; guard < 50 && !state.done; guard++) {
            const step = currentStep(BLOCKS_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(BLOCKS_TUTORIAL, state);
                continue;
            }
            if (step.kind !== 'act')
                throw new Error('Blocks has no event steps');
            const all = placements(run);
            const wrong = all.find((move) => !step.expects(move, run) && !step.allows?.(move, run));
            if (wrong)
                refusals.push({ result: play(state, run, wrong), run, index: state.index, nudge: step.nudge });
            const move = all.find((m) => step.expects(m, run));
            const result = play(state, run, move);
            expect(result.accepted).toBe(true);
            expect(result.run.over).toBe(false);
            if (result.outcome.clearedRows.length + result.outcome.clearedCols.length > 0) {
                cleared.push({ rows: result.outcome.clearedRows, cols: result.outcome.clearedCols });
            }
            ;
            ({ state, run } = result);
        }
        expect(state.done).toBe(true);
        expect(run.moves).toBe(3 + PRACTICE_PIECES);
        expect(cleared.slice(0, 2)).toEqual([
            { rows: [7], cols: [] },
            { rows: [], cols: [0] },
        ]);
        // Wrong pieces and placements that fill no line are refused, with the step's nudge.
        expect(refusals).toHaveLength(3);
        for (const { result, run: before, index, nudge } of refusals) {
            expect(result).toMatchObject({ accepted: false, run: before, state: { index, nudge } });
        }
    });
    it('deals the fixed trays, never a random one', () => {
        const moves = [
            { slot: SLOTS.square, anchor: 2 * 8 + 3 },
            { slot: SLOTS.flat, anchor: ROW_GAP[0] },
            { slot: SLOTS.upright, anchor: COLUMN_GAP[0] },
        ];
        const deal = () => moves.reduce((run, move) => tutorialPlace(run, move).run, tutorialStart());
        const run = deal();
        expect(run.tray.every((piece) => piece !== null)).toBe(true);
        expect(run.tray).toEqual(deal().tray);
        expect(run.rngState).toBe(tutorialStart().rngState);
    });
    it('has every text in English and German', () => {
        const keys = BLOCKS_TUTORIAL.steps.flatMap((step) => [step.text, ...(step.kind === 'act' && step.nudge ? [step.nudge] : [])]);
        for (const key of keys) {
            const name = key.replace('blocks.tutorial.', '');
            expect(en.tutorial[name]).toBeTruthy();
            expect(de.tutorial[name]).toBeTruthy();
        }
    });
});
