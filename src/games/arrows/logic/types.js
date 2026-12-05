import { isInt } from '@/core/guards';
export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];
/** Board size (cells per side) per difficulty. */
export const SIZES = { easy: 6, medium: 8, hard: 10, expert: 12 };
/** Lives per attempt. */
export const LIVES = 3;
function isDifficulty(value) {
    return DIFFICULTIES.includes(value);
}
/** Step of a direction on a board of `size`: [dRow, dCol]. */
export const DELTAS = {
    0: [-1, 0],
    1: [0, 1],
    2: [1, 0],
    3: [0, -1],
};
/** Direction from cell `a` to the orthogonally adjacent cell `b`, or null. */
function directionBetween(size, a, b) {
    const dr = Math.floor(b / size) - Math.floor(a / size);
    const dc = (b % size) - (a % size);
    for (const dir of [0, 1, 2, 3]) {
        if (DELTAS[dir][0] === dr && DELTAS[dir][1] === dc)
            return dir;
    }
    return null;
}
export function isArrowsPuzzle(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const p = value;
    if (!isInt(p.seed) || !isDifficulty(p.difficulty) || !isInt(p.size) || !isInt(p.depth))
        return false;
    const size = p.size;
    if (size < 2 || size > 20 || !Array.isArray(p.arrows) || p.arrows.length === 0)
        return false;
    const seen = new Set();
    return p.arrows.every((arrow, index) => {
        if (typeof arrow !== 'object' || arrow === null)
            return false;
        const a = arrow;
        if (a.id !== index || ![0, 1, 2, 3].includes(a.dir) || !Array.isArray(a.cells))
            return false;
        if (a.cells.length === 0)
            return false;
        for (let i = 0; i < a.cells.length; i++) {
            const cell = a.cells[i];
            if (!isInt(cell) || cell < 0 || cell >= size * size || seen.has(cell))
                return false;
            seen.add(cell);
            if (i > 0 && directionBetween(size, a.cells[i - 1], cell) === null)
                return false;
        }
        if (a.cells.length > 1) {
            const last = directionBetween(size, a.cells[a.cells.length - 2], a.cells[a.cells.length - 1]);
            if (last !== a.dir)
                return false;
        }
        return true;
    });
}
export function isArrowsSave(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const s = value;
    if (!isArrowsPuzzle(s.puzzle))
        return false;
    const count = s.puzzle.arrows.length;
    return (Array.isArray(s.removed) &&
        s.removed.every((id) => isInt(id) && id >= 0 && id < count) &&
        new Set(s.removed).size === s.removed.length &&
        isInt(s.lives) &&
        s.lives >= 1 &&
        s.lives <= LIVES &&
        isInt(s.actions) &&
        s.actions >= 0 &&
        typeof s.elapsedMs === 'number' &&
        isInt(s.hintsUsed) &&
        s.hintsUsed >= 0);
}
