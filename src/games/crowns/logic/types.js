import { isCellHistory } from '@/core/history';
export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];
/** Grid sizes per difficulty (Medium picks one of the two at random). */
export const SIZES = {
    easy: [6],
    medium: [7, 8],
    hard: [9],
    expert: [10],
};
export const EMPTY = 0;
export const MARK = 1;
export const CROWN = 2;
const isCellState = (value) => value === EMPTY || value === MARK || value === CROWN;
function isIntArray(value, length, max) {
    return (Array.isArray(value) &&
        value.length === length &&
        value.every((v) => Number.isInteger(v) && v >= 0 && v < max));
}
export function isCrownsPuzzle(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const p = value;
    return (typeof p.seed === 'number' &&
        DIFFICULTIES.includes(p.difficulty) &&
        typeof p.size === 'number' &&
        p.size >= 4 &&
        p.size <= 12 &&
        isIntArray(p.regions, p.size * p.size, p.size) &&
        isIntArray(p.solution, p.size, p.size) &&
        typeof p.hardestLevel === 'number');
}
export function isCrownsSave(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const s = value;
    return (isCrownsPuzzle(s.puzzle) &&
        isIntArray(s.cells, s.puzzle.size * s.puzzle.size, 3) &&
        typeof s.elapsedMs === 'number' &&
        typeof s.hintsUsed === 'number' &&
        (s.mistakes === undefined || typeof s.mistakes === 'number') &&
        (s.checked === undefined || (Array.isArray(s.checked) && s.checked.every(Number.isInteger))) &&
        (s.undo === undefined || isCellHistory(s.undo, s.puzzle.size * s.puzzle.size, isCellState)));
}
