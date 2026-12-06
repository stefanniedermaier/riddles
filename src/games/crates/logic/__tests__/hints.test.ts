import { describe, expect, it } from 'vitest'

import { cratePath } from '../cratePath'
import { findHint } from '../hints'
import { parseRoom } from '../room'
import { isWon, replay, startPosition } from '../rules'

const ROOM = parseRoom(`
########
#      #
#@ $.  #
#      #
# $   .#
########
`)

describe('crates hints', () => {
  it('gives a plan that solves the room from the start and after a detour', () => {
    for (const moves of ['', 'dd', 'rRl']) {
      const hint = findHint(ROOM, moves)
      expect(hint.kind).toBe('plan')
      if (hint.kind !== 'plan') continue
      expect(isWon(ROOM, replay(ROOM, moves + hint.moves)!.crates)).toBe(true)
    }
  })

  it('reports a dead end and how far back the room is solvable again', () => {
    // The lower crate pushed into the corner (the walk there first).
    const moves = 'drrdL'
    expect(replay(ROOM, moves)).not.toBeNull()
    const hint = findHint(ROOM, moves)
    expect(hint).toEqual({ kind: 'dead', undoTo: 4 })
  })

  it('reports nothing for moves that do not fit the room', () => {
    expect(findHint(ROOM, 'L')).toEqual({ kind: 'unknown' })
  })
})

describe('crates: one crate to a chosen cell', () => {
  it('finds the pushes and walks that bring one crate there', () => {
    const start = startPosition(ROOM)
    const path = cratePath(ROOM, start, ROOM.crates[0]!, ROOM.targets[0]!)
    expect(path).toBe('rR')
    // The lower crate to the far platform: walk round, then four pushes right.
    const far = cratePath(ROOM, start, ROOM.crates[1]!, ROOM.targets[1]!)!
    expect(far.replace(/[lurd]/g, '')).toBe('RRRR')
    expect(replay(ROOM, far)!.crates).toContain(ROOM.targets[1])
  })

  it('refuses a cell the crate cannot reach, a wall and another crate', () => {
    const start = startPosition(ROOM)
    const corner = 4 * ROOM.cols + 1
    expect(cratePath(ROOM, start, ROOM.crates[1]!, ROOM.cols + 1)).toBeNull() // top-left corner: never
    expect(cratePath(ROOM, start, ROOM.crates[1]!, 0)).toBeNull() // wall
    expect(cratePath(ROOM, start, ROOM.crates[1]!, ROOM.crates[0]!)).toBeNull()
    // Into the corner is allowed (the player chose it): a walk of four steps, one push.
    expect(cratePath(ROOM, start, ROOM.crates[1]!, corner)).toMatch(/^[lurd]{4}L$/)
    expect(cratePath(ROOM, start, 5, ROOM.targets[0]!)).toBeNull() // no crate there
    expect(cratePath(ROOM, start, ROOM.crates[0]!, ROOM.crates[0]!)).toBe('')
  })
})
