import { describe, expect, it } from 'vitest';
import { caveAt, crashes, dropsIn, gapAt, HEIGHT, hitsObstacle, OBSTACLES_FROM, obstacleIn, PASSAGE, RADIUS, SLOT, spiderY, windAt, windIn, } from '../cave';
import { SPEEDS } from '../types';
const SEEDS = [1, 42, 9_999, 123_456_789];
describe('walls', () => {
    it('are the same for the same seed and differ between seeds', () => {
        for (const x of [0, 17.3, 250, 1999.9])
            expect(caveAt(7, x, 'normal')).toEqual(caveAt(7, x, 'normal'));
        expect(caveAt(7, 300, 'normal')).not.toEqual(caveAt(8, 300, 'normal'));
    });
    it('start with a wide, straight entry tunnel', () => {
        const start = caveAt(5, 0, 'normal');
        expect(start.bottom - start.top).toBeGreaterThan(7);
        expect((start.top + start.bottom) / 2).toBeCloseTo(HEIGHT / 2, 0);
    });
    it('narrow with the distance, stay in the field and never close (grotto only, world 1)', () => {
        expect(gapAt(1000, 'normal')).toBeLessThan(gapAt(100, 'normal'));
        expect(gapAt(500, 'calm')).toBeGreaterThan(gapAt(500, 'normal'));
        for (const seed of SEEDS) {
            for (const speed of SPEEDS) {
                for (let x = 0; x < 3000; x += 0.7) {
                    const { top, bottom } = caveAt(seed, x, speed, 1);
                    expect(top).toBeGreaterThan(0);
                    expect(bottom).toBeLessThan(HEIGHT);
                    expect(bottom - top).toBeGreaterThan(3);
                }
            }
        }
    });
});
/**
 * The free vertical room next to an obstacle at its tip – for a spider at the lowest point of
 * its swing (the passage is below it), for a web on its freer side.
 */
