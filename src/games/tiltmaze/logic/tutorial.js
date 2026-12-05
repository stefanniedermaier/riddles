import { shortestPath } from './maze';
import { newRun } from './physics';
import { EAST, NORTH, SOUTH, WEST } from './types';
const COLS = 4;
const ROWS = 5;
const at = (col, row) => row * COLS + col;
const START = at(0, 0);
const FLAG = at(2, 2);
const HOLE = at(0, 2);
const GOAL = at(3, 4);
/** Open borders between neighbouring cells: the way, the hole beside it, a few dead ends. */
const LINKS = [
    // The way: right, down, left to the flag, on to the turn, down, right to the goal.
    [at(0, 0), at(1, 0)],
    [at(1, 0), at(2, 0)],
    [at(2, 0), at(3, 0)],
    [at(3, 0), at(3, 1)],
    [at(3, 1), at(3, 2)],
    [at(3, 2), at(2, 2)],
    [at(2, 2), at(1, 2)],
    [at(1, 2), at(1, 3)],
    [at(1, 3), at(1, 4)],
    [at(1, 4), at(2, 4)],
    [at(2, 4), at(3, 4)],
    // The hole, straight ahead where the way turns down.
    [at(1, 2), HOLE],
    // Dead ends.
    [at(0, 0), at(0, 1)],
    [at(0, 1), at(1, 1)],
    [at(1, 1), at(2, 1)],
    [at(1, 4), at(0, 4)],
    [at(0, 4), at(0, 3)],
    [at(2, 4), at(2, 3)],
    [at(2, 3), at(3, 3)],
];
/** Time scale of the game in the tutorial (the ball rolls a little slower). */
export const TUTORIAL_PACE = 0.7;
/** A seed for the wood grain only (the maze is not generated). */
export const TUTORIAL_SEED = 28;
function wallsOf(links) {
    const walls = new Uint8Array(COLS * ROWS).fill(NORTH | EAST | SOUTH | WEST);
    for (const [a, b] of links) {
        if (b === a + 1) {
            walls[a] &= ~EAST;
            walls[b] &= ~WEST;
        }
        else if (b === a - 1) {
            walls[a] &= ~WEST;
            walls[b] &= ~EAST;
        }
        else if (b === a + COLS) {
            walls[a] &= ~SOUTH;
            walls[b] &= ~NORTH;
        }
        else {
            walls[a] &= ~NORTH;
            walls[b] &= ~SOUTH;
        }
    }
    return walls;
}
export function tutorialMaze() {
    const walls = wallsOf(LINKS);
    return {
        difficulty: 'medium',
        cols: COLS,
        rows: ROWS,
        walls,
        start: START,
        goal: GOAL,
        holes: [HOLE],
        checkpoints: [FLAG],
        solution: shortestPath(COLS, ROWS, walls, START, GOAL, new Set([HOLE])) ?? [],
        ball: 0.3,
    };
}
export const tutorialStart = (maze) => newRun(maze, TUTORIAL_SEED);
/** At the start of a step the ball lies still (it does not roll on into the next one). */
export const settle = (run) => ({ ...run, vx: 0, vy: 0 });
/** The cells a step points at: the flag, the hole, the goal. */
export function coachCells(target, maze) {
    if (target === 'flag')
        return maze.checkpoints.slice(0, 1);
    if (target === 'hole')
        return maze.holes;
    if (target === 'goal')
        return [maze.goal];
    return [];
}
export const MAZE_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'tiltmaze.tutorial.tilt' },
        {
            kind: 'event',
            text: 'tiltmaze.tutorial.flag',
            target: { kind: 'control', id: 'flag' },
            until: (event) => event.kind === 'checkpoint',
        },
        { kind: 'explain', text: 'tiltmaze.tutorial.holes', target: { kind: 'control', id: 'hole' } },
        {
            kind: 'event',
            text: 'tiltmaze.tutorial.goal',
            target: { kind: 'control', id: 'goal' },
            until: (event) => event.kind === 'goal',
        },
        { kind: 'explain', text: 'tiltmaze.tutorial.sizes' },
    ],
};
