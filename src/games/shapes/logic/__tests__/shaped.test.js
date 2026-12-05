import { describe, expect, it } from 'vitest';
import { createBoard, findAnyMove, isValidSwap, shuffleBoard } from '../board';
import { findMatches } from '../match';
import { resolveMove } from '../resolve';
import { SHAPE_TEMPLATES, geometryProblems, templateGeometry } from '../shapes';
import { ITEM_KIND, areAdjacent, cellCount, emptyField, isPlayable } from '../types';
import { context, patternBoardFor, setIn } from './helpers';
const clears = (phases) => phases.filter((p) => p.type === 'clear');
const falls = (phases) => phases.filter((p) => p.type === 'fall');
const template = (id, flipped = false) => templateGeometry(SHAPE_TEMPLATES.find((t) => t.id === id), flipped);
function expectStable(geo, board) {
    expect(board.length).toBe(cellCount(geo));
    board.forEach((piece, cell) => {
        if (isPlayable(geo, cell))
            expect(piece, `cell ${cell}`).not.toBeNull();
        else
            expect(piece, `void ${cell}`).toBeNull();
    });
    expect(findMatches(board, geo)).toEqual([]);
    expect(findAnyMove(board, undefined, geo)).not.toBeNull();
}
describe('board shapes', () => {
    const all = SHAPE_TEMPLATES.flatMap((t) => (t.flip ? [[t, false], [t, true]] : [[t, false]]));
    it.each(all.map(([t, flipped]) => [`${t.id}${flipped ? ' (flipped)' : ''}`, t, flipped]))('%s is a valid board shape', (_name, t, flipped) => {
        const geo = templateGeometry(t, flipped);
        expect(geometryProblems(geo)).toEqual([]);
        for (let seed = 1; seed <= 20; seed++) {
            const ctx = context(seed, 6, 1, geo);
            const board = createBoard(ctx);
            expectStable(geo, board);
            shuffleBoard(board, ctx);
            expectStable(geo, board);
        }
    });
    it('has ids that are unique', () => {
        expect(new Set(SHAPE_TEMPLATES.map((t) => t.id)).size).toBe(SHAPE_TEMPLATES.length);
    });
    it('detects broken shapes', () => {
        expect(geometryProblems({ width: 5, height: 8, mask: new Array(40).fill(1) })).toContain('width');
        const lonely = templateGeometry({ id: 'x', rows: ['#.####.#', ...Array.from({ length: 7 }, () => '########')] });
        expect(geometryProblems(lonely)).toEqual([]);
        const isolated = templateGeometry({ id: 'y', rows: ['##.##.##', '........', ...Array.from({ length: 6 }, () => '########')] });
        expect(geometryProblems(isolated).some((p) => p.startsWith('isolated'))).toBe(true);
        const crooked = templateGeometry({ id: 'z', rows: ['#######.', ...Array.from({ length: 7 }, () => '########')] });
        expect(geometryProblems(crooked).some((p) => p.startsWith('asymmetric'))).toBe(true);
    });
});
describe('void cells', () => {
    const ring = template('ring');
    const at = (geo, row, col) => row * geo.width + col;
    it('cells across a void are no neighbours', () => {
        const board = patternBoardFor(ring);
        expect(areAdjacent(at(ring, 3, 1), at(ring, 3, 2), ring)).toBe(false);
        expect(isValidSwap(board, at(ring, 3, 1), at(ring, 3, 2), undefined, ring)).toBe(false);
        expect(resolveMove(board, at(ring, 3, 1), at(ring, 3, 2), context(1, 6, 10_000, ring)).valid).toBe(false);
    });
    it('pieces fall through a void and the refill enters at the top', () => {
        // Clear (6,2)–(6,4) below the ring's hole.
        const board = setIn(ring, patternBoardFor(ring), [
            [6, 2, 'G'],
            [6, 3, 'G'],
            [6, 4, 'B'],
            [6, 5, 'G'],
        ]);
        const above = board[at(ring, 1, 2)];
        const result = resolveMove(board, at(ring, 6, 5), at(ring, 6, 4), context(1, 6, 10_000, ring));
        expect(result.valid).toBe(true);
        expect(clears(result.phases)[0].cells).toEqual([at(ring, 6, 2), at(ring, 6, 3), at(ring, 6, 4)]);
        const [fall] = falls(result.phases);
        expect(fall.moves).toContainEqual({ from: at(ring, 1, 2), to: at(ring, 6, 2), id: above.id });
        expect(fall.spawned.find((s) => s.cell === at(ring, 0, 2))?.fromRow).toBe(-1);
        const onVoids = result.phases.flatMap((phase) => 'board' in phase ? phase.board.filter((piece, cell) => piece !== null && !isPlayable(ring, cell)) : []);
        expect(onVoids).toEqual([]);
        expectStable(ring, result.board);
    });
    it('columns starting further down are refilled right above their first cell', () => {
        const towers = template('towers');
        // Row 5 spans the whole board; columns 3–5 only have rows 4 and 5.
        const board = setIn(towers, patternBoardFor(towers), [
            [5, 3, 'G'],
            [5, 4, 'G'],
            [5, 5, 'B'],
            [5, 6, 'G'],
        ]);
        const result = resolveMove(board, at(towers, 5, 6), at(towers, 5, 5), context(1, 6, 10_000, towers));
        const [fall] = falls(result.phases);
        for (const col of [3, 4, 5]) {
            expect(fall.moves.find((m) => m.to === at(towers, 5, col))?.from).toBe(at(towers, 4, col));
            expect(fall.spawned.find((s) => s.cell === at(towers, 4, col))?.fromRow).toBe(3);
        }
        expectStable(towers, result.board);
    });
    it('a line special reaches the other side of a void', () => {
        // Column 0, rows 2–4 become R, R (line), R.
        const board = setIn(ring, patternBoardFor(ring), [
            [2, 0, 'R'],
            [3, 0, 'Rh'],
            [4, 0, 'B'],
            [5, 0, 'R'],
        ]);
        const result = resolveMove(board, at(ring, 5, 0), at(ring, 4, 0), context(1, 6, 10_000, ring));
        const [first] = clears(result.phases);
        for (const col of [0, 1, 6, 7])
            expect(first.cells).toContain(at(ring, 3, col));
        expect(first.cells.every((cell) => isPlayable(ring, cell))).toBe(true);
    });
    it('drop items are collected on the lowest playable cell of their column', () => {
        const arch = template('arch');
        // Columns 3 and 4 end in row 2 (the arch opens below).
        const f = emptyField(cellCount(arch));
        const board = setIn(arch, patternBoardFor(arch), [
            [2, 1, 'G'],
            [2, 2, 'G'],
            [2, 3, 'B'],
            [2, 4, 'G'],
        ]);
        board[at(arch, 1, 3)] = { id: 999, kind: ITEM_KIND, special: 'none' };
        const result = resolveMove(board, at(arch, 2, 4), at(arch, 2, 3), context(1, 6, 10_000, arch), f);
        expect(result.valid).toBe(true);
        expect(result.summary.itemsCollected).toBe(1);
        const collect = result.phases.find((p) => p.type === 'collect');
        expect(collect && 'cells' in collect ? collect.cells : []).toEqual([at(arch, 2, 3)]);
    });
});
