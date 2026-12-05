export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];
/** Difficulties offered for the 6×6 mini grid. */
export const MINI_DIFFICULTIES = ['easy', 'medium', 'hard'];
export function isDifficulty(value) {
    return typeof value === 'string' && DIFFICULTIES.includes(value);
}
export function isMode(value) {
    return value === 'classic' || value === 'mini';
}
export const sizeOfMode = (mode) => (mode === 'mini' ? 6 : 9);
export function difficultiesOf(mode) {
    return mode === 'mini' ? MINI_DIFFICULTIES : DIFFICULTIES;
}
/** Statistics variant: classic keeps the plain difficulty, mini uses `mini-<difficulty>`. */
export function statVariant(mode, difficulty) {
    return mode === 'mini' ? `mini-${difficulty}` : difficulty;
}
export const TECHNIQUE_IDS = [
    'nakedSingle',
    'hiddenSingle',
    'pointing',
    'claiming',
    'nakedPair',
    'hiddenPair',
    'nakedTriple',
    'hiddenTriple',
    'xWing',
    'xyWing',
    'swordfish',
];
/** Mode of a puzzle, derived from its number of cells. */
export function modeOfPuzzle(puzzle) {
    return puzzle.givens.length === 36 ? 'mini' : 'classic';
}
function isGrid(value, length, max) {
    return (Array.isArray(value) &&
        value.length === length &&
        value.every((v) => Number.isInteger(v) && v >= 0 && v <= max));
}
export function isSudokuPuzzle(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const p = value;
    const length = Array.isArray(p.givens) ? p.givens.length : 0;
    if (length !== 81 && length !== 36)
        return false;
    const size = length === 81 ? 9 : 6;
    return (typeof p.seed === 'number' &&
        isDifficulty(p.difficulty) &&
        isGrid(p.givens, length, size) &&
        isGrid(p.solution, length, size) &&
        p.solution.every((v) => v >= 1) &&
        typeof p.score === 'number' &&
        typeof p.hardestLevel === 'number' &&
        TECHNIQUE_IDS.includes(p.hardestTechnique));
}
function isUndoStep(value, length) {
    if (typeof value !== 'object' || value === null)
        return false;
    const step = value;
    return (Array.isArray(step.changes) &&
        step.changes.every((change) => Array.isArray(change) &&
            change.length === 3 &&
            change.every((v) => Number.isInteger(v) && v >= 0) &&
            change[0] < length) &&
        (step.selected === null || (Number.isInteger(step.selected) && step.selected < length)));
}
export function isSudokuSave(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const s = value;
    if (!isSudokuPuzzle(s.puzzle))
        return false;
    const length = s.puzzle.givens.length;
    const size = length === 81 ? 9 : 6;
    return (isGrid(s.values, length, size) &&
        isGrid(s.notes, length, 0x3fe) &&
        typeof s.elapsedMs === 'number' &&
        typeof s.hintsUsed === 'number' &&
        (s.mistakes === undefined || typeof s.mistakes === 'number') &&
        (s.checked === undefined || (Array.isArray(s.checked) && s.checked.every(Number.isInteger))) &&
        (s.selected === null ||
            (Number.isInteger(s.selected) && s.selected >= 0 && s.selected < length)) &&
        (s.history === undefined ||
            (Array.isArray(s.history) && s.history.every((step) => isUndoStep(step, length)))));
}
