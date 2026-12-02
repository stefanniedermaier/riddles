import { describe, expect, it } from 'vitest'

import { solve } from '@/core/cards/solver'
import {
  afterMove,
  currentStep,
  nextStep,
  offerMove,
  startTutorial,
  type TutorialScript,
  type TutorialState,
} from '@/core/tutorial'
import { autoFinish, dropMove, rules, tapMove, type Move, type State } from '../rules'
import { FREECELL_TUTORIAL, tutorialStart } from '../tutorial'

const SCRIPT: TutorialScript<State, Move> = FREECELL_TUTORIAL
const PILES = [...['c0', 'c1', 'c2', 'c3'], ...['f0', 'f1', 'f2', 'f3'], ...Array.from({ length: 8 }, (_, i) => `t${i}`)]

const allCards = (state: State): number[] => [...state.t.flat(), ...state.c.filter((c) => c >= 0), ...state.f.flat()]

const pileLength = (state: State, pile: string): number =>
  pile[0] === 'c' ? (state.c[Number(pile[1])]! >= 0 ? 1 : 0) : state.t[Number(pile[1])]!.length

function playMove(game: State, state: TutorialState, move: Move): { game: State; state: TutorialState } {
  const offer = offerMove(SCRIPT, state, move, game)
  expect(offer.accept).toBe(true)
  const next = rules.apply(game, move)!.state
  return { game: next, state: afterMove(SCRIPT, offer.state, move, game, next) }
}

/** A drag of the marked cards onto the other marked pile. */
function dragMove(game: State, target: { ids: string[]; moved?: { pile: string; n: number } }): Move | null {
  const from = target.moved!.pile
  return dropMove(game, from, pileLength(game, from) - target.moved!.n, target.ids.find((id) => id !== from)!)
}

/** A tap on the first marked card, as the tutorial view handles it. */
function tapOn(game: State, state: TutorialState, target: { moved?: { pile: string; n: number } }): Move | null {
  const step = currentStep(SCRIPT, state)
  if (step?.kind !== 'act') return null
  const from = target.moved!.pile
  const at = pileLength(game, from) - target.moved!.n
  for (const to of PILES) {
    const move = dropMove(game, from, at, to)
    if (move && step.expects(move, game)) return move
  }
  return tapMove(game, from, at)
}

function playThrough(input: 'drag' | 'tap'): { game: State; state: TutorialState } {
  let game = tutorialStart()
  let state = startTutorial()
  for (let guard = 0; guard < 100 && !state.done; guard++) {
    const step = currentStep(SCRIPT, state)!
    if (step.kind === 'explain') {
      expect(autoFinish(game)).toBeNull()
      state = nextStep(SCRIPT, state)
      continue
    }
    if (step.kind !== 'act') throw new Error('FreeCell has no event steps')
    const target = step.target?.kind === 'piles' ? step.target : null
    if (target?.moved) {
      // *Finish* only appears in the last, free step.
      expect(autoFinish(game)).toBeNull()
      const move = input === 'drag' ? dragMove(game, target) : tapOn(game, state, target)
      expect(move).not.toBeNull()
      ;({ game, state } = playMove(game, state, move!))
    } else {
      // The game's own *Finish*.
      const moves = autoFinish(game)
      expect(moves).not.toBeNull()
      for (const move of moves!) ({ game, state } = playMove(game, state, move))
    }
  }
  return { game, state }
}

describe('FreeCell tutorial', () => {
  it('starts from a whole deck, ace to nine on the foundations', () => {
    const start = tutorialStart()
    expect(new Set(allCards(start)).size).toBe(52)
    expect(allCards(start).every((id) => id >= 0 && id < 52)).toBe(true)
    expect(start.c).toEqual([-1, -1, -1, -1])
    expect(start.f.every((pile) => pile.length === 9)).toBe(true)
    expect(rules.variants).toContain(start.variant)
    expect(solve(rules, start).moves).not.toBeNull()
  })

  it.each(['drag', 'tap'] as const)('can be played through by %s and the Finish button', (input) => {
    const { game, state } = playThrough(input)
    expect(state.done).toBe(true)
    expect(rules.isWon(game)).toBe(true)
  })

  it('moves the whole run of three at once', () => {
    let game = tutorialStart()
    game = rules.apply(game, { from: 't0', n: 1, to: 'c0' })!.state
    game = rules.apply(game, { from: 't0', n: 1, to: 'f1' })!.state
    // 3 free cells, the empty column is the target: (3 + 1) × 2⁰ = 4 cards.
    expect(dropMove(game, 't2', 1, 't0')).toEqual({ from: 't2', n: 3, to: 't0' })
  })

  it('refuses another move with a nudge', () => {
    const start = tutorialStart()
    let state = nextStep(SCRIPT, startTutorial())
    const offer = offerMove(SCRIPT, state, { from: 't4', n: 1, to: 't3' }, start)
    expect(offer.accept).toBe(false)
    state = offer.state
    expect(state.nudge).toBe('freecell.tutorial.followMarks')
  })
})
