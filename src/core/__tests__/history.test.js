import { describe, expect, it } from 'vitest';
import { computed, isReactive, ref } from 'vue';
import { MAX_UNDO_STEPS, diffCells, dropLastStep, isCellHistory, pushStep, revertStep } from '../history';
const isState = (value) => value === 0 || value === 1 || value === 2;
describe('cell undo history', () => {
    it('records only changed cells and reverts them', () => {
        const before = [0, 1, 2, 0];
        const after = [1, 1, 0, 0];
        const step = diffCells(before, after);
        expect(step).toEqual([
            { cell: 0, from: 0 },
            { cell: 2, from: 2 },
        ]);
        expect(revertStep(after, step)).toEqual(before);
    });
    it('ignores empty steps and caps the history', () => {
        expect(pushStep([], [])).toEqual([]);
        let history = pushStep([], [{ cell: 0, from: 0 }]);
        expect(history).toHaveLength(1);
        for (let i = 0; i < MAX_UNDO_STEPS + 10; i++)
            history = pushStep(history, [{ cell: 1, from: 1 }]);
        expect(history).toHaveLength(MAX_UNDO_STEPS);
        expect(history[0]).toEqual([{ cell: 1, from: 1 }]);
        // Non-array steps (Sudoku) are always kept.
        expect(pushStep([{ a: 1 }], { a: 2 })).toEqual([{ a: 1 }, { a: 2 }]);
    });
    it('reverts several steps in reverse order back to the start', () => {
        let cells = [0, 0, 0];
        let history = pushStep([], diffCells(cells, [1, 0, 0]));
        cells = [1, 0, 0];
        history = pushStep(history, diffCells(cells, [2, 1, 1]));
        cells = [2, 1, 1];
        for (const step of history.toReversed())
            cells = revertStep(cells, step);
        expect(cells).toEqual([0, 0, 0]);
    });
    it('validates persisted history', () => {
        expect(isCellHistory([[{ cell: 3, from: 2 }]], 4, isState)).toBe(true);
        expect(isCellHistory([[{ cell: 4, from: 0 }]], 4, isState)).toBe(false);
        expect(isCellHistory([[{ cell: 1, from: 3 }]], 4, isState)).toBe(false);
        expect(isCellHistory('nope', 4, isState)).toBe(false);
    });
});
describe('histories outside reactivity', () => {
    it('stay raw inside a reactive save, and replacing them still updates readers', () => {
        const game = ref({ undo: [] });
        const canUndo = computed(() => game.value.undo.length > 0);
        expect(canUndo.value).toBe(false);
        game.value.undo = pushStep(game.value.undo, [1]);
        expect(isReactive(game.value.undo)).toBe(false);
        expect(canUndo.value).toBe(true);
        game.value.undo = dropLastStep(game.value.undo);
        expect(isReactive(game.value.undo)).toBe(false);
        expect(canUndo.value).toBe(false);
    });
    it('keeps any number of steps with max = Infinity and serialises like a plain array', () => {
        let history = [];
        for (let i = 0; i < MAX_UNDO_STEPS + 5; i++)
            history = pushStep(history, i, Infinity);
        expect(history).toHaveLength(MAX_UNDO_STEPS + 5);
        expect(JSON.parse(JSON.stringify(pushStep([1], 2)))).toEqual([1, 2]);
    });
});