function passage(seed, obstacle) {
    if (obstacle.kind === 'web') {
        const { top, bottom } = caveAt(seed, obstacle.hub.x, 'normal', 1);
        const ys = obstacle.points.map((p) => p.y);
        return Math.max(Math.min(...ys) - top, bottom - Math.max(...ys));
    }
    if (obstacle.kind === 'spider') {
        const { bottom } = caveAt(seed, obstacle.x, 'normal', 1);
        return bottom - obstacle.low - obstacle.r;
    }
    if (obstacle.kind !== 'root' && obstacle.kind !== 'rock')
        throw new Error(`no ${obstacle.kind} in the grotto`);
    const tip = obstacle.points[2];
    const { top, bottom } = caveAt(seed, tip.x, 'normal', 1);
    return obstacle.kind === 'root' ? bottom - tip.y : tip.y - top;
}
describe('obstacles', () => {
    it('start after the entry and leave a passage (grotto only, world 1)', () => {
        let seen = 0;
        const kinds = new Set();
        for (const seed of SEEDS) {
            for (let slot = 0; slot < 400; slot++) {
                const obstacle = obstacleIn(seed, slot, 'normal', 1);
                if (!obstacle)
                    continue;
                seen++;
                kinds.add(obstacle.kind);
                expect(slot * SLOT).toBeGreaterThanOrEqual(OBSTACLES_FROM);
                expect(passage(seed, obstacle)).toBeGreaterThanOrEqual(PASSAGE - 0.01);
                // Inside its own slot.
                const xs = obstacle.kind === 'spider' ? [obstacle.x] : obstacle.kind === 'web' ? [obstacle.hub.x] : obstacle.kind === 'root' || obstacle.kind === 'rock' ? obstacle.points.map((p) => p.x) : [];
                for (const x of xs) {
                    expect(x).toBeGreaterThanOrEqual(slot * SLOT);
                    expect(x).toBeLessThan((slot + 1) * SLOT);
                }
            }
        }
        expect(seen).toBeGreaterThan(400);
        expect(kinds).toEqual(new Set(['root', 'rock', 'spider', 'web']));
    });
    it('swing spiders between just under the ceiling and the lowest point that leaves a passage', () => {
        const spider = { kind: 'spider', slot: 0, x: 0, anchor: 1, high: 2, low: 5, r: 0.36, phase: 0, period: 6 };
        expect(spiderY(spider, 0)).toBeCloseTo(2);
        expect(spiderY(spider, 3)).toBeCloseTo(5);
        expect(spiderY(spider, 6)).toBeCloseTo(2);
        // The hitbox follows the swing: at the top now, at the bottom half a swing later.
        expect(hitsObstacle({ x: 0, y: 2.3 }, 0.3, spider)).toBe(true);
        expect(hitsObstacle({ x: 0, y: 5 }, 0.3, spider)).toBe(false);
        const later = { ...spider, phase: Math.PI };
        expect(hitsObstacle({ x: 0, y: 5 }, 0.3, later)).toBe(true);
        expect(hitsObstacle({ x: 0, y: 2.3 }, 0.3, later)).toBe(false);
    });
    it('hang webs on one to three threads – only the web is deadly, not the threads', () => {
        const counts = new Set();
        let webs = 0;
        for (let slot = 30; slot < 400; slot++) {
            const web = obstacleIn(7, slot, 'normal');
            if (web?.kind !== 'web')
                continue;
            webs++;
            counts.add(web.threads.length);
            expect(web.points.length).toBeGreaterThanOrEqual(5);
            // Convex: every corner turns the same way.
            const turns = web.points.map((u, i) => {
                const v = web.points[(i + 1) % web.points.length];
                const w = web.points[(i + 2) % web.points.length];
                return Math.sign((v.x - u.x) * (w.y - v.y) - (v.y - u.y) * (w.x - v.x));
            });
            expect(new Set(turns).size).toBe(1);
            expect(hitsObstacle(web.hub, RADIUS, web)).toBe(true);
            // The first thread always holds it from the ceiling.
            expect(web.threads[0].to.y).toBeLessThan(web.hub.y);
            for (const thread of web.threads) {
                // Each thread starts at a corner of the web and ends in a wall.
                expect(web.points).toContainEqual(thread.from);
                const { top, bottom } = caveAt(7, thread.to.x, 'normal');
                expect(thread.to.y < top || thread.to.y > bottom).toBe(true);
                // Flying through a thread, away from the web, is safe.
                const along = { x: (thread.from.x + thread.to.x) / 2, y: (thread.from.y + thread.to.y) / 2 };
                const far = Math.hypot(along.x - web.hub.x, along.y - web.hub.y) > 1.3;
                expect(far ? hitsObstacle(along, RADIUS, web) : false).toBe(false);
            }
        }
        expect(webs).toBeGreaterThan(3);
        expect(counts).toEqual(new Set([1, 2, 3]));
    });
    it('touch a circle that overlaps them', () => {
        const root = { kind: 'root', slot: 0, points: [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 3 }] };
        expect(hitsObstacle({ x: 1, y: 1 }, 0.3, root)).toBe(true);
        expect(hitsObstacle({ x: 1, y: 3.2 }, 0.3, root)).toBe(true);
        expect(hitsObstacle({ x: 1, y: 3.4 }, 0.3, root)).toBe(false);
        expect(hitsObstacle({ x: 3, y: 1 }, 0.3, root)).toBe(false);
    });
});
describe('wind', () => {
    it('blows up or down over stretches of the grotto, easing in and out (world 1)', () => {
        let up = 0;
        let down = 0;
        for (let cell = 0; cell < 200; cell++) {
            const wind = windIn(3, cell, 'normal', 1);
            if (!wind)
                continue;
            expect(wind.x).toBeGreaterThanOrEqual(160);
            expect(Math.abs(wind.strength)).toBeLessThanOrEqual(6);
            if (wind.strength < 0)
                up++;
            else
                down++;
            expect(wind.kind).toBe('air');
            expect(windAt(3, wind.x + wind.length / 2, 'normal', 1)).toBeCloseTo(wind.strength);
            expect(Math.abs(windAt(3, wind.x + 0.01, 'normal', 1))).toBeLessThan(0.1);
            expect(windAt(3, wind.x - 0.5, 'normal', 1)).toBe(0);
        }
        expect(up).toBeGreaterThan(5);
        expect(down).toBeGreaterThan(5);
        expect(windAt(3, 50, 'normal', 1)).toBe(0);
    });
});
describe('glow drops', () => {
    it('lie in free slots, inside the corridor and never in an obstacle', () => {
        let count = 0;
        for (const seed of SEEDS) {
            for (let slot = 0; slot < 800; slot++) {
                const drops = dropsIn(seed, slot, 'normal');
                expect(drops.length === 0 || obstacleIn(seed, slot, 'normal') === null).toBe(true);
                for (const drop of drops) {
                    count++;
                    expect(crashes(seed, drop, 'normal', RADIUS)).toBe(false);
                    expect(Math.floor(drop.id / 8)).toBe(slot);
                }
            }
        }
        expect(count).toBeGreaterThan(1000);
    });
});
