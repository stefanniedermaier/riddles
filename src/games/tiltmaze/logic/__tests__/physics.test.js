import { describe, expect, it } from 'vitest';
import { playWithBot } from '../bot';
import { centreOf, generateMaze } from '../maze';
import { DT, FALL_STEPS, newRun, step, SUBSTEPS, timeOf, V_MAX, WALL, } from '../physics';
import { parseRun } from '../run';
import { DIFFICULTIES, EAST, NORTH, SOUTH, WEST } from '../types';
/** A small hand-made maze: one open row of `cols` cells, start left, goal right. */
function corridor(cols, holes = [], checkpoints = []) {
    const walls = new Uint8Array(cols).fill(NORTH | SOUTH);
    walls[0] |= WEST;
    walls[cols - 1] |= EAST;
    return {
        difficulty: 'medium',
        cols,
        rows: 1,
        walls,
        start: 0,
        goal: cols - 1,
        holes,
        checkpoints,
        solution: [...Array(cols).keys()],
        ball: 0.3,
    };
}
/** A closed single cell (walls all around, the goal unreachable far away). */
function box() {
    const maze = corridor(6);
    maze.walls[0] = NORTH | SOUTH | WEST | EAST;
    maze.walls[1] |= WEST;
    return maze;
}
function roll(maze, run, tilt, steps) {
    let current = run;
    const events = [];
    for (let i = 0; i < steps; i++) {
        const result = step(current, maze, tilt);
        current = result.run;
        events.push(...result.events);
    }
    return { run: current, events };
}
describe('newRun', () => {
    it('puts the ball at rest in the start cell, clock stopped', () => {
        const maze = corridor(5);
        expect(newRun(maze, 7)).toMatchObject({ x: 0.5, y: 0.5, vx: 0, vy: 0, ticks: 0, started: false, won: false, seed: 7 });
    });
});
describe('step', () => {
    it('does not start the clock while the board is (nearly) level', () => {
        const maze = corridor(5);
        const { run } = roll(maze, newRun(maze, 1), { x: 0.01, y: 0 }, 30);
        expect(run.started).toBe(false);
        expect(run.ticks).toBe(0);
    });
    it('rolls the way it is tilted and starts the clock', () => {
        const maze = corridor(8);
        const { run } = roll(maze, newRun(maze, 1), { x: 1, y: 0 }, 20);
        expect(run.x).toBeGreaterThan(0.6);
        expect(run.vx).toBeGreaterThan(0);
        expect(run.started).toBe(true);
        expect(run.ticks).toBe(20);
        expect(timeOf(run)).toBe(333);
    });
    it('slows down by friction when level again', () => {
        const maze = corridor(12);
        const fast = roll(maze, newRun(maze, 1), { x: 1, y: 0 }, 25).run;
        const later = roll(maze, fast, { x: 0, y: 0 }, 60).run;
        expect(later.vx).toBeLessThan(fast.vx * 0.7);
        expect(later.vx).toBeGreaterThan(0);
    });
    it('never exceeds the speed limit, and a sub-step stays far below the ball radius', () => {
        const maze = generateMaze(3, 'easy');
        const { run } = roll(maze, newRun(maze, 3), { x: 1, y: 1 }, 200);
        expect(Math.hypot(run.vx, run.vy)).toBeLessThanOrEqual(V_MAX + 1e-9);
        expect((V_MAX * DT) / SUBSTEPS).toBeLessThan(maze.ball / 3);
    });
    it('stays inside its cell at full tilt in every direction (no tunnelling) and bounces', () => {
        const maze = box();
        for (const tilt of [
            { x: 1, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: -1 },
            { x: 1, y: 1 },
            { x: -1, y: 0.4 },
        ]) {
            let run = newRun(maze, 1);
            for (let i = 0; i < 300; i++) {
                run = step(run, maze, tilt).run;
                expect(run.x).toBeGreaterThanOrEqual(maze.ball + WALL - 1e-6);
                expect(run.x).toBeLessThanOrEqual(1 - maze.ball - WALL + 1e-6);
                expect(run.y).toBeGreaterThanOrEqual(maze.ball + WALL - 1e-6);
                expect(run.y).toBeLessThanOrEqual(1 - maze.ball - WALL + 1e-6);
            }
        }
    });
    it('reports a hard wall hit, a soft one not', () => {
        const maze = corridor(8);
        const fast = { ...newRun(maze, 1), x: 0.5, vx: -5, started: true };
        const bumped = roll(maze, fast, { x: 0, y: 0 }, 6);
        expect(bumped.events.some((e) => e.kind === 'bump')).toBe(true);
        expect(bumped.run.vx).toBeGreaterThan(0);
        const slow = { ...newRun(maze, 1), x: 0.5, vx: -0.5, started: true };
        expect(roll(maze, slow, { x: 0, y: 0 }, 30).events.some((e) => e.kind === 'bump')).toBe(false);
    });
    it('falls into a hole and comes back at the start, the clock running on', () => {
        const maze = corridor(8, [3]);
        const { run, events } = roll(maze, newRun(maze, 1), { x: 1, y: 0 }, 120);
        expect(events.filter((e) => e.kind === 'fall')).toHaveLength(1);
        expect(run.falls).toBeGreaterThanOrEqual(1);
        const fell = roll(maze, newRun(maze, 1), { x: 1, y: 0 }, 200);
        const index = fell.events.findIndex((e) => e.kind === 'fall');
        expect(index).toBeGreaterThanOrEqual(0);
        expect(fell.events.some((e) => e.kind === 'back')).toBe(true);
        // After a fall the ball is back at the start and at rest.
        let current = newRun(maze, 1);
        while (current.falling === 0)
            current = step(current, maze, { x: 1, y: 0 }).run;
        expect(current).toMatchObject({ holeX: 3.5, holeY: 0.5, vx: 0, vy: 0 });
        const ticks = current.ticks;
        for (let i = 0; i < FALL_STEPS; i++)
            current = step(current, maze, { x: 0, y: 0 }).run;
        expect(current).toMatchObject({ falling: 0, x: 0.5, y: 0.5, vx: 0 });
        expect(current.ticks).toBe(ticks + FALL_STEPS);
    });
    it('comes back at the last checkpoint after a fall', () => {
        const maze = corridor(9, [5], [2]);
        let current = newRun(maze, 1);
        const events = [];
        while (current.falling === 0) {
            const result = step(current, maze, { x: 1, y: 0 });
            current = result.run;
            events.push(...result.events);
        }
        expect(events).toContainEqual({ kind: 'checkpoint', index: 0 });
        for (let i = 0; i < FALL_STEPS; i++)
            current = step(current, maze, { x: 0, y: 0 }).run;
        expect(current).toMatchObject({ x: centreOf(maze, 2).x, y: 0.5, checkpoint: 0 });
    });
    it('wins in the goal hole and then stands still', () => {
        const maze = corridor(5);
        const { run, events } = roll(maze, newRun(maze, 1), { x: 1, y: 0 }, 200);
        expect(run.won).toBe(true);
        expect(events.filter((e) => e.kind === 'goal')).toHaveLength(1);
        expect(run).toMatchObject({ x: 4.5, y: 0.5 });
        expect(step(run, maze, { x: -1, y: 0 }).run).toBe(run);
    });
    it('is deterministic', () => {
        const maze = generateMaze(11, 'hard');
        const tilts = Array.from({ length: 300 }, (_, i) => ({ x: Math.sin(i / 17), y: Math.cos(i / 23) }));
        const play = () => tilts.reduce((run, tilt) => step(run, maze, tilt).run, newRun(maze, 11));
        expect(play()).toEqual(play());
    });
});
describe('bot (fairness of generated mazes)', () => {
    for (const difficulty of DIFFICULTIES) {
        it(`reaches the goal on ${difficulty}`, () => {
            for (let seed = 1; seed <= 25; seed++) {
                const maze = generateMaze(seed * 104729, difficulty);
                const { run } = playWithBot(maze, newRun(maze, seed), 60 * 180);
                expect(run.won, `seed ${seed * 104729}`).toBe(true);
            }
        });
    }
});
describe('parseRun', () => {
    it('accepts a run and rejects broken data', () => {
        const maze = corridor(5);
        const run = roll(maze, newRun(maze, 1), { x: 1, y: 0 }, 10).run;
        expect(parseRun(JSON.parse(JSON.stringify(run)))).toEqual(run);
        expect(parseRun(null)).toBeNull();
        expect(parseRun({ ...run, difficulty: 'insane' })).toBeNull();
        expect(parseRun({ ...run, x: 'a' })).toBeNull();
        expect(parseRun({ ...run, ticks: -1 })).toBeNull();
        expect(parseRun({ ...run, won: 1 })).toBeNull();
    });
});
