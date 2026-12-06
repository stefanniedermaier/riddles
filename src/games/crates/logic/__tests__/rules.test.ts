import { describe, expect, it } from 'vitest'

import { formatRoom, neighbour, parseRoom } from '../room'
import {
  countPushes,
  cratesHome,
  isWon,
  move,
  replay,
  startPosition,
  undoMove,
  undoPushLength,
  walkPath,
} from '../rules'
import { isMoveList, isRoom } from '../types'

// A small room: two crates, one already home, a corner on the left.
const ROOM = `
  #####
###   #
#.@$  #
### $.#
#.##$ #
# # . ##
#$ *$$.#
#   .  #
########
`

const STRAIGHT = `
#######
#@ $ .#
#######
`

describe('crates room text format', () => {
  it('reads walls, targets, crates and the figure, and writes them back', () => {
    const room = parseRoom(STRAIGHT)
    expect(room.cols).toBe(7)
    expect(room.rows).toBe(3)
    expect(room.player).toBe(8)
    expect(room.crates).toEqual([10])
    expect(room.targets).toEqual([12])
    expect(formatRoom(room)).toBe(STRAIGHT.trim())
    expect(isRoom(room)).toBe(true)
  })

  it('turns floor outside the outline into wall', () => {
    const room = parseRoom(ROOM)
    // The two leading spaces of the first line lie outside the room.
    expect(room.walls[0]).toBe(1)
    expect(room.walls[1]).toBe(1)
    expect(isRoom(room)).toBe(true)
    expect(cratesHome(room, room.crates)).toBe(1)
  })

  it('rejects malformed rooms', () => {
    expect(() => parseRoom('#@$#')).toThrow(/differ/)
    expect(() => parseRoom('#x@#')).toThrow(/Unknown/)
    expect(() => parseRoom('#  #')).toThrow(/No figure/)
    expect(() => parseRoom('#@@#')).toThrow(/More than one/)
  })

  it('validates stored rooms', () => {
    const room = parseRoom(STRAIGHT)
    expect(isRoom(null)).toBe(false)
    expect(isRoom({ ...room, walls: room.walls.slice(1) })).toBe(false)
    expect(isRoom({ ...room, targets: [] })).toBe(false)
    expect(isRoom({ ...room, crates: [7] })).toBe(false) // on a wall
    expect(isRoom({ ...room, player: 10 })).toBe(false) // on a crate
    expect(isRoom({ ...room, cols: 99 })).toBe(false)
    expect(isRoom({ ...room, walls: room.walls.map(() => 2) })).toBe(false)
  })

  it('finds neighbours inside the grid only', () => {
    const room = parseRoom(STRAIGHT)
    expect(neighbour(room, 8, 'r')).toBe(9)
    expect(neighbour(room, 8, 'u')).toBe(1)
    expect(neighbour(room, 0, 'l')).toBe(-1)
    expect(neighbour(room, 0, 'u')).toBe(-1)
    expect(neighbour(room, 20, 'd')).toBe(-1)
  })
})

describe('crates rules', () => {
  it('steps onto free floor and pushes a crate onto free floor', () => {
    const room = parseRoom(STRAIGHT)
    const start = startPosition(room)
    const step = move(room, start, 'r')!
    expect(step.letter).toBe('r')
    expect(step.position).toEqual({ player: 9, crates: [10] })
    const push = move(room, step.position, 'r')!
    expect(push.letter).toBe('R')
    expect(push.position).toEqual({ player: 10, crates: [11] })
    expect(start.crates).toEqual([10]) // not changed in place
  })

  it('is blocked by walls, by a crate against a wall and by two crates in a row', () => {
    const room = parseRoom(`
######
#@$$.#
#. $.#
#  # #
######
`)
    const start = startPosition(room)
    expect(move(room, start, 'u')).toBeNull() // wall
    expect(move(room, start, 'l')).toBeNull() // wall
    expect(move(room, start, 'r')).toBeNull() // two crates
    // One crate with free floor behind it can be pushed.
    expect(move(room, { player: 16, crates: [15] }, 'l')?.letter).toBe('L')
    // A crate against a wall cannot.
    expect(move(room, { player: 13, crates: [19] }, 'd')).toBeNull()
  })

  it('cannot pull: stepping away from a crate leaves it where it is', () => {
    const room = parseRoom(STRAIGHT)
    const pushed = replay(room, 'rR')!
    const back = move(room, pushed, 'l')!
    expect(back.letter).toBe('l')
    expect(back.position.crates).toEqual([11])
  })

  it('takes back steps and pushes', () => {
    const room = parseRoom(ROOM)
    let position = startPosition(room)
    const letters: string[] = []
    for (const dir of ['r', 'r', 'l', 'd', 'u'] as const) {
      const result = move(room, position, dir)
      if (!result) continue
      letters.push(result.letter)
      position = result.position
    }
    expect(letters.join('')).toBe('RRldu')
    for (const letter of [...letters].reverse()) position = undoMove(room, position, letter as 'r')
    expect(position).toEqual(startPosition(room))
  })

  it('replays a move list and rejects one that does not match the room', () => {
    const room = parseRoom(STRAIGHT)
    expect(replay(room, '')).toEqual(startPosition(room))
    expect(replay(room, 'rRR')).toEqual({ player: 11, crates: [12] })
    expect(replay(room, 'rrR')).toBeNull() // the second move is a push, not a step
    expect(replay(room, 'R')).toBeNull() // the first move is a step, not a push
    expect(replay(room, 'l')).toBeNull() // wall
  })

  it('detects the win', () => {
    const room = parseRoom(STRAIGHT)
    expect(isWon(room, room.crates)).toBe(false)
    expect(isWon(room, replay(room, 'rRR')!.crates)).toBe(true)
  })

  it('counts pushes and finds the length after undo push', () => {
    expect(countPushes('rRRlu')).toBe(2)
    expect(undoPushLength('rRRlu')).toBe(2)
    expect(undoPushLength('rR')).toBe(1)
    expect(undoPushLength('rrl')).toBe(0)
    expect(undoPushLength('')).toBe(0)
  })

  it('validates move lists', () => {
    expect(isMoveList('lurdLURD')).toBe(true)
    expect(isMoveList('')).toBe(true)
    expect(isMoveList('x')).toBe(false)
    expect(isMoveList(3)).toBe(false)
  })
})

describe('crates walking', () => {
  it('walks the shortest way around crates and never pushes', () => {
    const room = parseRoom(`
#######
#@ $  #
#    .#
#######
`)
    const start = startPosition(room)
    const path = walkPath(room, start, 12)!
    expect(path).toBe('rdrrur') // around the crate, not through it
    expect(path).toMatch(/^[lurd]+$/)
    expect(replay(room, path)!.player).toBe(12)
    expect(walkPath(room, start, start.player)).toBe('')
    expect(walkPath(room, start, 10)).toBeNull() // a crate
    expect(walkPath(room, start, 0)).toBeNull() // a wall
  })

  it('finds no walk to a cell that only a push would open', () => {
    const room = parseRoom(`
#####
#@$.#
#####
`)
    expect(walkPath(room, startPosition(room), 8)).toBeNull()
  })
})
