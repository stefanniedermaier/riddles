import { describe, expect, it } from 'vitest';
import { currentStep, nextStep, reportEvent, startTutorial } from '@/core/tutorial';
import { en } from '../../i18n';
import { de } from '../../i18n.de';
import { BOT_CHUNK, botHolds } from '../bot';
import { corridorAt, crashes, RADIUS } from '../cave';
import { DT } from '../engine';
import { beginStep, coachArea, courseDrops, courseObstacles, fly, FLYER_TUTORIAL, PRACTICE_DROPS, PRACTICE_GAPS, PRACTICE_HOLDS, press, TUTORIAL_PACE, tutorialStart, } from '../tutorial';
const targetOf = (state) => {
    const target = currentStep(FLYER_TUTORIAL, state)?.target;
    return target?.kind === 'control' ? target.id : undefined;
};
/** Feeds the step's events to the tutorial. */
function report(state, events) {
    return events.reduce((s, event) => reportEvent(FLYER_TUTORIAL, s, event), state);
}
/** A player that heads for the next drop (or the middle of the corridor). */
function seeksDrop(run) {
    const next = courseDrops().find((drop) => !run.taken.includes(drop.id) && drop.x > run.x);
    const { top, bottom } = corridorAt(run.seed, run.x + 1, run.speed, run.world);
    const target = next ? next.y : (top + bottom) / 2;
    return run.y + run.vy * 0.22 > target;
}
describe('Cave Flyer tutorial', () => {
    it('starts in the middle of a free, wide corridor of the calm grotto', () => {
        const run = tutorialStart();
        expect(run.world).toBe(1);
        expect(run.speed).toBe('calm');
        expect(crashes(run.seed, { x: run.x, y: run.y }, run.speed, RADIUS, run.world)).toBe(false);
        const { top, bottom } = corridorAt(run.seed, run.x, run.speed, run.world);
        expect(bottom - top).toBeGreaterThan(5);
    });
    it('has its course: an arc of drops, then a rock and a root', () => {
        const drops = courseDrops();
        const [rock, root] = courseObstacles();
        expect(drops.length).toBeGreaterThanOrEqual(PRACTICE_DROPS);
        expect([rock?.kind, root?.kind]).toEqual(['rock', 'root']);
        const start = tutorialStart().x;
        expect(drops[0].x).toBeGreaterThan(start + 10);
        // The passages beside both obstacles are marked and wide enough.
        for (const x of [120.5, 130]) {
            const area = coachArea('gap', { ...tutorialStart(), x });
            expect(area.h).toBeGreaterThan(2 * RADIUS + 1);
        }
        expect(coachArea('drops', tutorialStart())).not.toBeNull();
    });
    it('is played through at the tutorial pace: presses, drops and both gaps', () => {
        let state = startTutorial();
        let practice = beginStep(tutorialStart());
        let steps = 0;
        let resets = 0;
        const next = () => {
            state = nextStep(FLYER_TUTORIAL, state);
            practice = beginStep(practice.run);
        };
        const flyStep = (holding) => {
            const before = state.index;
            const outcome = fly(practice, holding, targetOf(state));
            steps++;
            if (outcome.reset)
                resets++;
            practice = outcome.practice;
            state = report(state, outcome.events);
            if (state.index !== before)
                practice = beginStep(practice.run);
        };
        next();
        // Practice: three presses, each held a moment, then let go.
        for (let k = 0; k < PRACTICE_HOLDS && state.index === 1; k++) {
            const pressed = press(practice);
            practice = pressed.practice;
            state = report(state, [pressed.event]);
            for (let i = 0; i < 12 && state.index === 1; i++)
                flyStep(true);
            for (let i = 0; i < 30 && state.index === 1; i++)
                flyStep(false);
        }
        expect(state.index).toBe(2);
        // Drops: steer for them.
        for (let guard = 0; guard < 2000 && state.index === 2; guard++)
            flyStep(seeksDrop(practice.run));
        expect(state.index).toBe(3);
        expect(practice.run.drops).toBeGreaterThanOrEqual(PRACTICE_DROPS);
        // Gaps: the bot flies past the rock and the root.
        for (let guard = 0; guard < 400 && state.index === 3; guard++) {
            const holding = botHolds(practice.run);
            for (let i = 0; i < BOT_CHUNK && state.index === 3; i++)
                flyStep(holding);
        }
        expect(state.index).toBe(4);
        expect(resets).toBe(0);
        next();
        next();
        expect(state.done).toBe(true);
        // Short: well under a minute of flight at the tutorial pace.
        expect((steps * DT) / TUTORIAL_PACE).toBeLessThan(45);
    });
    it('a crash goes back to the last drop, not to the start', () => {
        let practice = beginStep(tutorialStart());
        for (let guard = 0; guard < 2000 && practice.run.drops < 1; guard++)
            practice = fly(practice, seeksDrop(practice.run), 'drops').practice;
        expect(practice.run.drops).toBe(1);
        const checkpoint = practice.checkpoint;
        expect(checkpoint.drops).toBe(1);
        // Let go until the firefly hits the floor.
        let outcome = fly(practice, false, 'drops');
        while (!outcome.reset)
            outcome = fly(outcome.practice, false, 'drops');
        expect(outcome.reset.kind).toBe('crash');
        expect(outcome.practice.run).toEqual({ ...checkpoint, vy: 0 });
    });
    it('flying past the practice stretch goes back to the checkpoint, keeping the presses', () => {
        const start = press(beginStep(tutorialStart())).practice;
        let outcome = fly(start, false, 'field');
        let guard = 0;
        // Hover in the middle of the corridor until the stretch ends.
        while (!outcome.reset && guard++ < 5000) {
            const { top, bottom } = corridorAt(outcome.practice.run.seed, outcome.practice.run.x, 'calm', 1);
            const run = outcome.practice.run;
            outcome = fly(outcome.practice, run.y + run.vy * 0.22 > (top + bottom) / 2, 'field');
        }
        expect(outcome.reset?.kind).toBe('missed');
        expect(outcome.practice.run.x).toBe(start.run.x);
        expect(outcome.practice.holds).toBe(1);
    });
    it('a pass counts each obstacle once', () => {
        const passes = [];
        let practice = beginStep({ ...tutorialStart(), x: 119.5, y: 2.2 });
        for (let guard = 0; guard < 3000 && practice.run.x < 137; guard++) {
            const flown = fly(practice, seeksGap(practice.run), 'gap');
            expect(flown.reset).toBeNull();
            practice = flown.practice;
            for (const event of flown.events)
                if (event.kind === 'pass')
                    passes.push(event.passed);
        }
        expect(passes).toEqual(Array.from({ length: PRACTICE_GAPS }, (_, i) => i + 1));
    });
    it('has every text in English and German', () => {
        for (const step of FLYER_TUTORIAL.steps) {
            const key = step.text.split('.').at(-1);
            expect(en.tutorial[key]).toBeTruthy();
            expect(de.tutorial[key]).toBeTruthy();
        }
        for (const key of ['crashed', 'missed']) {
            expect(en.tutorial[key]).toBeTruthy();
            expect(de.tutorial[key]).toBeTruthy();
        }
    });
});
/** Heads for the middle of the marked passage. */
function seeksGap(run) {
    const area = coachArea('gap', run);
    const { top, bottom } = corridorAt(run.seed, run.x + 1, run.speed, run.world);
    const target = area ? area.y + area.h / 2 : (top + bottom) / 2;
    return run.y + run.vy * 0.22 > target;
}
