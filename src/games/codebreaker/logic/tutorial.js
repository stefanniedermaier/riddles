import { isConsistent, isValidGuess, score } from './logic';
import { PARAMS } from './types';
/** Red circle, yellow diamond, blue square, orange star. */
export const TUTORIAL_PUZZLE = { seed: 0, difficulty: 'easy', code: [0, 3, 1, 4] };
/** After this many guesses without the code, the tutorial shows it. */
export const REVEAL_AFTER = 6;
export const tutorialStart = () => ({ puzzle: TUTORIAL_PUZZLE, guesses: [] });
export const isCracked = (game) => {
    const last = game.guesses.at(-1);
    return !!last && score(game.puzzle.code, last).exact === PARAMS[game.puzzle.difficulty].positions;
};
/** Is the code shown? Once cracked, or after `REVEAL_AFTER` guesses. */
export const isRevealed = (game) => isCracked(game) || game.guesses.length >= REVEAL_AFTER;
const fits = (move, game) => isValidGuess(move, game.puzzle.difficulty) && isConsistent(move, game.guesses, game.puzzle.code);
export const CODEBREAKER_TUTORIAL = {
    steps: [
        { kind: 'explain', text: 'codebreaker.tutorial.secret', target: { kind: 'control', id: 'secret' } },
        {
            kind: 'act',
            text: 'codebreaker.tutorial.firstGuess',
            target: { kind: 'control', id: 'entry' },
            expects: (move, game) => isValidGuess(move, game.puzzle.difficulty),
        },
        // The view fills in the dots of the first row ({exact}, {partial}).
        { kind: 'explain', text: 'codebreaker.tutorial.dots', target: { kind: 'item', id: 0 } },
        { kind: 'explain', text: 'codebreaker.tutorial.possible', target: { kind: 'control', id: 'possible' } },
        {
            kind: 'act',
            text: 'codebreaker.tutorial.useDots',
            target: { kind: 'control', id: 'entry' },
            expects: fits,
            nudge: 'codebreaker.tutorial.contradicts',
        },
        {
            kind: 'act',
            text: 'codebreaker.tutorial.crack',
            target: { kind: 'control', id: 'hint' },
            expects: fits,
            nudge: 'codebreaker.tutorial.contradicts',
            doneWhen: isCracked,
        },
        { kind: 'explain', text: 'codebreaker.tutorial.done' },
    ],
};
/** A cracked code skips the steps that would ask for more guesses: on to the last one. */
export function finishIfSolved(state, game) {
    const last = CODEBREAKER_TUTORIAL.steps.length - 1;
    return isCracked(game) && !state.done && state.index < last ? { ...state, index: last, nudge: null } : state;
}
