import { describe, expect, it } from 'vitest'

import { analyse, deadSquares, isDeadlocked, stuckCrates } from '../deadlocks'
import { isFloor, neighbour, OPPOSITE, parseRoom } from '../room'
import { isWon, replay } from '../rules'
import { solve, type SolveResult, walkRegion } from '../solver'
import { DIRS, type Room } from '../types'

function movesOf(result: SolveResult): string {
  if (result.status !== 'solved') throw new Error(`Not solved: ${result.status}`)
  return result.moves
}

/** Plain breadth-first search over pushes, no pruning – the reference for push counts. */
function bruteForcePushes(room: Room): number | null {
  const key = (crates: number[], player: number) => {
    const sorted = [...crates].sort((a, b) => a - b)
    return `${sorted.join(',')}|${walkRegion(room, player, new Set(sorted)).min}`
  }
  const targets = new Set(room.targets)
  let frontier = [{ crates: [...room.crates], player: room.player }]
  const seen = new Set([key(room.crates, room.player)])
  for (let depth = 0; frontier.length > 0 && depth < 60; depth++) {
    const next: typeof frontier = []
    for (const state of frontier) {
      if (state.crates.every((c) => targets.has(c))) return depth
      const set = new Set(state.crates)
      const { seen: walk } = walkRegion(room, state.player, set)
      for (const crate of state.crates) {
        for (const dir of DIRS) {
          const stand = neighbour(room, crate, OPPOSITE[dir])
          const to = neighbour(room, crate, dir)
          if (stand < 0 || !walk[stand] || !isFloor(room, to) || set.has(to)) continue
          const crates = state.crates.map((c) => (c === crate ? to : c))
          const k = key(crates, crate)
          if (seen.has(k)) continue
          seen.add(k)
          next.push({ crates, player: crate })
        }
      }
    }
    frontier = next
  }
  return null
}

const ROOMS = [
  `
#######
#@ $ .#
#######
`,
  `
#######
#     #
# $#  #
#@  . #
#######
`,
  `
########
#      #
# $ $. #
#@ #  .#
########
`,
  `
#######
#.  # #
# $   #
#  #$ #
## @ .#
-#####
`,
  `
-#######
-#  .  #
## $#$ #
#  .   #
# @ #$##
#   . #
#######
`,
]

describe('crates deadlocks', () => {
  it('marks corners and walls without a target as dead squares', () => {
    const room = parseRoom(`
#######
#   . #
#  $  #
#@    #
#######
`)
    const dead = deadSquares(room)
    const at = (col: number, row: number) => dead[row * room.cols + col]
    expect(at(1, 1)).toBe(1) // corner
    expect(at(5, 3)).toBe(1) // corner
    expect(at(2, 3)).toBe(1) // bottom wall, no target along it
    expect(at(1, 2)).toBe(1) // left wall, no target along it
    expect(at(2, 1)).toBe(0) // top wall with the target on it
    expect(at(3, 2)).toBe(0)
    expect(at(4, 1)).toBe(0) // the target itself
  })

  it('finds a 2 × 2 block of crates frozen', () => {
    const room = parseRoom(`
########
#  ..  #
#  ..  #
#  $$  #
#@ $$  #
########
`)
    const info = analyse(room)
    const crates = new Set(room.crates)
    for (const c of room.crates) expect(isDeadlocked(info, crates, c)).toBe(true)
    expect(stuckCrates(info, room.crates)).toEqual(room.crates)
  })

  it('does not count frozen crates on their targets', () => {
    const room = parseRoom(`
######
#@   #
# ** #
# ** #
######
`)
    const info = analyse(room)
    expect(stuckCrates(info, room.crates)).toEqual([])
  })

  it('finds a crate frozen against a wall next to another frozen crate', () => {
    const room = parseRoom(`
#######
# $$..#
#@    #
#######
`)
    const info = analyse(room)
    expect(isDeadlocked(info, new Set(room.crates), room.crates[0]!)).toBe(true)
  })
})

describe('crates solver', () => {
  it.each(ROOMS.map((text, i) => [i, text] as const))('solves room %i push-optimally', (_, text) => {
    const room = parseRoom(text)
    const result = solve(room)
    const end = replay(room, movesOf(result))
    expect(end).not.toBeNull()
    expect(isWon(room, end!.crates)).toBe(true)
    expect(result).toMatchObject({ pushes: bruteForcePushes(room) })
  })

  it('solves from a position in the middle of a game', () => {
    const room = parseRoom(ROOMS[1]!)
    const position = replay(room, 'uurD')!
    const result = solve(room, position)
    expect(isWon(room, replay(room, 'uurD' + movesOf(result))!.crates)).toBe(true)
  })

  it('finds a (not necessarily optimal) solution with a weighted bound', () => {
    const room = parseRoom(ROOMS[4]!)
    const result = solve(room, room, { weight: 3 })
    expect(result.status).toBe('solved')
  })

  it('reports a lost room as unsolvable', () => {
    const corner = parseRoom(`
######
#$  .#
#@   #
######
`)
    expect(solve(corner).status).toBe('unsolvable')
    // The crate can only move along the corridor; nobody can stand above the target's column.
    const blocked = parseRoom(`
#######
#@$   #
###.###
  ###
`)
    expect(solve(blocked).status).toBe('unsolvable')
  })

  it('gives up when the budget is spent', () => {
    expect(solve(parseRoom(ROOMS[4]!), undefined, { maxNodes: 1 }).status).toBe('budget')
  })
})
