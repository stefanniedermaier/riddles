import { describe, expect, it } from 'vitest';
import { gridAreaOf, gridCursorTarget } from '../grid';
describe('gridCursorTarget', () => {
    it('moves with the arrow keys and stops at the edges', () => {
        // 4 columns × 3 rows; cell 5 = row 1, column 1.
        expect(gridCursorTarget({ key: 'ArrowUp' }, 5, 4, 3)).toBe(1);
        expect(gridCursorTarget({ key: 'ArrowDown' }, 5, 4, 3)).toBe(9);
        expect(gridCursorTarget({ key: 'ArrowLeft' }, 5, 4, 3)).toBe(4);
        expect(gridCursorTarget({ key: 'ArrowRight' }, 5, 4, 3)).toBe(6);
        expect(gridCursorTarget({ key: 'ArrowUp' }, 2, 4, 3)).toBe(2);
        expect(gridCursorTarget({ key: 'ArrowDown' }, 9, 4, 3)).toBe(9);
        expect(gridCursorTarget({ key: 'ArrowLeft' }, 4, 4, 3)).toBe(4);
        expect(gridCursorTarget({ key: 'ArrowRight' }, 7, 4, 3)).toBe(7);
    });
    it('is square without a height', () => {
        expect(gridCursorTarget({ key: 'ArrowDown' }, 6, 3)).toBe(6);
        expect(gridCursorTarget({ key: 'ArrowDown' }, 3, 3)).toBe(6);
    });
    it('ignores other keys and arrows with Ctrl, ⌘ or Alt', () => {
        expect(gridCursorTarget({ key: 'Enter' }, 0, 3)).toBeNull();
        expect(gridCursorTarget({ key: 'ArrowRight', ctrlKey: true }, 0, 3)).toBeNull();
        expect(gridCursorTarget({ key: 'ArrowRight', metaKey: true }, 0, 3)).toBeNull();
        expect(gridCursorTarget({ key: 'ArrowRight', altKey: true }, 0, 3)).toBeNull();
    });
});
describe('gridAreaOf', () => {
    it('spans the rows and columns of the cells (1-based, end exclusive)', () => {
        expect(gridAreaOf([7, 8, 13], 6)).toEqual({ gridRow: '2 / 4', gridColumn: '2 / 4' });
        expect(gridAreaOf([0], 5)).toEqual({ gridRow: '1 / 2', gridColumn: '1 / 2' });
        expect(gridAreaOf([], 5)).toBeNull();
    });
});
