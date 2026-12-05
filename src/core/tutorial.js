import { load, save } from './storage';
export const startTutorial = () => ({ index: 0, nudge: null, praised: false, done: false });
export function currentStep(script, state) {
    return state.done ? null : (script.steps[state.index] ?? null);
}
function advance(script, state, praised) {
    const index = state.index + 1;
    return { index, nudge: null, praised, done: index >= script.steps.length };
}
/**
 * May `move` be played now? Only in an `act` step: the expected move or an allowed one.
 * A refused move sets the step's nudge.
 */
export function offerMove(script, state, move, game) {
    const step = currentStep(script, state);
    if (step?.kind !== 'act')
        return { accept: false, state };
    if (step.expects(move, game) || step.allows?.(move, game))
        return { accept: true, state: { ...state, nudge: null, praised: false } };
    return { accept: false, state: { ...state, nudge: step.nudge ?? null, praised: false } };
}
/** After an accepted move was applied (`game` is the state after it). */
export function afterMove(script, state, move, before, game) {
    const step = currentStep(script, state);
    if (step?.kind !== 'act' || !step.expects(move, before))
        return state;
    if (step.doneWhen && !step.doneWhen(game))
        return state;
    return advance(script, state, true);
}
/** *Next* on an explanation step. */
export function nextStep(script, state) {
    return currentStep(script, state)?.kind === 'explain' ? advance(script, state, false) : state;
}
/** An event of a real-time game. */
export function reportEvent(script, state, event) {
    const step = currentStep(script, state);
    return step?.kind === 'event' && step.until(event) ? advance(script, state, true) : state;
}
// --- Finished or skipped tutorials -----------------------------------------------------
const DONE_KEY = 'tutorial:done';
const parseDone = (raw) => Array.isArray(raw) && raw.every((id) => typeof id === 'string') ? raw : undefined;
export function isTutorialDone(game) {
    return load(DONE_KEY, [], parseDone).includes(game);
}
export function markTutorialDone(game) {
    const done = load(DONE_KEY, [], parseDone);
    if (!done.includes(game))
        save(DONE_KEY, [...done, game]);
}
