import { describe, expect, it } from 'vitest';
import { WEED_PATIENCE, resolveMove } from '../resolve';
import { BELT, emptyField, fieldCounts } from '../types';
import { at, context, patternBoard, set } from './helpers';
const clears = (phases) => phases.filter((p) => p.type === 'clear');
/** R R B R on row 3: moving (3,3) → (3,2) clears (3,0)–(3,2). */
function threeBoard() {
    return set(patternBoard(), [
        [3, 0, 'R'],
        [3, 1, 'R'],
        [3, 2, 'B'],
        [3, 3, 'R'],
    ]);
}
const play = (board, f) => resolveMove(board, at(3, 3), at(3, 2), context(), f);
describe('frost beds', () => {
    it('need two clears: one layer per clear', () => {
        const f = emptyField();
        f.targets[at(3, 0)] = 2;
        const result = play(threeBoard(), f);
        expect(clears(result.phases)[0].field.targets[at(3, 0)]).toBe(1);
        expect(fieldCounts(clears(result.phases)[0].field).targets).toBe(1);
    });
});
describe('flower pots', () => {
    it('break only from a match of their own kind next to them', () => {
        const own = emptyField();
        own.pots[at(2, 1)] = 1; // red
        const board = threeBoard();
        board[at(2, 1)] = null;
        const result = play(board, own);
        expect(clears(result.phases)[0].field.pots[at(2, 1)]).toBe(0);
        expect(result.summary.potsBroken).toBe(1);
        const other = emptyField();
        other.pots[at(2, 1)] = 5; // blue
        const kept = play(board, other);
        expect(clears(kept.phases)[0].field.pots[at(2, 1)]).toBe(5);
    });
    it('break from any special effect', () => {
        const f = emptyField();
        f.pots[at(3, 6)] = 5;
        const board = set(threeBoard(), [[3, 0, 'Rh']]);
        board[at(3, 6)] = null;
        const result = play(board, f);
        expect(clears(result.phases)[0].field.pots[at(3, 6)]).toBe(0);
    });
});
describe('weeds', () => {
    it('spread after two moves in a row that removed none', () => {
        const f = emptyField();
        f.weeds[at(6, 6)] = 1;
        const board = threeBoard();
        board[at(6, 6)] = null;
        const first = play(board, f);
        expect(first.phases.some((p) => p.type === 'grow')).toBe(false);
        expect(first.field.weedClock).toBe(1);
        const result = play(board, { ...f, weedClock: WEED_PATIENCE - 1 });
        expect(result.field.weedClock).toBe(0);
        const grow = result.phases.find((p) => p.type === 'grow');
        expect(grow).toBeDefined();
        if (grow?.type !== 'grow')
            return;
        expect(grow.from).toBe(at(6, 6));
        expect([at(5, 6), at(6, 5), at(6, 7)]).toContain(grow.to);
        expect(result.field.weeds[grow.to]).toBe(1);
        expect(result.board[grow.to]).toBeNull();
        expect(result.board.some((p) => p?.id === grow.id)).toBe(false);
    });
    it('do not spread in a move that removed weeds', () => {
        const f = { ...emptyField(), weedClock: WEED_PATIENCE - 1 };
        f.weeds[at(2, 1)] = 1;
        f.weeds[at(6, 6)] = 1;
        const board = threeBoard();
        board[at(2, 1)] = null;
        board[at(6, 6)] = null;
        const result = play(board, f);
        expect(result.summary.weedsRemoved).toBeGreaterThanOrEqual(1);
        expect(result.phases.some((p) => p.type === 'grow')).toBe(false);
        expect(result.field.weeds[at(2, 1)]).toBe(0);
        expect(result.field.weedClock).toBe(0);
    });
    it('never grow onto specials or exit cells', () => {
        const f = { ...emptyField(), weedClock: WEED_PATIENCE - 1 };
        f.weeds[at(7, 7)] = 1;
        const board = set(threeBoard(), [[6, 7, 'Rv']]);
        board[at(7, 7)] = null;
        const result = play(board, f);
        expect(result.phases.some((p) => p.type === 'grow')).toBe(false);
    });
});
describe('beehives', () => {
    it('fill up from matches next to them', () => {
        const f = emptyField();
        f.hives[at(2, 1)] = 3;
        const board = threeBoard();
        board[at(2, 1)] = null;
        const result = play(board, f);
        expect(clears(result.phases)[0].field.hives[at(2, 1)]).toBe(2);
        expect(clears(result.phases)[0].bursts).toEqual([]);
    });
    it('burst when full: the area around them is cleared and the cell freed', () => {
        const f = emptyField();
        f.hives[at(2, 1)] = 1;
        const board = threeBoard();
        board[at(2, 1)] = null;
        const result = play(board, f);
        const [first] = clears(result.phases);
        expect(first.bursts).toEqual([at(2, 1)]);
        for (const cell of [at(1, 0), at(1, 1), at(1, 2), at(2, 0), at(2, 2)])
            expect(first.cells).toContain(cell);
        expect(result.summary.hivesFilled).toBe(1);
        expect(result.field.hives[at(2, 1)]).toBe(0);
        expect(result.board[at(2, 1)]).not.toBeNull();
    });
});
describe('conveyor belts', () => {
    it('move every piece on the loop one step after the move', () => {
        const f = emptyField();
        f.belts[at(5, 5)] = BELT.right;
        f.belts[at(5, 6)] = BELT.down;
        f.belts[at(6, 6)] = BELT.left;
        f.belts[at(6, 5)] = BELT.up;
        const result = play(threeBoard(), f);
        const convey = result.phases.find((p) => p.type === 'convey');
        expect(convey).toBeDefined();
        if (convey?.type !== 'convey')
            return;
        expect(convey.moves.map(({ from, to }) => [from, to]).sort((a, b) => a[0] - b[0])).toEqual([
            [at(5, 5), at(5, 6)],
            [at(5, 6), at(6, 6)],
            [at(6, 5), at(5, 5)],
            [at(6, 6), at(6, 5)],
        ]);
        // The phase before the belt moved shows the piece that arrives.
        const before = result.phases[result.phases.indexOf(convey) - 1];
        expect('board' in before && convey.board[at(5, 6)]).toEqual('board' in before && before.board[at(5, 5)]);
    });
});
