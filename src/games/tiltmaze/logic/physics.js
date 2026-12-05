/**
 * The ball's physics: pure and deterministic. `step` advances a run by one fixed step (`DT`)
 * for a given tilt – the same inputs always give the same run, whichever control produced the
 * tilt (sensor, touch stick or keyboard).
 *
 * World units: a cell is 1 × 1, x to the right, y down, the maze's top left corner at 0, 0.
 * Walls are thin capsules on the cell borders (round ends, so the ball never catches on a
 * joint). Each step is split into `SUBSTEPS`; the speed limit keeps a sub-step far below the
 * ball's radius, so the ball can never pass through a wall.
 */
import { centreOf } from './maze';
import { EAST, NORTH, SOUTH, SPECS, WEST } from './types';
/** One fixed step: 60 Hz. */
export const DT = 1 / 60;
export const SUBSTEPS = 4;
/** Acceleration at full tilt (cells/s²). */
const ACCEL = 9;
/** Rolling friction: speed factor per second. */
const FRICTION = 0.45;
/** Speed limit (cells/s). */
export const V_MAX = 6.5;
/** Share of the speed into a wall that comes back. */
const BOUNCE = 0.35;
/** Half the thickness of a wall. */
export const WALL = 0.06;
/** The ball falls in once its centre is this close to a hole's centre. */
export const HOLE_R = 0.22;
/** Around a hole the floor slopes into it: pull radius and strongest pull (cells/s²). */
const PULL_R = 0.45;
const PULL = 7;
/** The goal hole catches a little more generously. */
const GOAL_R = 0.26;
/** Passing this close to a checkpoint's centre reaches it. */
const CHECKPOINT_R = 0.4;
/** Falling into a hole and coming back takes this long (steps). */
export const FALL_STEPS = 42;
/** The clock starts once the tilt is at least this strong. */
const START_TILT = 0.06;
/** A wall hit at least this fast is reported (sound, vibration). */
const BUMP_SPEED = 1.6;
export function newRun(maze, seed) {
    const { x, y } = centreOf(maze, maze.start);
    return {
        difficulty: maze.difficulty,
        seed,
        x,
        y,
        vx: 0,
        vy: 0,
        checkpoint: -1,
        falls: 0,
        ticks: 0,
        started: false,
        won: false,
        falling: 0,
        holeX: 0,
        holeY: 0,
    };
}
/** Time on the clock (ms). */
export const timeOf = (run) => Math.round((run.ticks * 1000) / 60);
/** Where the ball comes back after a fall. */
function respawnOf(maze, run) {
    const cell = run.checkpoint >= 0 ? maze.checkpoints[run.checkpoint] : undefined;
    return centreOf(maze, cell ?? maze.start);
}
/** The wall segments on the borders of a cell. */
function wallsOf(maze, cell, out) {
    const c = cell % maze.cols;
    const r = Math.floor(cell / maze.cols);
    const w = maze.walls[cell];
    if (w & NORTH)
        out.push({ ax: c, ay: r, bx: c + 1, by: r });
    if (w & SOUTH)
        out.push({ ax: c, ay: r + 1, bx: c + 1, by: r + 1 });
    if (w & WEST)
        out.push({ ax: c, ay: r, bx: c, by: r + 1 });
    if (w & EAST)
        out.push({ ax: c + 1, ay: r, bx: c + 1, by: r + 1 });
}
/** Cells around a point (its own and the eight around it). */
function cellsNear(maze, x, y) {
    const c = Math.floor(x);
    const r = Math.floor(y);
    const cells = [];
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            const nc = c + dc;
            const nr = r + dr;
            if (nc >= 0 && nr >= 0 && nc < maze.cols && nr < maze.rows)
                cells.push(nr * maze.cols + nc);
        }
    }
    return cells;
}
/** Hole cells as a set (cached per maze). */
const holeSets = new WeakMap();
function holeSet(maze) {
    let set = holeSets.get(maze);
    if (!set) {
        set = new Set(maze.holes);
        holeSets.set(maze, set);
    }
    return set;
}
/** Adds the pull of a hole at (hx, hy) to the acceleration. */
function pull(x, y, hx, hy, acc, factor = 1) {
    const dx = hx - x;
    const dy = hy - y;
    const d = Math.hypot(dx, dy);
    if (d >= PULL_R || d < 1e-6)
        return;
    const strength = PULL * factor * (1 - d / PULL_R);
    acc.x += (dx / d) * strength;
    acc.y += (dy / d) * strength;
}
/**
 * One fixed step. While the ball falls, it only counts down the fall and then puts the ball
 * back at the last checkpoint. The clock runs from the first movement on, falls included.
 */
