import { describe, expect, it } from 'vitest';
import { dependencyDepth, freeArrows, headOf, parallelNeighbours, rayCells, solveOrder } from '../analysis';
import { generatePuzzle, GROWN_EXTRA, PARAMS } from '../generator';
import { DIFFICULTIES, SIZES, isArrowsPuzzle } from '../types';
describe('arrows generator', () => {
    for (const difficulty of DIFFICULTIES) {
        it(`builds valid, solvable ${difficulty} puzzles inside the difficulty window`, () => {
            const params = PARAMS[difficulty];
            for (const seed of [1, 2, 3]) {
                const puzzle = generatePuzzle(difficulty, seed);
                expect(isArrowsPuzzle(puzzle)).toBe(true); // no overlaps, connected bodies, head direction
                expect(puzzle.size).toBe(SIZES[difficulty]);
                const covered = puzzle.arrows.reduce((sum, arrow) => sum + arrow.cells.length, 0);
                expect(covered / puzzle.size ** 2).toBeGreaterThanOrEqual(params.coverage);
                expect(puzzle.arrows.length).toBeGreaterThanOrEqual(params.arrows[0]);
                expect(puzzle.arrows.length).toBeLessThanOrEqual(params.arrows[1]);
                for (const arrow of puzzle.arrows)
                    expect(arrow.cells.length).toBeLessThanOrEqual(params.maxLength + GROWN_EXTRA);
                expect(solveOrder(puzzle)).toHaveLength(puzzle.arrows.length);
                expect(dependencyDepth(puzzle)).toBe(puzzle.depth);
                expect(puzzle.depth).toBeGreaterThanOrEqual(params.depth[0]);
                expect(puzzle.depth).toBeLessThanOrEqual(params.depth[1]);
            }
        });
    }
    it('leaves only a few arrows free at the start, rarely ones pointing straight out of the edge', () => {
        for (const difficulty of DIFFICULTIES) {
            for (const seed of [1, 2, 3, 4, 5]) {
                const puzzle = generatePuzzle(difficulty, seed);
                expect(freeArrows(puzzle).length).toBeLessThanOrEqual(PARAMS[difficulty].free);
                const edgeOut = puzzle.arrows.filter((arrow) => rayCells(puzzle.size, headOf(arrow), arrow.dir).length === 0);
                expect(edgeOut.length).toBeLessThanOrEqual(PARAMS[difficulty].free);
            }
        }
    });
    it('never puts two heads side by side that point the same way', () => {
        for (const difficulty of DIFFICULTIES) {
            for (let seed = 1; seed <= 20; seed++) {
                expect(parallelNeighbours(generatePuzzle(difficulty, seed))).toEqual([]);
            }
        }
    });
    it('is deterministic per seed', () => {
        expect(generatePuzzle('medium', 42)).toEqual(generatePuzzle('medium', 42));
        expect(generatePuzzle('medium', 42)).not.toEqual(generatePuzzle('medium', 43));
    });
    it('never starts with an empty move list', () => {
        for (const seed of [4, 5, 6]) {
            const puzzle = generatePuzzle('expert', seed);
            expect(solveOrder(puzzle)?.length).toBe(puzzle.arrows.length);
        }
    });
});
