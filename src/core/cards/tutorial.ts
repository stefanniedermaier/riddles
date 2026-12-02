/**
 * Steps shared by the card games' tutorials (plan 28): moving cards from one pile to another,
 * marked on both piles, and free play until the deal is won.
 */
import type { MessageKey } from '@/core/i18n'
import type { TutorialStep } from '@/core/tutorial'

import type { CardRules } from './game'

interface PileMove {
  from: string
  n: number
  to: string
}

const isPileMove = (move: object): move is PileMove => 'from' in move && 'n' in move && 'to' in move

/** An action step: move `n` cards from `from` onto `to` (both piles and the cards marked). */
export function moveStep<S, M extends object>(
  text: MessageKey,
  [from, n, to]: [from: string, n: number, to: string],
  nudge: MessageKey,
): TutorialStep<S, M> {
  return {
    kind: 'act',
    text,
    target: { kind: 'piles', ids: [from, to], moved: { pile: from, n } },
    expects: (move) => isPileMove(move) && move.from === from && move.n === n && move.to === to,
    nudge,
  }
}

/** The last action step: free play – every legal move – until the deal is won. */
export function freePlayStep<S, M>(text: MessageKey, rules: Pick<CardRules<S, M>, 'apply' | 'isWon'>): TutorialStep<S, M> {
  return {
    kind: 'act',
    text,
    expects: (move, state) => rules.apply(state, move) !== null,
    doneWhen: (state) => rules.isWon(state),
  }
}