export function step(run, maze, tilt) {
    if (run.won)
        return { run, events: [] };
    const events = [];
    const next = { ...run };
    if (!next.started && Math.hypot(tilt.x, tilt.y) >= START_TILT)
        next.started = true;
    if (next.started)
        next.ticks++;
    if (next.falling > 0) {
        next.falling--;
        if (next.falling === 0) {
            const back = respawnOf(maze, next);
            next.x = back.x;
            next.y = back.y;
            next.vx = 0;
            next.vy = 0;
            events.push({ kind: 'back' });
        }
        return { run: next, events };
    }
    const tx = Math.max(-1, Math.min(1, tilt.x));
    const ty = Math.max(-1, Math.min(1, tilt.y));
    const dt = DT / SUBSTEPS;
    const damp = Math.pow(FRICTION, dt);
    const reach = maze.ball + WALL;
    const holes = holeSet(maze);
    const holePull = SPECS[maze.difficulty].pull ?? 1;
    const goal = centreOf(maze, maze.goal);
    const segments = [];
    let hardest = 0;
    for (let sub = 0; sub < SUBSTEPS; sub++) {
        const acc = { x: tx * ACCEL, y: ty * ACCEL };
        const near = cellsNear(maze, next.x, next.y);
        for (const cell of near) {
            if (holes.has(cell)) {
                const h = centreOf(maze, cell);
                pull(next.x, next.y, h.x, h.y, acc, holePull);
            }
        }
        pull(next.x, next.y, goal.x, goal.y, acc);
        next.vx = (next.vx + acc.x * dt) * damp;
        next.vy = (next.vy + acc.y * dt) * damp;
        const speed = Math.hypot(next.vx, next.vy);
        if (speed > V_MAX) {
            next.vx *= V_MAX / speed;
            next.vy *= V_MAX / speed;
        }
        next.x += next.vx * dt;
        next.y += next.vy * dt;
        // Walls: push the ball out of every capsule it overlaps and bounce off it.
        segments.length = 0;
        for (const cell of near)
            wallsOf(maze, cell, segments);
        for (const s of segments) {
            const sx = s.bx - s.ax;
            const sy = s.by - s.ay;
            const t = Math.max(0, Math.min(1, ((next.x - s.ax) * sx + (next.y - s.ay) * sy) / (sx * sx + sy * sy)));
            const px = s.ax + sx * t;
            const py = s.ay + sy * t;
            const dx = next.x - px;
            const dy = next.y - py;
            const d = Math.hypot(dx, dy);
            if (d >= reach || d < 1e-9)
                continue;
            const nx = dx / d;
            const ny = dy / d;
            next.x = px + nx * reach;
            next.y = py + ny * reach;
            const into = next.vx * nx + next.vy * ny;
            if (into < 0) {
                next.vx -= (1 + BOUNCE) * into * nx;
                next.vy -= (1 + BOUNCE) * into * ny;
                hardest = Math.max(hardest, -into);
            }
        }
        // The goal, then the holes, then the checkpoints.
        if (Math.hypot(next.x - goal.x, next.y - goal.y) < GOAL_R) {
            next.won = true;
            next.x = goal.x;
            next.y = goal.y;
            next.vx = 0;
            next.vy = 0;
            events.push({ kind: 'goal' });
            return { run: next, events };
        }
        for (const cell of cellsNear(maze, next.x, next.y)) {
            if (!holes.has(cell))
                continue;
            const h = centreOf(maze, cell);
            if (Math.hypot(next.x - h.x, next.y - h.y) < HOLE_R) {
                next.falling = FALL_STEPS;
                next.holeX = h.x;
                next.holeY = h.y;
                next.falls++;
                next.vx = 0;
                next.vy = 0;
                events.push({ kind: 'fall' });
                return { run: next, events };
            }
        }
        const following = maze.checkpoints[next.checkpoint + 1];
        if (following !== undefined) {
            const c = centreOf(maze, following);
            if (Math.hypot(next.x - c.x, next.y - c.y) < CHECKPOINT_R) {
                next.checkpoint++;
                events.push({ kind: 'checkpoint', index: next.checkpoint });
            }
        }
    }
    if (hardest >= BUMP_SPEED)
        events.push({ kind: 'bump', speed: hardest });
    return { run: next, events };
}
