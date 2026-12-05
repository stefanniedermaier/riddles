import { isInt } from '@/core/guards';
export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];
export const PARAMS = {
    easy: { positions: 4, colors: 6, repeats: false, guesses: 10 },
    medium: { positions: 4, colors: 6, repeats: true, guesses: 10 },
    hard: { positions: 5, colors: 7, repeats: true, guesses: 10 },
    expert: { positions: 6, colors: 8, repeats: true, guesses: 12 },
};
function isDifficulty(value) {
    return DIFFICULTIES.includes(value);
}
function isCode(value, params) {
    return (Array.isArray(value) &&
        value.length === params.positions &&
        value.every((color) => isInt(color) && color >= 0 && color < params.colors));
}
export function isCodePuzzle(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const p = value;
    return isInt(p.seed) && isDifficulty(p.difficulty) && isCode(p.code, PARAMS[p.difficulty]);
}
export function isCodeSave(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const s = value;
    if (!isCodePuzzle(s.puzzle))
        return false;
    const params = PARAMS[s.puzzle.difficulty];
    return (Array.isArray(s.guesses) &&
        s.guesses.length < params.guesses &&
        s.guesses.every((guess) => isCode(guess, params)) &&
        Array.isArray(s.current) &&
        s.current.length === params.positions &&
        s.current.every((color) => color === null || (isInt(color) && color >= 0 && color < params.colors)) &&
        typeof s.elapsedMs === 'number' &&
        s.elapsedMs >= 0 &&
        isInt(s.hintsUsed) &&
        s.hintsUsed >= 0);
}
