import { describe, expect, it } from 'vitest';
import { distances, generateMaze, openNeighbours, shortestPath, transpose } from '../maze';
import { DIFFICULTIES, EAST, NORTH, SOUTH, SPECS, WEST } from '../types';
const SEEDS = Array.from({ length: 40 }, (_, i) => 1000 + i * 7919);
function edgesOf(maze) {
    let edges = 0;
    for (let cell = 0; cell < maze.cols * maze.rows; cell++)
        edges += openNeighbours(maze.cols, maze.rows, maze.walls, cell).length;
    return edges / 2;
}
const near = (maze, a, b) => Math.abs((a % maze.cols) - (b % maze.cols)) + Math.abs(Math.floor(a / maze.cols) - Math.floor(b / maze.cols)) <= 1;
describe('generateMaze', () => {
    it('gives the same maze for the same seed', () => {
        for (const difficulty of DIFFICULTIES) {
            expect(generateMaze(42, difficulty)).toEqual(generateMaze(42, difficulty));
        }
        expect(generateMaze(42, 'hard')).not.toEqual(generateMaze(43, 'hard'));
    });
    it('is always portrait, with the size of its difficulty', () => {
        for (const difficulty of DIFFICULTIES) {
            const maze = generateMaze(5, difficulty);
            expect(maze.cols).toBe(SPECS[difficulty].cols);
            expect(maze.rows).toBe(SPECS[difficulty].rows);
            expect(maze.rows).toBeGreaterThan(maze.cols);
        }
    });
    it('mirrors at the diagonal and back to the same maze', () => {
        for (const difficulty of DIFFICULTIES) {
            const maze = generateMaze(11, difficulty);
            const lying = transpose(maze);
            expect(lying.cols).toBe(maze.rows);
            expect(lying.rows).toBe(maze.cols);
            expect(edgesOf(lying)).toBe(edgesOf(maze));
            expect(transpose(lying)).toEqual(maze);
        }
    });
    it('has consistent walls and a closed outer border', () => {
        for (const seed of SEEDS.slice(0, 10)) {
            const { cols, rows, walls } = generateMaze(seed, 'expert');
            const has = (cell, bit) => (walls[cell] & bit) !== 0;
            for (let c = 0; c < cols; c++) {
                expect(has(c, NORTH)).toBe(true);
                expect(has((rows - 1) * cols + c, SOUTH)).toBe(true);
            }
            for (let r = 0; r < rows; r++) {
                expect(has(r * cols, WEST)).toBe(true);
                expect(has(r * cols + cols - 1, EAST)).toBe(true);
            }
            for (let cell = 0; cell < cols * rows; cell++) {
                const c = cell % cols;
                const r = Math.floor(cell / cols);
                const eastMatches = c === cols - 1 || has(cell, EAST) === has(cell + 1, WEST);
                const southMatches = r === rows - 1 || has(cell, SOUTH) === has(cell + cols, NORTH);
                expect(eastMatches && southMatches).toBe(true);
            }
        }
    });
    it('is a perfect maze without loops on Easy and Medium-like sizes', () => {
        for (const seed of SEEDS) {
            const maze = generateMaze(seed, 'easy');
            const cells = maze.cols * maze.rows;
            expect(edgesOf(maze)).toBe(cells - 1);
            const { dist } = distances(maze.cols, maze.rows, maze.walls, maze.start);
            expect([...dist].every((d) => d >= 0)).toBe(true);
        }
    });
    it('adds loops on Hard and Expert', () => {
        const maze = generateMaze(9, 'expert');
        expect(edgesOf(maze)).toBeGreaterThan(maze.cols * maze.rows - 1);
    });
    it('starts in a corner and puts the goal in the farthest cell', () => {
        for (const seed of SEEDS) {
            const maze = generateMaze(seed, 'medium');
            const corners = [0, maze.cols - 1, (maze.rows - 1) * maze.cols, maze.rows * maze.cols - 1];
            expect(corners).toContain(maze.start);
            const { dist } = distances(maze.cols, maze.rows, maze.walls, maze.start);
            expect(dist[maze.goal]).toBe(Math.max(...dist));
        }
    });
    it('has no holes on Easy and holes from Medium on', () => {
        for (const seed of SEEDS) {
            expect(generateMaze(seed, 'easy').holes).toEqual([]);
            expect(generateMaze(seed, 'medium').holes.length).toBeGreaterThan(0);
        }
    });
    it('keeps holes away from start, goal, checkpoints and each other', () => {
        for (const difficulty of DIFFICULTIES) {
            for (const seed of SEEDS) {
                const maze = generateMaze(seed, difficulty);
                expect(maze.holes.length).toBeLessThanOrEqual(SPECS[difficulty].holes + SPECS[difficulty].traps);
                for (const hole of maze.holes) {
                    expect(near(maze, hole, maze.start)).toBe(false);
                    expect(near(maze, hole, maze.goal)).toBe(false);
                    expect(maze.checkpoints).not.toContain(hole);
                    expect(maze.holes.filter((other) => other !== hole && near(maze, hole, other))).toEqual([]);
                }
            }
        }
    });
    it('always leaves a way around the holes – the solution', () => {
        for (const difficulty of DIFFICULTIES) {
            for (const seed of SEEDS) {
                const maze = generateMaze(seed, difficulty);
                const holes = new Set(maze.holes);
                expect(maze.solution[0]).toBe(maze.start);
                expect(maze.solution[maze.solution.length - 1]).toBe(maze.goal);
                expect(maze.solution.some((cell) => holes.has(cell))).toBe(false);
                for (let i = 1; i < maze.solution.length; i++) {
                    expect(openNeighbours(maze.cols, maze.rows, maze.walls, maze.solution[i - 1])).toContain(maze.solution[i]);
                }
                // A shortest way (with loops, another one of the same length may exist).
                expect(shortestPath(maze.cols, maze.rows, maze.walls, maze.start, maze.goal, holes)).toHaveLength(maze.solution.length);
            }
        }
    });
    it('puts some holes on the shortest way on Hard and Expert (with a way around)', () => {
        let onWay = 0;
        for (const seed of SEEDS) {
            const maze = generateMaze(seed, 'expert');
            const plain = shortestPath(maze.cols, maze.rows, maze.walls, maze.start, maze.goal);
            onWay += maze.holes.filter((hole) => plain.includes(hole)).length;
        }
        expect(onWay).toBeGreaterThan(SEEDS.length);
    });
    it('puts traps right beside the way on Hard and Expert: open to it, often straight ahead of a turn', () => {
        for (const difficulty of ['hard', 'expert']) {
            let traps = 0;
            let ahead = 0;
            for (const seed of SEEDS) {
                const maze = generateMaze(seed, difficulty);
                const { cols, rows, walls, solution } = maze;
                const holes = new Set(maze.holes);
                for (let i = 1; i < solution.length - 1; i++) {
                    const cell = solution[i];
                    const open = openNeighbours(cols, rows, walls, cell).filter((next) => holes.has(next));
                    traps += open.length;
                    const straight = 2 * cell - solution[i - 1];
                    if (solution[i + 1] !== straight && open.includes(straight))
                        ahead++;
                }
            }
            expect(traps / SEEDS.length).toBeGreaterThanOrEqual(SPECS[difficulty].traps * 0.7);
            expect(ahead / SEEDS.length).toBeGreaterThanOrEqual(SPECS[difficulty].traps * 0.4);
        }
    });
    it('has no traps on Easy and Medium', () => {
        for (const seed of SEEDS) {
            for (const difficulty of ['easy', 'medium']) {
                const maze = generateMaze(seed, difficulty);
                expect(maze.holes.length).toBeLessThanOrEqual(SPECS[difficulty].holes);
            }
        }
    });
    it('places the checkpoints of its difficulty in order along the way', () => {
        for (const difficulty of DIFFICULTIES) {
            for (const seed of SEEDS.slice(0, 10)) {
                const maze = generateMaze(seed, difficulty);
                expect(maze.checkpoints).toHaveLength(SPECS[difficulty].checkpoints);
                const positions = maze.checkpoints.map((cell) => maze.solution.indexOf(cell));
                expect(positions.every((p) => p > 0)).toBe(true);
                expect([...positions].sort((a, b) => a - b)).toEqual(positions);
            }
        }
    });
});
