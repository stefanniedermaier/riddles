import { describe, expect, it } from 'vitest';
import { flyTo } from '../bot';
import { caveAt, dropsIn, obstacleIn, SLOT, windAt, windIn } from '../cave';
import { DROP_POINTS, GLOW_TIME, MAX_VY, newRun, parseRun, scrollSpeed, step } from '../engine';
import { SPEEDS } from '../types';
function fly(run, steps, holding) {
    let current = run;
    for (let i = 0; i < steps; i++)
        current = step(current, holding).run;
    return current;
}
describe('newRun', () => {
    it('starts in the middle of the entry tunnel', () => {
        const run = newRun(3, 'normal');
        const { top, bottom } = caveAt(3, 0, 'normal');
        expect(run.y).toBeCloseTo((top + bottom) / 2);
        expect(run).toMatchObject({ x: 0, vy: 0, score: 0, drops: 0, over: false, speed: 'normal' });
    });
});
describe('step', () => {
    it('sinks when let go and rises when holding, within the speed limit', () => {
        const run = newRun(3, 'normal');
        const sunk = fly(run, 20, false);
        expect(sunk.y).toBeGreaterThan(run.y);
        expect(sunk.vy).toBeGreaterThan(0);
        const rose = fly(run, 20, true);
        expect(rose.y).toBeLessThan(run.y);
        expect(fly(run, 40, true).vy).toBeGreaterThanOrEqual(-MAX_VY);
    });
    it('sinks gently and is caught quickly', () => {
        const run = newRun(3, 'normal');
        // Half a second of letting go from rest: well under two units down, below the fall limit.
        const sunk = fly(run, 30, false);
        expect(sunk.y - run.y).toBeLessThan(1.5);
        expect(sunk.vy).toBeLessThanOrEqual(5);
        // From the fastest fall, holding stops the fall within a third of a second.
        let falling = { ...run, vy: 5 };
        let steps = 0;
        while (falling.vy > 0) {
            falling = step(falling, true).run;
            steps++;
        }
        expect(steps).toBeLessThanOrEqual(20);
    });
    it('scrolls by the speed, faster further in', () => {
        const run = newRun(3, 'normal');
        expect(step(run, false).run.x).toBeCloseTo(scrollSpeed(0, 'normal') / 60);
        expect(scrollSpeed(1000, 'normal')).toBeGreaterThan(scrollSpeed(0, 'normal'));
        expect(scrollSpeed(0, 'calm')).toBeLessThan(scrollSpeed(0, 'normal'));
        expect(scrollSpeed(0, 'fast')).toBeGreaterThan(scrollSpeed(0, 'normal'));
    });
    it('crashes into the floor when never holding, and stays over', () => {
        let run = newRun(3, 'normal');
        let crashed = false;
        for (let i = 0; i < 600 && !crashed; i++) {
            const result = step(run, false);
            run = result.run;
            crashed = result.crashed;
        }
        expect(crashed).toBe(true);
        expect(run.over).toBe(true);
        expect(step(run, true).run).toBe(run);
    });
    it('collects a drop once and scores it', () => {
        const seed = 11;
        const slot = Array.from({ length: 50 }, (_, i) => i + 2).find((s) => dropsIn(seed, s, 'normal').length > 0);
        const drop = dropsIn(seed, slot, 'normal')[0];
        // Right next to the drop, hovering.
        const run = { ...newRun(seed, 'normal'), x: drop.x - 0.05, y: drop.y, vy: -0.3 };
        const first = step(run, false);
        expect(first.collected.map((d) => d.id)).toContain(drop.id);
        expect(first.run.drops).toBeGreaterThanOrEqual(1);
        expect(first.run.score).toBe(Math.floor(first.run.x) + first.run.drops * DROP_POINTS);
        const second = step(first.run, false);
        expect(second.collected.map((d) => d.id)).not.toContain(drop.id);
        // Long gone drops are forgotten.
        expect(fly({ ...first.run, x: drop.x + SLOT * 3 }, 1, false).taken).not.toContain(drop.id);
    });
    it('is pushed by the wind', () => {
        const seed = 3;
        const cell = Array.from({ length: 100 }, (_, i) => i).find((c) => (windIn(seed, c)?.strength ?? 0) < 0);
        const wind = windIn(seed, cell);
        const x = wind.x + wind.length / 2;
        expect(windAt(seed, x)).toBeLessThan(0);
        const calm = { ...newRun(seed, 'normal'), x: 10, y: 5 };
        const blown = { ...calm, x };
        // An upwind: letting go, the firefly sinks slower than without wind.
        expect(step(blown, false).run.vy).toBeLessThan(step(calm, false).run.vy);
    });
    it('crashes into a spider web', () => {
        const seed = 7;
        const slot = Array.from({ length: 300 }, (_, i) => i).find((n) => obstacleIn(seed, n, 'normal')?.kind === 'web');
        const web = obstacleIn(seed, slot, 'normal');
        if (web.kind !== 'web')
            throw new Error('no web');
        const before = { ...newRun(seed, 'normal'), x: web.hub.x - 0.05, y: web.hub.y, vy: 0 };
        expect(step(before, false).crashed).toBe(true);
    });
    it('widens the light for a while after a glow drop', () => {
        const seed = 11;
        const slot = Array.from({ length: 50 }, (_, i) => i + 2).find((s) => dropsIn(seed, s, 'normal').length > 0);
        const drop = dropsIn(seed, slot, 'normal')[0];
        const run = { ...newRun(seed, 'normal', 'dark'), x: drop.x - 0.05, y: drop.y, vy: -0.3 };
        const lit = step(run, false).run;
        expect(lit.glow).toBe(GLOW_TIME);
        expect(step(lit, false).run.glow).toBeCloseTo(GLOW_TIME - 1 / 60);
    });
    it('is deterministic', () => {
        const inputs = Array.from({ length: 300 }, (_, i) => i % 7 < 3);
        const play = () => inputs.reduce((run, holding) => step(run, holding).run, newRun(99, 'fast'));
        expect(play()).toEqual(play());
    });
});
describe('parseRun', () => {
    it('restores a saved run and rejects broken ones', () => {
        const run = fly(fly(newRun(5, 'calm'), 20, true), 10, false);
        expect(run.over).toBe(false);
        expect(parseRun(JSON.parse(JSON.stringify(run)))).toEqual(run);
        expect(parseRun({ ...run, over: true })).toBeUndefined();
        expect(parseRun({ ...run, speed: 'turbo' })).toBeUndefined();
        expect(parseRun({ ...run, y: Number.NaN })).toBeUndefined();
        expect(parseRun({ ...run, taken: [-1] })).toBeUndefined();
        // Each mode loads only its own flights.
        const dark = newRun(5, 'normal', 'dark');
        expect(parseRun(JSON.parse(JSON.stringify(dark)), 'dark')).toEqual(dark);
        expect(parseRun(dark, 'endless')).toBeUndefined();
        expect(parseRun(run, 'dark')).toBeUndefined();
        expect(parseRun(null)).toBeUndefined();
    });
});
// One case per speed and seed, so no single case comes close to its time limit under coverage.
describe('fairness', () => {
    const flights = SPEEDS.flatMap((speed) => [1, 2, 3].map((seed) => ({ speed, seed })));
    it.each(flights)('the bot flies 2 km at $speed speed (seed $seed) without crashing', ({ speed, seed }) => {
        const flight = flyTo(newRun(seed, speed), 2000);
        expect(flight.run.over, `${speed}, seed ${seed}, crashed at ${Math.round(flight.run.x)} m`).toBe(false);
        expect(flight.run.drops).toBeGreaterThan(0);
    }, 60_000);
});
