import { corridorAt, DROP_REACH, dropsIn, obstacleIn, RADIUS } from './cave';
import { step } from './engine';
/** The reserved course: seed, speed and world (grotto only). */
const TUTORIAL_SEED = 486;
const SPEED = 'calm';
const WORLD = 1;
/** Where the practice flight starts (m): a straight, wide stretch. */
const START_X = 102;
/** The practice stretch ends here: the drops follow. */
const PRACTICE_END = 112;
/** The slot of the arc of drops and those of the two obstacles (a rock, then a root). */
const DROP_SLOT = 19;
const GAP_SLOTS = [20, 22];
/** Time scale of the flight in the tutorial (the calm speed, slowed further). */
export const TUTORIAL_PACE = 0.6;
/** Presses to practise, drops to collect, obstacles to pass. */
export const PRACTICE_HOLDS = 3;
export const PRACTICE_DROPS = 3;
export const PRACTICE_GAPS = GAP_SLOTS.length;
export function tutorialStart() {
    const { top, bottom } = corridorAt(TUTORIAL_SEED, START_X, SPEED, WORLD);
    return {
        variant: 'endless',
        speed: SPEED,
        seed: TUTORIAL_SEED,
        world: WORLD,
        x: START_X,
        y: (top + bottom) / 2,
        vy: 0,
        drops: 0,
        taken: [],
        glow: 0,
        score: 0,
        ticks: 0,
        over: false,
    };
}
/** The arc of drops of the course. */
export const courseDrops = () => dropsIn(TUTORIAL_SEED, DROP_SLOT, SPEED, WORLD);
/** The obstacles of the course, in order (a rock from the floor, then a root from the ceiling). */
export const courseObstacles = () => GAP_SLOTS.map((slot) => obstacleIn(TUTORIAL_SEED, slot, SPEED, WORLD));
const spikeOf = (obstacle) => ('points' in obstacle ? obstacle.points : []);
const rightOf = (obstacle) => Math.max(...spikeOf(obstacle).map((p) => p.x));
const leftOf = (obstacle) => Math.min(...spikeOf(obstacle).map((p) => p.x));
/** Obstacles of the course the firefly has flown past (entirely behind it). */
const passedAt = (x) => courseObstacles().filter((o) => rightOf(o) + RADIUS < x).length;
/**
 * The area a step points at: the drops still to collect, or the passage beside the next
 * obstacle (between its tip and the opposite wall). `null`: nothing to mark.
 */
export function coachArea(target, run) {
    if (target === 'drops') {
        const left = courseDrops().filter((drop) => !run.taken.includes(drop.id) && drop.x > run.x - DROP_REACH);
        if (left.length === 0)
            return null;
        const xs = left.map((d) => d.x);
        const ys = left.map((d) => d.y);
        const pad = 0.45;
        return { x: Math.min(...xs) - pad, y: Math.min(...ys) - pad, w: Math.max(...xs) - Math.min(...xs) + 2 * pad, h: Math.max(...ys) - Math.min(...ys) + 2 * pad };
    }
    if (target === 'gap') {
        const next = courseObstacles().find((o) => rightOf(o) + RADIUS >= run.x);
        if (!next)
            return null;
        const x0 = leftOf(next);
        const x1 = rightOf(next);
        let top = -Infinity;
        let bottom = Infinity;
        for (let x = x0; x <= x1; x += 0.1) {
            const c = corridorAt(TUTORIAL_SEED, x, SPEED, WORLD);
            top = Math.max(top, c.top);
            bottom = Math.min(bottom, c.bottom);
        }
        const tip = next.kind === 'root' ? Math.max(...spikeOf(next).map((p) => p.y)) : Math.min(...spikeOf(next).map((p) => p.y));
        const [y0, y1] = next.kind === 'root' ? [tip, bottom] : [top, tip];
        const inset = 0.12;
        return { x: x0, y: y0 + inset, w: x1 - x0, h: y1 - y0 - 2 * inset };
    }
    return null;
}
/** Has the firefly flown past what the step asks for without doing it? */
function missed(target, run) {
    if (target === 'field')
        return run.x > PRACTICE_END;
    if (target === 'drops')
        return run.x > Math.max(...courseDrops().map((d) => d.x)) + DROP_REACH;
    return false;
}
/** A new step begins where the firefly is. */
export const beginStep = (run) => ({ run, checkpoint: run, dropsBefore: run.drops, holds: 0 });
/** A press (the finger goes down): counted for the practice step. */
export function press(practice) {
    const holds = practice.holds + 1;
    return { practice: { ...practice, holds }, event: { kind: 'hold', holds } };
}
/** Back to the checkpoint, at rest there (the presses of the step still count). */
const rewind = (practice) => ({ ...practice, run: { ...practice.checkpoint, vy: 0 } });
/** One physics step of the practice flight in a step pointing at `target`. */
export function fly(practice, holding, target) {
    const before = practice.run;
    const outcome = step(before, holding);
    const run = outcome.run;
    if (outcome.crashed) {
        return { practice: rewind(practice), before, collected: [], events: [], reset: { kind: 'crash', at: { x: run.x, y: run.y } } };
    }
    if (missed(target, run))
        return { practice: rewind(practice), before, collected: [], events: [], reset: { kind: 'missed' } };
    const events = [];
    let checkpoint = practice.checkpoint;
    if (outcome.collected.length > 0) {
        checkpoint = run;
        events.push({ kind: 'drop', drops: run.drops - practice.dropsBefore });
    }
    const passed = passedAt(run.x);
    if (passed > passedAt(before.x)) {
        checkpoint = run;
        events.push({ kind: 'pass', passed });
    }
    return { practice: { ...practice, run, checkpoint }, before, collected: outcome.collected, events, reset: null };
}
export const FLYER_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'caveflyer.tutorial.hold' },
        {
            kind: 'event',
            text: 'caveflyer.tutorial.practice',
            target: { kind: 'control', id: 'field' },
            until: (event) => event.kind === 'hold' && event.holds >= PRACTICE_HOLDS,
        },
        {
            kind: 'event',
            text: 'caveflyer.tutorial.drops',
            target: { kind: 'control', id: 'drops' },
            until: (event) => event.kind === 'drop' && event.drops >= PRACTICE_DROPS,
        },
        {
            kind: 'event',
            text: 'caveflyer.tutorial.gaps',
            target: { kind: 'control', id: 'gap' },
            until: (event) => event.kind === 'pass' && event.passed >= PRACTICE_GAPS,
        },
        { kind: 'explain', text: 'caveflyer.tutorial.danger' },
        { kind: 'explain', text: 'caveflyer.tutorial.biomes' },
    ],
};
