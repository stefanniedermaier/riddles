export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];
/** Grid size per difficulty. */
export const SIZES = { easy: 5, medium: 7, hard: 9, expert: 11 };
/** Inclusive range of colour (pair) counts per difficulty. */
export const COLOR_RANGE = {
    easy: [4, 5],
    medium: [6, 7],
    hard: [7, 9],
    expert: [10, 12],
};
function isDifficulty(value) {
    return DIFFICULTIES.includes(value);
}
function isCellList(value, cells) {
    return Array.isArray(value) && value.every((v) => Number.isInteger(v) && v >= 0 && v < cells);
}
function isPathList(value, colors, cells) {
    return Array.isArray(value) && value.length === colors && value.every((p) => isCellList(p, cells));
}
export function isLinksPuzzle(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const p = value;
    if (!isDifficulty(p.difficulty) || typeof p.seed !== 'number')
        return false;
    if (typeof p.size !== 'number' || p.size !== SIZES[p.difficulty])
        return false;
    const cells = p.size * p.size;
    if (!Array.isArray(p.endpoints) || p.endpoints.length < 2)
        return false;
    const endpointsOk = p.endpoints.every((e, i) => typeof e === 'object' &&
        e !== null &&
        e.color === i &&
        isCellList([e.a, e.b], cells) &&
        e.a !== e.b);
    return endpointsOk && isPathList(p.solution, p.endpoints.length, cells);
}
export function isLinksSave(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const s = value;
    if (!isLinksPuzzle(s.puzzle))
        return false;
    const colors = s.puzzle.endpoints.length;
    const cells = s.puzzle.size * s.puzzle.size;
    return (isPathList(s.paths, colors, cells) &&
        typeof s.elapsedMs === 'number' &&
        typeof s.hintsUsed === 'number' &&
        typeof s.moves === 'number' &&
        (s.lastColor === null || (Number.isInteger(s.lastColor) && s.lastColor < colors)) &&
        Array.isArray(s.undo) &&
        s.undo.every((step) => isPathList(step, colors, cells)));
}
