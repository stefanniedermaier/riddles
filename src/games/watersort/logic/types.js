import { isInt } from '@/core/guards';
export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];
/** Layers per tube. */
export const CAPACITY = 4;
/** Empty tubes at the start. */
export const EMPTY_TUBES = 2;
/** Number of colours per difficulty (one full tube each, plus two empty tubes). */
export const COLORS = { easy: 4, medium: 6, hard: 9, expert: 12 };
function isDifficulty(value) {
    return DIFFICULTIES.includes(value);
}
function isTubes(value, colors, count) {
    if (!Array.isArray(value) || value.length !== count)
        return false;
    const seen = new Array(colors).fill(0);
    for (const tube of value) {
        if (!Array.isArray(tube) || tube.length > CAPACITY)
            return false;
        for (const color of tube) {
            if (!isInt(color) || color < 0 || color >= colors)
                return false;
            seen[color] += 1;
        }
    }
    return seen.every((n) => n === CAPACITY);
}
export function isWaterSortPuzzle(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const p = value;
    if (!isInt(p.seed) || !isDifficulty(p.difficulty) || !isInt(p.colors) || p.colors < 2 || p.colors > 12) {
        return false;
    }
    return isTubes(p.tubes, p.colors, p.colors + EMPTY_TUBES);
}
export function isWaterSortSave(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const s = value;
    if (!isWaterSortPuzzle(s.puzzle))
        return false;
    const count = s.puzzle.tubes.length;
    const inRange = (n) => isInt(n) && n >= 0 && n < count;
    return (isTubes(s.tubes, s.puzzle.colors, count) &&
        Array.isArray(s.history) &&
        s.history.every((m) => typeof m === 'object' &&
            m !== null &&
            inRange(m.from) &&
            inRange(m.to) &&
            isInt(m.amount) &&
            m.amount >= 1 &&
            m.amount <= CAPACITY) &&
        isInt(s.moves) &&
        s.moves >= 0 &&
        typeof s.elapsedMs === 'number' &&
        s.elapsedMs >= 0 &&
        isInt(s.hintsUsed) &&
        s.hintsUsed >= 0);
}
