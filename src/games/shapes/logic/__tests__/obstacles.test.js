import { describe, expect, it } from 'vitest';
import { createRng } from '@/core/rng';
import { createBoard, findAnyMove, isValidSwap, listMoves, shuffleBoard } from '../board';
import { findMatches } from '../match';
import { createLevelField, getLevel } from '../levels';
import { createRun, playMove } from '../modes';
import { resolveMove } from '../resolve';
import { CLASSIC, ITEM_KIND, SIZE, cellCount, colOf, emptyField, isBlocked, isPlayable, } from '../types';
import { at, context, patternBoard, set } from './helpers';
const clears = (phases) => phases.filter((p) => p.type === 'clear');
const falls = (phases) => phases.filter((p) => p.type === 'fall');
function field(options) {
    const f = emptyField();
    for (const [r, c, hp] of options.crates ?? [])
        f.crates[at(r, c)] = hp;
    for (const [r, c] of options.chains ?? [])
        f.chains[at(r, c)] = 1;
    for (const [r, c] of options.targets ?? [])
        f.targets[at(r, c)] = 1;
    f.itemsPending = options.itemsPending ?? 0;
    f.maxItems = options.maxItems ?? 0;
    return f;
}
const item = (id) => ({ id, kind: ITEM_KIND, special: 'none' });
/** R R B R on row 3: moving (3,3) → (3,2) clears (3,0)–(3,2). */
function threeBoard() {
    return set(patternBoard(), [
        [3, 0, 'R'],
        [3, 1, 'R'],
        [3, 2, 'B'],
        [3, 3, 'R'],
    ]);
}
/** Structural invariants of a stable level board. */
function expectValidLevelBoard(board, f, geo = CLASSIC) {
    expect(board.length).toBe(cellCount(geo));
    for (let cell = 0; cell < cellCount(geo); cell++) {
        if (!isPlayable(geo, cell) || isBlocked(f, cell))
            expect(board[cell], `blocked cell ${cell}`).toBeNull();
        else
            expect(board[cell], `cell ${cell}`).not.toBeNull();
    }
    expect(findMatches(board, geo)).toEqual([]);
    expect(findAnyMove(board, f, geo)).not.toBeNull();
    const ids = board.filter((p) => p !== null).map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
}
describe('chains', () => {
    it('chained pieces cannot be swapped', () => {
        const board = threeBoard();
        const f = field({ chains: [[3, 3]] });
        expect(isValidSwap(board, at(3, 3), at(3, 2), f)).toBe(false);
        expect(resolveMove(board, at(3, 3), at(3, 2), context(), f).valid).toBe(false);
        expect(resolveMove(board, at(3, 3), at(3, 2), context()).valid).toBe(true);
    });
    it('a chained piece in a match loses its chain but stays', () => {
        const board = threeBoard();
        const chained = board[at(3, 0)];
        const f = field({ chains: [[3, 0]] });
        const result = resolveMove(board, at(3, 3), at(3, 2), context(), f);
        expect(result.valid).toBe(true);
        const [first] = clears(result.phases);
        expect(first.cells).toEqual([at(3, 1), at(3, 2)]);
        expect(result.summary.chainsFreed).toBe(1);
        expect(result.field.chains[at(3, 0)]).toBe(0);
        expect(f.chains[at(3, 0)]).toBe(1); // input untouched
        expect(first.board[at(3, 0)]).toEqual(chained);
    });
    it('a special hitting a chained piece frees it without clearing it', () => {
        const board = set(threeBoard(), [[3, 0, 'Rh']]);
        const chained = board[at(3, 6)];
        const f = field({ chains: [[3, 6]] });
        const result = resolveMove(board, at(3, 3), at(3, 2), context(), f);
        const [first] = clears(result.phases);
        expect(first.cells).not.toContain(at(3, 6));
        expect(first.board[at(3, 6)]).toEqual(chained);
        expect(result.field.chains[at(3, 6)]).toBe(0);
    });
    it('chained pieces do not fall; the cell below them is filled by a diagonal slide', () => {
        // Clear (5,2)–(5,4); column 3 has a chained piece at (2,3).
        const board = set(patternBoard(), [
            [5, 2, 'G'],
            [5, 3, 'G'],
            [5, 4, 'B'],
            [5, 5, 'G'],
        ]);
        const chained = board[at(2, 3)];
        const f = field({ chains: [[2, 3]] });
        const result = resolveMove(board, at(5, 5), at(5, 4), context(), f);
        const [fall, slide] = falls(result.phases);
        expect(fall.board[at(2, 3)]).toEqual(chained);
        expect(fall.moves.some((m) => m.from === at(2, 3))).toBe(false);
        // Column 3 below the chain: rows 3–4 fall by one, nothing appears in place …
        expect(fall.board[at(3, 3)]).toBeNull();
        expect(fall.spawned.some((s) => s.cell === at(3, 3))).toBe(false);
        // … the piece above-left slides into the gap (left neighbour first).
        const slid = fall.board[at(2, 2)];
        expect(slide.moves).toEqual([{ from: at(2, 2), to: at(3, 3), id: slid.id }]);
        expect(slide.spawned).toEqual([]);
        expect(slide.board[at(3, 3)]).toEqual(slid);
        // Its old cell is refilled from above by the next wave.
        const after = falls(result.phases).slice(2);
        expect(after.some((p) => p.spawned.some((s) => colOf(s.cell) === 2 && s.fromRow < 0))).toBe(true);
        expect(result.phases.flatMap((p) => (p.type === 'fall' ? p.spawned : [])).every((s) => s.fromRow < 0)).toBe(true);
        expectValidLevelBoard(result.board, result.field);
    });
    it('slides from the right when the left neighbour is blocked', () => {
        // Crates at (2,2) and (2,3): the gap below (2,3) can only be filled from (2,4).
        const board = set(patternBoard(), [
            [5, 2, 'G'],
            [5, 3, 'G'],
            [5, 4, 'B'],
            [5, 5, 'G'],
        ]);
        board[at(2, 2)] = null;
        board[at(2, 3)] = null;
        const f = field({ crates: [[2, 2, 2], [2, 3, 2]] });
        const result = resolveMove(board, at(5, 5), at(5, 4), context(), f);
        const slides = falls(result.phases).flatMap((p) => p.moves.filter((m) => colOf(m.from) !== colOf(m.to)));
        expect(slides.find((m) => m.to === at(3, 3))?.from).toBe(at(2, 4));
        // (3,2) below the left crate takes its piece from (2,1).
        expect(slides.find((m) => m.to === at(3, 2))?.from).toBe(at(2, 1));
        expectValidLevelBoard(result.board, result.field);
    });
    it('cells that no piece can reach get new pieces in place', () => {
        // Row 2 is closed by crates in columns 2–4 and chains elsewhere, so nothing can reach row 3.
        const board = set(patternBoard(), [
            [5, 2, 'G'],
            [5, 3, 'G'],
            [5, 4, 'B'],
            [5, 5, 'G'],
        ]);
        for (const c of [2, 3, 4])
            board[at(2, c)] = null;
        const f = field({
            crates: [2, 3, 4].map((c) => [2, c, 2]),
            chains: [0, 1, 5, 6, 7].map((c) => [2, c]),
        });
        const result = resolveMove(board, at(5, 5), at(5, 4), context(), f);
        const spawned = falls(result.phases).flatMap((p) => p.spawned);
        for (const c of [2, 3, 4]) {
            expect(spawned.find((s) => s.cell === at(3, c))?.fromRow).toBe(3);
        }
        expectValidLevelBoard(result.board, result.field);
    });
    it('a board without obstacles falls in a single phase per cascade', () => {
        const board = set(patternBoard(), [
            [5, 2, 'G'],
            [5, 3, 'G'],
            [5, 4, 'B'],
            [5, 5, 'G'],
        ]);
        const result = resolveMove(board, at(5, 5), at(5, 4), context(), field({}));
        const phases = result.phases.map((p) => p.type).join(' ');
        expect(phases).toContain('fall');
        expect(phases).not.toContain('fall fall');
    });
});
describe('crates', () => {
    it('crate cells hold no piece and block falling', () => {
        const ctx = context(3, 6, 1);
        const f = field({ crates: [[4, 3, 1]] });
        const board = createBoard(ctx, f);
        expect(board[at(4, 3)]).toBeNull();
        expectValidLevelBoard(board, f);
        // Swapping into a crate is impossible.
        expect(isValidSwap(board, at(3, 3), at(4, 3), f)).toBe(false);
    });
    it('a match next to a crate damages it; destroyed crates are refilled', () => {
        const board = threeBoard();
        board[at(2, 1)] = null;
        const f = field({ crates: [[2, 1, 1]] });
        const result = resolveMove(board, at(3, 3), at(3, 2), context(), f);
        expect(result.valid).toBe(true);
        expect(result.summary.cratesDestroyed).toBe(1);
        expect(result.field.crates[at(2, 1)]).toBe(0);
        expect(clears(result.phases)[0].field.crates[at(2, 1)]).toBe(0);
        expectValidLevelBoard(result.board, result.field);
    });
    it('strong crates need two hits', () => {
        const board = threeBoard();
        board[at(2, 1)] = null;
        const f = field({ crates: [[2, 1, 2]] });
        const result = resolveMove(board, at(3, 3), at(3, 2), context(), f);
        expect(result.summary.cratesDestroyed).toBe(0);
        expect(result.field.crates[at(2, 1)]).toBe(1);
        expect(result.board[at(2, 1)]).toBeNull();
    });
    it('specials damage crates in their path', () => {
        const board = set(threeBoard(), [[3, 0, 'Rh']]);
        board[at(3, 6)] = null;
        const f = field({ crates: [[3, 6, 2]] });
        const result = resolveMove(board, at(3, 3), at(3, 2), context(), f);
        expect(result.field.crates[at(3, 6)]).toBe(1);
    });
});
describe('target tiles', () => {
    it('are cleared when the piece on them is cleared', () => {
        const f = field({ targets: [[3, 1], [6, 6]] });
        const result = resolveMove(threeBoard(), at(3, 3), at(3, 2), context(), f);
        expect(result.summary.targetsCleared).toBeGreaterThanOrEqual(1);
        expect(result.field.targets[at(3, 1)]).toBe(0);
    });
});
describe('drop items', () => {
    it('cannot be swapped without a match', () => {
        const board = patternBoard();
        board[at(5, 3)] = item(500);
        const f = field({});
        for (const other of [at(6, 3), at(4, 3), at(5, 4), at(5, 2)]) {
            expect(isValidSwap(board, at(5, 3), other, f)).toBe(false);
            expect(resolveMove(board, at(5, 3), other, context(), f).valid).toBe(false);
            expect(resolveMove(board, other, at(5, 3), context(), f).valid).toBe(false);
        }
    });
    it('are collected at the bottom row and the board is refilled', () => {
        // Bottom row: R R _ R – swapping (7,4) into (7,3) clears the piece below the item.
        const board = set(patternBoard(), [[7, 1, 'R'], [7, 2, 'R'], [7, 4, 'R']]);
        board[at(6, 3)] = item(500);
        const f = field({});
        const result = resolveMove(board, at(7, 4), at(7, 3), context(), f);
        expect(result.valid).toBe(true);
        expect(result.summary.itemsCollected).toBe(1);
        expect(result.phases.some((p) => p.type === 'collect')).toBe(true);
        expect(result.board.some((p) => p?.kind === ITEM_KIND)).toBe(false);
        expectValidLevelBoard(result.board, result.field);
    });
    it('fall when pieces below them are cleared and are immune to specials', () => {
        // Row 3: line special match; item above it at (2,1) and in the row at (3,6).
        const board = set(threeBoard(), [[3, 0, 'Rh']]);
        board[at(2, 1)] = item(500);
        board[at(3, 6)] = item(501);
        const result = resolveMove(board, at(3, 3), at(3, 2), context(), field({}));
        const [first] = clears(result.phases);
        expect(first.cells).not.toContain(at(3, 6));
        const items = result.board.flatMap((p, cell) => (p?.kind === ITEM_KIND ? [cell] : []));
        expect(items).toContain(at(3, 6));
        expect(items).toContain(at(3, 1)); // fell one row
    });
    it('a prism swapped with an item clears the most common kind', () => {
        const board = set(patternBoard(), [[4, 4, '*']]);
        board[at(4, 5)] = item(500);
        const result = resolveMove(board, at(4, 4), at(4, 5), context(), field({}));
        expect(result.valid).toBe(true);
        expect(result.board.some((p) => p?.id === 500)).toBe(true);
        expect(result.summary.cleared).toBeGreaterThan(5);
    });
    it('pending items enter from the top in a middle column', () => {
        const f = field({ itemsPending: 1, maxItems: 1 });
        const result = resolveMove(threeBoard(), at(3, 3), at(3, 2), context(), f);
        expect(result.field.itemsPending).toBe(0);
        const cells = result.board.flatMap((p, cell) => (p?.kind === ITEM_KIND ? [cell] : []));
        expect(cells).toHaveLength(1);
        // Refill slots exist in columns 0–2 only; column 2 is the only middle column among them.
        expect(cells[0] % SIZE).toBe(2);
    });
});
describe('obstacles in play', () => {
    it('shuffling keeps crates, chained pieces and items in place', () => {
        const ctx = context(9, 6, 1);
        const f = field({ crates: [[2, 2, 1]], chains: [[4, 4], [5, 1]] });
        const board = createBoard(ctx, f, [at(1, 6)]);
        const before = board.slice();
        shuffleBoard(board, ctx, f);
        for (const cell of [at(2, 2), at(4, 4), at(5, 1), at(1, 6)])
            expect(board[cell]).toEqual(before[cell]);
        expectValidLevelBoard(board, f);
    });
    it('random play on obstacle levels keeps every invariant and is deterministic', () => {
        for (const level of [3, 4, 5, 7, 9, 11, 13, 14, 17, 20, 24, 27, 33, 41, 50, 64]) {
            const play = () => {
                const rng = createRng(level);
                let run = createRun('levels', 0, level);
                const states = [];
                for (let turn = 0; turn < 25; turn++) {
                    const f = run.level.field;
                    expectValidLevelBoard(run.board, f, run.geo);
                    const moves = listMoves(run.board, f, run.geo);
                    const move = moves[rng.int(moves.length)];
                    const outcome = playMove(run, move.a, move.b);
                    expect(outcome.result.valid).toBe(true);
                    run = { ...outcome.run, level: { ...outcome.run.level, movesLeft: 99 } };
                    states.push(JSON.stringify(run.board.map((p) => p?.id ?? 0)));
                }
                return states;
            };
            expect(play()).toEqual(play());
        }
    });
    it('creates level boards with their layout', () => {
        for (const level of [3, 5, 7, 9]) {
            const def = getLevel(level);
            const run = createRun('levels', 0, level);
            expect(run.level.field).toEqual(createLevelField(def));
            for (const cell of def.layout.itemStart)
                expect(run.board[cell].kind).toBe(ITEM_KIND);
            expectValidLevelBoard(run.board, run.level.field, run.geo);
        }
    });
});
