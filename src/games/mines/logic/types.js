import { isInt } from '@/core/guards';
export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];
/** Board (portrait, at most 12 columns so cells stay tappable) and mine count per difficulty. */
export const SIZES = {
    easy: { width: 8, height: 10, mines: 12 },
    medium: { width: 9, height: 13, mines: 22 },
    hard: { width: 10, height: 16, mines: 35 },
    expert: { width: 12, height: 18, mines: 50 },
};
export const COVERED = 0;
export const REVEALED = 1;
export const FLAGGED = 2;
function isDifficulty(value) {
    return DIFFICULTIES.includes(value);
}
const isCellList = (value, size) => Array.isArray(value) && value.every((cell) => isInt(cell) && cell >= 0 && cell < size);
export function isMinesPuzzle(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const p = value;
    if (!isInt(p.seed) || !isDifficulty(p.difficulty))
        return false;
    if (!isInt(p.width) || !isInt(p.height) || p.width < 2 || p.height < 2 || p.width * p.height > 1000)
        return false;
    const total = p.width * p.height;
    if (!isCellList(p.mines, total) || p.mines.length === 0 || p.mines.length >= total)
        return false;
    if (new Set(p.mines).size !== p.mines.length)
        return false;
    if (!isInt(p.start) || p.start < 0 || p.start >= total || p.mines.includes(p.start))
        return false;
    return Array.isArray(p.grade) && p.grade.length === 4 && p.grade.every((n) => isInt(n) && n >= 0);
}
export function isMinesSave(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const s = value;
    if (!isMinesPuzzle(s.puzzle))
        return false;
    const total = s.puzzle.width * s.puzzle.height;
    const isCells = (cells) => Array.isArray(cells) && cells.length === total && cells.every((c) => c === 0 || c === 1 || c === 2);
    if (!isCells(s.cells))
        return false;
    if (s.checked !== undefined && !isCellList(s.checked, total))
        return false;
    if (s.hit !== undefined && (!isInt(s.hit) || !s.puzzle.mines.includes(s.hit) || !isCells(s.before))) {
        return false;
    }
    return (isInt(s.actions) &&
        s.actions >= 0 &&
        typeof s.elapsedMs === 'number' &&
        s.elapsedMs >= 0 &&
        isInt(s.hintsUsed) &&
        s.hintsUsed >= 0 &&
        isInt(s.mistakes) &&
        s.mistakes >= 0);
}
