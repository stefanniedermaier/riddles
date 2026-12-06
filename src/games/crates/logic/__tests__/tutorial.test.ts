import { describe, expect, it } from 'vitest'

import { afterMove, currentStep, nextStep, offerMove, startTutorial, type TutorialState } from '@/core/tutorial'
import { analyse, stuckCrates } from '../deadlocks'
import { isWon, move } from '../rules'
import { solve } from '../solver'
import {
  applyTutorialMove,
  CRATES_TUTORIAL,
  positionOf,
  TUTORIAL_CELLS,
  TUTORIAL_ROOM,
  tutorialStart,
  type TutorialGame,
  type TutorialMove,
} from '../tutorial'
import { DIRS, isRoom } from '../types'

function play(state: TutorialState, game: TutorialGame, m: TutorialMove) {
  const offer = offerMove(CRATES_TUTORIAL, state, m, game)
  if (!offer.accept) return { accept: false, state: offer.state, game }
  const next = applyTutorialMove(game, m)
  return { accept: true, state: afterMove(CRATES_TUTORIAL, offer.state, m, game, next), game: next }
}

/** Plays a list of letters, each one accepted. */
function playAll(state: TutorialState, game: TutorialGame, moves: TutorialMove[]) {
  for (const m of moves) {
    const result = play(state, game, m)
    expect(result.accept, `move ${m}`).toBe(true)
    ;({ state, game } = result)
  }
  return { state, game }
}

describe('Crates tutorial', () => {
  it('is a valid, solvable room', () => {
    expect(isRoom(TUTORIAL_ROOM)).toBe(true)
    expect(solve(TUTORIAL_ROOM).status).toBe('solved')
    expect(TUTORIAL_ROOM.crates).toEqual([TUTORIAL_CELLS.firstCrate, TUTORIAL_CELLS.lowerCrate])
  })

  it('can be played through, refusing other moves with a nudge', () => {
    let game = tutorialStart()
    let state = nextStep(CRATES_TUTORIAL, startTutorial())
    // Walk: anything but the step right is refused.
    expect(play(state, game, 'd')).toMatchObject({ accept: false, state: { nudge: 'crates.tutorial.walk' } })
    ;({ state, game } = playAll(state, game, ['r', 'R']))
    expect(positionOf(game).crates).toContain(TUTORIAL_CELLS.platform)
    // No pulling: the crate stays when the miner steps away.
    ;({ state, game } = playAll(state, game, ['l']))
    expect(positionOf(game).crates).toContain(TUTORIAL_CELLS.platform)
    // Walk round freely, then the push into the corner – a crate there is stuck.
    expect(play(state, game, 'U').accept).toBe(false)
    ;({ state, game } = playAll(state, game, ['d', 'r', 'd', 'L']))
    expect(stuckCrates(analyse(TUTORIAL_ROOM), positionOf(game).crates)).toEqual([TUTORIAL_CELLS.corner])
    expect(currentStep(CRATES_TUTORIAL, state)?.text).toBe('crates.tutorial.undoPush')
    expect(play(state, game, 'undo').accept).toBe(false)
    ;({ state, game } = playAll(state, game, ['undoPush']))
    expect(positionOf(game).crates).toContain(TUTORIAL_CELLS.lowerCrate)
    // Free play to the end, by the solver's moves.
    const result = solve(TUTORIAL_ROOM, positionOf(game))
    if (result.status !== 'solved') throw new Error('not solvable')
    ;({ state, game } = playAll(state, game, [...result.moves] as TutorialMove[]))
    expect(isWon(TUTORIAL_ROOM, positionOf(game).crates)).toBe(true)
    expect(currentStep(CRATES_TUTORIAL, state)?.text).toBe('crates.tutorial.done')
    state = nextStep(CRATES_TUTORIAL, state)
    expect(state.done).toBe(true)
  })

  it('allows Undo and Undo push in free play, and refuses moves the rules forbid', () => {
    let game = tutorialStart()
    let state = startTutorial()
    for (let i = 0; i < 20 && currentStep(CRATES_TUTORIAL, state)?.text !== 'crates.tutorial.order'; i++) {
      const step = currentStep(CRATES_TUTORIAL, state)!
      if (step.kind === 'explain') {
        state = nextStep(CRATES_TUTORIAL, state)
        continue
      }
      const scripted: Record<string, TutorialMove[]> = {
        'crates.tutorial.walk': ['r'],
        'crates.tutorial.push': ['R'],
        'crates.tutorial.noPull': ['l'],
        'crates.tutorial.corner': ['d', 'r', 'd', 'L'],
        'crates.tutorial.undoPush': ['undoPush'],
      }
      ;({ state, game } = playAll(state, game, scripted[step.text]!))
    }
    const position = positionOf(game)
    // A direction into rock is refused (the miner stands next to the wall here).
    const blocked = DIRS.find((d) => !move(TUTORIAL_ROOM, position, d))!
    expect(play(state, game, blocked).accept).toBe(false)
    const stepped = DIRS.map((d) => move(TUTORIAL_ROOM, position, d)).find((m) => m)!
    const after = play(state, game, stepped.letter)
    expect(after.accept).toBe(true)
    expect(play(after.state, after.game, 'undo').accept).toBe(true)
    expect(play(after.state, after.game, 'undoPush').accept).toBe(true)
  })
})
