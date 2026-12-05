/**
 * The maze generator: pure and deterministic – the same seed and difficulty always give the
 * same maze (shared links and the daily maze, plan 19).
 *
 * 1. A perfect maze (exactly one way between any two cells) by the recursive backtracker.
 * 2. Hard and Expert: a few inner walls are removed, so there are loops – a hole on the way
 *    can then be avoided.
 * 3. Start in a corner, the goal in the cell farthest from it (along the maze).
 * 4. Holes: first in dead ends off the way (a ball rolling too far falls in), then (Hard,
 *    Expert) on the way itself – only where a way around remains.
 * 5. Checkpoints along the final way.
 * 6. Traps (Hard, Expert): more holes right beside the way, with the wall between removed –
 *    first straight ahead where the way turns (a ball that overshoots the turn falls in), then
 *    beside it. They come last, so Easy and Medium are the mazes they always were.
 * 7. The maze is built lying (landscape, as up to v0.19) and stood up by mirroring it at its
 *    diagonal: the same seed still gives the same maze – shared links and best times made
 *    before stay comparable – only on a portrait board.
 */
import { createRng } from '@/core/rng';
import { EAST, NORTH, SOUTH, SPECS, WEST } from './types';
const SIDES = [
    { bit: NORTH, back: SOUTH, dc: 0, dr: -1 },
    { bit: EAST, back: WEST, dc: 1, dr: 0 },
    { bit: SOUTH, back: NORTH, dc: 0, dr: 1 },
    { bit: WEST, back: EAST, dc: -1, dr: 0 },
];
/** The open neighbours of a cell (no wall between). */
export function openNeighbours(cols, rows, walls, cell) {
    const c = cell % cols;
    const r = Math.floor(cell / cols);
    const result = [];
    for (const side of SIDES) {
        const nc = c + side.dc;
        const nr = r + side.dr;
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows)
            continue;
        if ((walls[cell] & side.bit) === 0)
            result.push(nr * cols + nc);
    }
    return result;
}
function carve(cols, rows, rng) {
    const walls = new Uint8Array(cols * rows).fill(NORTH | EAST | SOUTH | WEST);
    const seen = new Uint8Array(cols * rows);
    const first = rng.int(cols * rows);
    const stack = [first];
    seen[first] = 1;
    while (stack.length) {
        const cell = stack[stack.length - 1];
        const c = cell % cols;
        const r = Math.floor(cell / cols);
        const options = SIDES.filter((side) => {
            const nc = c + side.dc;
            const nr = r + side.dr;
            return nc >= 0 && nr >= 0 && nc < cols && nr < rows && !seen[nr * cols + nc];
        });
        if (!options.length) {
            stack.pop();
            continue;
        }
        const side = rng.pick(options);
        const next = (r + side.dr) * cols + c + side.dc;
        walls[cell] &= ~side.bit;
        walls[next] &= ~side.back;
        seen[next] = 1;
        stack.push(next);
    }
    return walls;
}
/** Removes a share of the inner walls (each between two cells), at random. */
function addLoops(cols, rows, walls, share, rng) {
    if (share <= 0)
        return;
    const inner = [];
    for (let cell = 0; cell < cols * rows; cell++) {
        const c = cell % cols;
        if (c < cols - 1 && walls[cell] & EAST)
            inner.push([cell, EAST, cell + 1, WEST]);
        if (cell + cols < cols * rows && walls[cell] & SOUTH)
            inner.push([cell, SOUTH, cell + cols, NORTH]);
    }
    rng.shuffle(inner);
    const count = Math.round(inner.length * share);
    for (const [a, bit, b, back] of inner.slice(0, count)) {
        walls[a] &= ~bit;
        walls[b] &= ~back;
    }
}
/**
 * Breadth-first distances from `from`, not entering `blocked` cells (−1 = unreachable), and
 * the cell each one was reached from.
 */
