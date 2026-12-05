/**
 * Undo history for cell boards: each step stores only the cells it changed with their
 * previous state, so the history stays small enough to persist with the save.
 * Used by Stars and Nonogram; Sudoku keeps its own step format but the same size limit.
 */
import { markRaw } from 'vue';
import { isInt } from './guards';
/** Upper bound of stored steps (oldest are dropped). */
export const MAX_UNDO_STEPS = 500;
/** Cells that differ between `before` and `after`, with their previous state. */
export function diffCells(before, after) {
    const step = [];
    for (let cell = 0; cell < before.length; cell++) {
        if (before[cell] !== after[cell])
            step.push({ cell, from: before[cell] });
    }
    return step;
}
/**
 * An undo history kept out of Vue's reactivity (`markRaw`). Histories are only ever replaced
 * – never changed in place – and only read on undo, so the save's reactive proxy does not need
 * to wrap them; otherwise every move would wrap each stored step in a proxy while copying the
 * history (about ten times the cost of a move with a long history). Replacing the history
 * still triggers whatever reads it (e.g. `canUndo` via `.undo.length`).
 */
export function rawHistory(steps) {
    return markRaw(steps);
}
/**
 * Appends a step (an empty cell step is ignored) and drops the oldest beyond `max`. Returns a
 * new history (`rawHistory`).
 */
export function pushStep(history, step, max = MAX_UNDO_STEPS) {
    if (Array.isArray(step) && step.length === 0)
        return rawHistory(history.slice());
    const next = [...history, step];
    return rawHistory(next.length > max ? next.slice(next.length - max) : next);
}
/** The history without its last step (a new history, `rawHistory`). */
export function dropLastStep(history) {
    return rawHistory(history.slice(0, -1));
}
/** Board after reverting `step`. */
export function revertStep(cells, step) {
    const next = cells.slice();
    for (const { cell, from } of step)
        next[cell] = from;
    return next;
}
/** True if `value` is a valid persisted history for a board of `cellCount` cells. */
export function isCellHistory(value, cellCount, isState) {
    return (Array.isArray(value) &&
        value.every((step) => Array.isArray(step) &&
            step.every((change) => {
                if (typeof change !== 'object' || change === null)
                    return false;
                const { cell, from } = change;
                return isInt(cell) && cell >= 0 && cell < cellCount && isState(from);
            })));
}
