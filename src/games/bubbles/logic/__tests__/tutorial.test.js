import { describe, expect, it } from 'vitest';
import { currentStep, nextStep, reportEvent, startTutorial } from '@/core/tutorial';
import { floating } from '../engine';
import { isCell } from '../grid';
import { MAX_ANGLE, MIN_ANGLE } from '../trace';
import { BUBBLES_TUTORIAL, PRACTICE_POPS, TARGETS, shotEvent, tutorialShot, tutorialStart } from '../tutorial';
import { EMPTY, isColor } from '../types';
const ANGLES = Array.from({ length: (MAX_ANGLE - MIN_ANGLE) * 2 + 1 }, (_, i) => MIN_ANGLE + i / 2);
/** The angles (half degrees) whose shot ends the current step. */
function winning(run, state, pops = 0) {
    return ANGLES.filter((angle) => {
        const result = tutorialShot(run, angle);
        return result.cell >= 0 && reportEvent(BUBBLES_TUTORIAL, state, shotEvent(result, pops)).index !== state.index;
    });
}
describe('Bubbles tutorial', () => {
    it('starts on a valid field where every bubble hangs on', () => {
        const run = tutorialStart();
        expect(run.cells.every((value, cell) => value === EMPTY || (isColor(value) && isCell(cell, run.parity)))).toBe(true);
        expect(floating(run.cells, run.parity)).toEqual([]);
        for (const cell of Object.values(TARGETS).flat())
            expect(run.cells[cell]).not.toBe(EMPTY);
        expect(run.over).toBe(false);
    });
    it('reaches the bank shot only off the wall, and every guided shot has room to aim', () => {
        let run = tutorialStart();
        let state = nextStep(BUBBLES_TUTORIAL, startTutorial());
        for (let guided = 0; guided < 3; guided++) {
            const angles = winning(run, state);
            // At least three degrees of aim; and a shot elsewhere does not count.
            expect(angles.length).toBeGreaterThanOrEqual(6);
            expect(angles.length).toBeLessThan(ANGLES.length);
            // The bank shot: no straight shot reaches the yellow ones.
            const straight = ANGLES.filter((angle) => {
                const result = tutorialShot(run, angle);
                return guided === 1 && result.path.length === 2 && TARGETS.bank.some((cell) => result.popped.some((b) => b.cell === cell));
            });
            expect(straight).toEqual([]);
            const result = tutorialShot(run, angles[Math.floor(angles.length / 2)]);
            state = reportEvent(BUBBLES_TUTORIAL, state, shotEvent(result, 0));
            run = result.run;
        }
    });
    it('can be played through with the real engine, a miss not counting', () => {
        let run = tutorialStart();
        let state = startTutorial();
        let pops = 0;
        let misses = 0;
        let shots = 0;
        for (let guard = 0; guard < 40 && !state.done; guard++) {
            const step = currentStep(BUBBLES_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(BUBBLES_TUTORIAL, state);
                pops = 0;
                continue;
            }
            if (step.kind !== 'event')
                throw new Error('Bubbles has no act steps');
            // A shot that does not do what a guided step asks for leaves the step where it is.
            if (step.target) {
                const wrong = ANGLES.find((angle) => !winning(run, state, pops).includes(angle));
                const missed = reportEvent(BUBBLES_TUTORIAL, state, shotEvent(tutorialShot(run, wrong), pops));
                if (missed.index === state.index)
                    misses++;
            }
            const angles = winning(run, state, pops);
            // Practice: any pop (all its pops are needed), else the shot that removes the most.
            const angle = angles[Math.floor(angles.length / 2)] ??
                ANGLES.reduce((best, a) => {
                    const removed = (r) => r.popped.length + r.fallen.length;
                    return removed(tutorialShot(run, a)) > removed(tutorialShot(run, best)) ? a : best;
                });
            const result = tutorialShot(run, angle);
            expect(result.cell).toBeGreaterThanOrEqual(0);
            const event = shotEvent(result, pops);
            const before = state.index;
            state = reportEvent(BUBBLES_TUTORIAL, state, event);
            pops = state.index === before ? event.pops : 0;
            run = result.run;
            shots++;
            expect(run.over).toBe(false);
        }
        expect(state.done).toBe(true);
        expect(misses).toBe(3);
        expect(shots).toBe(3 + PRACTICE_POPS);
    });
});
