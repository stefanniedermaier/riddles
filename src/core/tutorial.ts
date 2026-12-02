/**
 * Interactive tutorials (plan 28): a script of steps over a game's own state and moves, played
 * on a real board. Pure and framework-free – a tutorial view keeps a `TutorialState` and asks
 * before it applies a move (`offerMove`), tells after it (`afterMove`), forwards events of the
 * real-time games (`reportEvent`) and moves on from explanations (`nextStep`).
 *
 * A step is one idea:
 * - `explain` – text (and a highlighted place); the player taps *Next*;
 * - `act` – waits for the move it asks for; other moves are refused with a short nudge
 *   (or allowed but not counted, `allows`); done after that move or once `doneWhen` holds;
 * - `event` – real-time games: done when the game reports the event.
 *
 * Also the list of games whose tutorial was finished or skipped: it only decides whether the
 * first-start prompt of a lobby appears (the tutorial itself stays reachable from *How to play*).
 */
import type { MessageKey } from './i18n'
import { load, save } from './storage'

/** A place a step points at, in the game's own terms (the view maps it to its board). */
type CoachTarget =
  | { kind: 'cells'; cells: number[] }
  | { kind: 'item'; id: number }
  /** Card piles (and the cards a move picks up: the last `n` of `moved.pile`). */
  | { kind: 'piles'; ids: string[]; moved?: { pile: string; n: number } }
  | { kind: 'control'; id: string }

interface StepBase {
  text: MessageKey
  target?: CoachTarget
}

interface ExplainStep extends StepBase {
  kind: 'explain'
}

interface ActStep<S, M> extends StepBase {
  kind: 'act'
  /** Is this the move the step asks for? */
  expects: (move: M, state: S) => boolean
  /** A move that may be played but does not finish the step. */
  allows?: (move: M, state: S) => boolean
  /** Shown after a refused move. */
  nudge?: MessageKey
  /** Steps of several moves: done when the state satisfies this (after an expected move). */
  doneWhen?: (state: S) => boolean
}

interface EventStep<E> extends StepBase {
  kind: 'event'
  until: (event: E) => boolean
}

export type TutorialStep<S, M, E = never> = ExplainStep | ActStep<S, M> | EventStep<E>

export interface TutorialScript<S, M, E = never> {
  steps: readonly TutorialStep<S, M, E>[]
}

export interface TutorialState {
  index: number
  /** The nudge after a refused move, until the next accepted one. */
  nudge: MessageKey | null
  /** Briefly true after a step was completed by an action (for a small confirmation). */
  praised: boolean
  done: boolean
}

export const startTutorial = (): TutorialState => ({ index: 0, nudge: null, praised: false, done: false })

export function currentStep<S, M, E>(script: TutorialScript<S, M, E>, state: TutorialState): TutorialStep<S, M, E> | null {
  return state.done ? null : (script.steps[state.index] ?? null)
}

function advance<S, M, E>(script: TutorialScript<S, M, E>, state: TutorialState, praised: boolean): TutorialState {
  const index = state.index + 1
  return { index, nudge: null, praised, done: index >= script.steps.length }
}

/**
 * May `move` be played now? Only in an `act` step: the expected move or an allowed one.
 * A refused move sets the step's nudge.
 */
export function offerMove<S, M, E>(
  script: TutorialScript<S, M, E>,
  state: TutorialState,
  move: M,
  game: S,
): { accept: boolean; state: TutorialState } {
  const step = currentStep(script, state)
  if (step?.kind !== 'act') return { accept: false, state }
  if (step.expects(move, game) || step.allows?.(move, game)) return { accept: true, state: { ...state, nudge: null, praised: false } }
  return { accept: false, state: { ...state, nudge: step.nudge ?? null, praised: false } }
}

/** After an accepted move was applied (`game` is the state after it). */
export function afterMove<S, M, E>(
  script: TutorialScript<S, M, E>,
  state: TutorialState,
  move: M,
  before: S,
  game: S,
): TutorialState {
  const step = currentStep(script, state)
  if (step?.kind !== 'act' || !step.expects(move, before)) return state
  if (step.doneWhen && !step.doneWhen(game)) return state
  return advance(script, state, true)
}

/** *Next* on an explanation step. */
export function nextStep<S, M, E>(script: TutorialScript<S, M, E>, state: TutorialState): TutorialState {
  return currentStep(script, state)?.kind === 'explain' ? advance(script, state, false) : state
}

/** An event of a real-time game. */
export function reportEvent<S, M, E>(script: TutorialScript<S, M, E>, state: TutorialState, event: E): TutorialState {
  const step = currentStep(script, state)
  return step?.kind === 'event' && step.until(event) ? advance(script, state, true) : state
}

// --- Finished or skipped tutorials -----------------------------------------------------

const DONE_KEY = 'tutorial:done'

const parseDone = (raw: unknown): string[] | undefined =>
  Array.isArray(raw) && raw.every((id) => typeof id === 'string') ? raw : undefined

export function isTutorialDone(game: string): boolean {
  return load<string[]>(DONE_KEY, [], parseDone).includes(game)
}

export function markTutorialDone(game: string): void {
  const done = load<string[]>(DONE_KEY, [], parseDone)
  if (!done.includes(game)) save(DONE_KEY, [...done, game])
}