export function distances(cols, rows, walls, from, blocked = new Set()) {
    const dist = new Int32Array(cols * rows).fill(-1);
    const prev = new Int32Array(cols * rows).fill(-1);
    dist[from] = 0;
    const queue = [from];
    for (let head = 0; head < queue.length; head++) {
        const cell = queue[head];
        for (const next of openNeighbours(cols, rows, walls, cell)) {
            if (dist[next] !== -1 || blocked.has(next))
                continue;
            dist[next] = dist[cell] + 1;
            prev[next] = cell;
            queue.push(next);
        }
    }
    return { dist, prev };
}
/** The shortest way from `from` to `to` around `blocked`, or `null`. */
export function shortestPath(cols, rows, walls, from, to, blocked = new Set()) {
    const { dist, prev } = distances(cols, rows, walls, from, blocked);
    if (dist[to] === -1)
        return null;
    const path = [to];
    while (path[path.length - 1] !== from)
        path.push(prev[path[path.length - 1]]);
    return path.reverse();
}
/** Cells next to a cell (also through walls). */
function around(cols, rows, cell) {
    const c = cell % cols;
    const r = Math.floor(cell / cols);
    return SIDES.map((side) => [c + side.dc, r + side.dr])
        .filter(([nc, nr]) => nc >= 0 && nr >= 0 && nc < cols && nr < rows)
        .map(([nc, nr]) => nr * cols + nc);
}
/** Mirrors a maze at its diagonal: column ↔ row, north ↔ west, east ↔ south. */
export function transpose(maze) {
    const { cols, rows } = maze;
    const cell = (old) => (old % cols) * rows + Math.floor(old / cols);
    const walls = new Uint8Array(cols * rows);
    for (let old = 0; old < cols * rows; old++) {
        const w = maze.walls[old];
        walls[cell(old)] = (w & NORTH ? WEST : 0) | (w & WEST ? NORTH : 0) | (w & EAST ? SOUTH : 0) | (w & SOUTH ? EAST : 0);
    }
    return {
        ...maze,
        cols: rows,
        rows: cols,
        walls,
        start: cell(maze.start),
        goal: cell(maze.goal),
        holes: maze.holes.map(cell).sort((a, b) => a - b),
        checkpoints: maze.checkpoints.map(cell),
        solution: maze.solution.map(cell),
    };
}
export function generateMaze(seed, difficulty) {
    return transpose(generateLying(seed, difficulty));
}
/** The maze as generated, lying (columns and rows of the spec swapped). */
function generateLying(seed, difficulty) {
    const spec = SPECS[difficulty];
    const cols = spec.rows;
    const rows = spec.cols;
    const rng = createRng(seed);
    const walls = carve(cols, rows, rng);
    addLoops(cols, rows, walls, spec.loops, rng);
    const corners = [0, cols - 1, (rows - 1) * cols, rows * cols - 1];
    const start = rng.pick(corners);
    const { dist } = distances(cols, rows, walls, start);
    let goal = start;
    for (let cell = 0; cell < cols * rows; cell++)
        if (dist[cell] > dist[goal])
            goal = cell;
    // Holes keep away from the start and the goal (and from each other: never side by side).
    const holes = new Set();
    const keepClear = new Set([start, goal, ...around(cols, rows, start), ...around(cols, rows, goal)]);
    const free = (cell) => !keepClear.has(cell) && !holes.has(cell) && around(cols, rows, cell).every((n) => !holes.has(n));
    let path = shortestPath(cols, rows, walls, start, goal);
    // Dead ends off the way first, then other cells off the way.
    const onWay = new Set(path);
    const offWay = rng.shuffle([...Array(cols * rows).keys()].filter((cell) => !onWay.has(cell)));
    const deadEnds = offWay.filter((cell) => openNeighbours(cols, rows, walls, cell).length === 1);
    const others = offWay.filter((cell) => openNeighbours(cols, rows, walls, cell).length > 1);
    const offTarget = spec.holes - spec.onPath;
    for (const cell of [...deadEnds, ...others]) {
        if (holes.size >= offTarget)
            break;
        if (free(cell))
            holes.add(cell);
    }
    // On the way: only where a way around remains.
    let placed = 0;
    for (const cell of rng.shuffle(path.slice(2, -2))) {
        if (placed >= spec.onPath)
            break;
        if (!free(cell))
            continue;
        holes.add(cell);
        const detour = shortestPath(cols, rows, walls, start, goal, holes);
        if (detour) {
            path = detour;
            placed++;
        }
        else {
            holes.delete(cell);
        }
    }
    // Checkpoints evenly along the way (never in a hole: the way goes around them).
    const checkpoints = [];
    for (let k = 1; k <= spec.checkpoints; k++) {
        const index = Math.round((path.length - 1) * (k / (spec.checkpoints + 1)));
        const cell = path[index];
        if (cell !== start && cell !== goal && !checkpoints.includes(cell))
            checkpoints.push(cell);
    }
    if (spec.traps > 0)
        placeTraps(cols, rows, walls, path, holes, checkpoints, free, spec.traps, rng);
    return {
        difficulty,
        cols,
        rows,
        walls,
        start,
        goal,
        holes: [...holes].sort((a, b) => a - b),
        checkpoints,
        solution: path,
        ball: spec.ball,
    };
}
/** Removes the wall between two neighbouring cells. */
function openWall(cols, walls, a, b) {
    const side = SIDES.find((s) => (a % cols) + s.dc === b % cols && Math.floor(a / cols) + s.dr === Math.floor(b / cols));
    walls[a] &= ~side.bit;
    walls[b] &= ~side.back;
}
/**
 * Holes right beside the way, open to it (step 6). A trap never sits on the way, so the way
 * stays as it is; it keeps the distance of every hole (`free`) and stays off the flags, where a
 * ball comes back after a fall.
 */
function placeTraps(cols, rows, walls, path, holes, checkpoints, free, count, rng) {
    const onWay = new Set(path);
    const nearFlag = new Set(checkpoints.flatMap((cell) => [cell, ...around(cols, rows, cell)]));
    const ahead = [];
    const beside = [];
    for (let i = 2; i < path.length - 2; i++) {
        const cell = path[i];
        if (nearFlag.has(cell))
            continue;
        const c = cell % cols;
        const r = Math.floor(cell / cols);
        const pc = path[i - 1] % cols;
        const pr = Math.floor(path[i - 1] / cols);
        const sc = 2 * c - pc;
        const sr = 2 * r - pr;
        const straight = sc >= 0 && sr >= 0 && sc < cols && sr < rows ? sr * cols + sc : -1;
        for (const next of around(cols, rows, cell)) {
            if (onWay.has(next) || nearFlag.has(next))
                continue;
            if (next === straight && path[i + 1] !== straight)
                ahead.push([cell, next]);
            else
                beside.push([cell, next]);
        }
    }
    let placed = 0;
    for (const [cell, trap] of [...rng.shuffle(ahead), ...rng.shuffle(beside)]) {
        if (placed >= count)
            break;
        if (!free(trap))
            continue;
        openWall(cols, walls, cell, trap);
        holes.add(trap);
        placed++;
    }
}
/** Centre of a cell in world units (cell = 1). */
export function centreOf(maze, cell) {
    return { x: (cell % maze.cols) + 0.5, y: Math.floor(cell / maze.cols) + 0.5 };
}
