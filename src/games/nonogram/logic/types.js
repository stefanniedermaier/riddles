import { isCellHistory } from '@/core/history';
export const DIFFICULTIES = ['easy', 'medium', 'hard'];
/**
 * Grid size per difficulty (columns × rows). At most 10 columns, Hard is portrait (10 × 15):
 * wider grids plus clues leave cells on a 360 px wide phone too small to tap reliably.
 */
export const SIZES = {
    easy: { width: 5, height: 5 },
    medium: { width: 10, height: 10 },
    hard: { width: 10, height: 15 },
};
/** Inclusive range of the share of filled cells per difficulty. */
export const DENSITY = {
    easy: [0.52, 0.68],
    medium: [0.48, 0.62],
    hard: [0.45, 0.58],
};
/** Player marks. */
export const UNKNOWN = 0;
export const FILLED = 1;
export const CROSSED = 2;
const isCellMark = (value) => value === UNKNOWN || value === FILLED || value === CROSSED;
function isDifficulty(value) {
    return DIFFICULTIES.includes(value);
}
function isClueList(value, count, max) {
    return (Array.isArray(value) &&
        value.length === count &&
        value.every((clue) => Array.isArray(clue) && clue.every((n) => Number.isInteger(n) && n > 0 && n <= max)));
}
export function isNonogramPuzzle(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const p = value;
    if (!isDifficulty(p.difficulty) || typeof p.seed !== 'number' || typeof p.passes !== 'number') {
        return false;
    }
    const { width, height } = SIZES[p.difficulty];
    return (p.width === width &&
        p.height === height &&
        Array.isArray(p.solution) &&
        p.solution.length === width * height &&
        p.solution.every((v) => v === 0 || v === 1) &&
        isClueList(p.rowClues, height, width) &&
        isClueList(p.colClues, width, height));
}
function isMarkList(value, length) {
    return Array.isArray(value) && value.length === length && value.every((v) => v === 0 || v === 1 || v === 2);
}
export function isNonogramSave(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const s = value;
    if (!isNonogramPuzzle(s.puzzle))
        return false;
    const cells = s.puzzle.width * s.puzzle.height;
    return (isMarkList(s.cells, cells) &&
        typeof s.elapsedMs === 'number' &&
        typeof s.hintsUsed === 'number' &&
        typeof s.mistakes === 'number' &&
        (s.checked === undefined || (Array.isArray(s.checked) && s.checked.every(Number.isInteger))) &&
        isCellHistory(s.undo, cells, isCellMark));
}
