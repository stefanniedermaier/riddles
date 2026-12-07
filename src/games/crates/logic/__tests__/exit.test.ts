import { describe, expect, it } from 'vitest'

import { cratePath } from '../cratePath'
import { EXIT_PARAMS, generateExitRoom } from '../generator'
import { findHint } from '../hints'
import { ratingOf, solutionStats } from '../rating'
import { formatRoom, isFloor, neighbour, OPPOSITE, parseRoom } from '../room'
import { isSolved, move, replay } from '../rules'
import { solve, walkRegion } from '../solver'
import { DIFFICULTIES, DIRS, isRoom, MAX_COLS, MAX_ROWS, type Room } from '../types'

/** Plain breadth-first search over pushes, no pruning – the reference for *Way out* push counts. */
function bruteForcePushes(room: Room): number | null {
  const key = (crates: number[], player: number) => {
    const sorted = [...crates].sort((a, b) => a - b)
    return `${sorted.join(',')}|${walkRegion(room, player, new Set(sorted)).min}`
  }
  let frontier = [{ crates: [...room.crates], player: room.player }]
  const seen = new Set([key(room.crates, room.player)])
  for (let depth = 0; frontier.length > 0 && depth < 40; depth++) {
    const next: typeof frontier = []
    for (const state of frontier) {
      const set = new Set(state.crates)
      const { seen: walk } = walkRegion(room, state.player, set)
      if (walk[room.exit!]) return depth
      for (const crate of state.crates) {
        for (const dir of DIRS) {
          const stand = neighbour(room, crate, OPPOSITE[dir])
          const to = neighbour(room, crate, dir)
          if (stand < 0 || !walk[stand] || !isFloor(room, to) || to === room.exit || set.has(to)) continue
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

const CORRIDOR = parseRoom(`
#######
#@ $  E
#######
`)

describe('crates way out: rules', () => {
  it('reads and writes the exit in the text format', () => {
    expect(CORRIDOR.exit).toBe(13)
    expect(CORRIDOR.targets).toEqual([])
    expect(isRoom(CORRIDOR)).toBe(true)
    expect(formatRoom(CORRIDOR)).toBe('#######\n#@ $  E\n#######')
    expect(() => parseRoom('####\n#@$E\n#.##\n####')).toThrow()
    expect(() => parseRoom('####\n#@$#\n#  E')).toThrow() // a corner is no exit
  })

  it('never pushes a crate onto the exit; only the figure goes out there', () => {
    // Two pushes bring the crate next to the exit; the third is blocked.
    const position = replay(CORRIDOR, 'rRR')!
    expect(position.crates).toEqual([12])
    expect(move(CORRIDOR, position, 'r')).toBeNull()
    expect(isSolved(CORRIDOR, position)).toBe(false)
  })

  it('is solved when the figure stands on the exit', () => {
    const room = parseRoom(`
#####
#@ $#
#   E
#####
`)
    expect(isSolved(room, replay(room, 'drr')!)).toBe(false)
    expect(isSolved(room, replay(room, 'drrr')!)).toBe(true)
  })

  it('rejects stored rooms with a misplaced exit or with targets', () => {
    const base = parseRoom(`
######
#@ $ E
######
`)
    expect(isRoom(base)).toBe(true)
    expect(isRoom({ ...base, exit: 8 })).toBe(false) // a floor cell inside
    expect(isRoom({ ...base, exit: 0 })).toBe(false) // a corner
    expect(isRoom({ ...base, exit: 3 })).toBe(false) // rock on the edge
    expect(isRoom({ ...base, targets: [9] })).toBe(false)
  })
})

describe('crates way out: solver', () => {
  it('solves push-optimally, matching a brute-force search, and walks out', () => {
    const rooms = [
      `
#######
#    ##
#@ $  E
#    ##
#######
`,
      `
#######
#@ $  E
#######
`,
      `
#######
#  #  #
#@ $$ E
#  #  #
#######
`,
      `
########
#@ $ $ #
## # # #
#  $   E
########
`,
      `
#########
#  $ #  #
#@$$$  $E
#  $ #  #
#########
`,
    ]
    const generated = [1, 2, 3].map((seed) => generateExitRoom('easy', seed))
    const outcomes = [...rooms.map(parseRoom), ...generated].map((room) => {
      const result = solve(room)
      const pushes = result.status === 'solved' ? result.pushes : null
      const out = result.status === 'solved' && isSolved(room, replay(room, result.moves)!)
      return { pushes, out: pushes === null || out, reference: bruteForcePushes(room) }
    })
    for (const { pushes, out, reference } of outcomes) {
      expect(pushes).toBe(reference)
      expect(out).toBe(true)
    }
    expect(outcomes.filter((o) => o.pushes !== null).length).toBeGreaterThanOrEqual(4)
  })

  it('knows a way out that can never be cleared', () => {
    const room = parseRoom(`
#######
#@ $$ E
#######
`)
    expect(solve(room).status).toBe('unsolvable')
  })
})

describe('crates way out: hints and crate paths', () => {
  const room = generateExitRoom('easy', 1)

  it('hints the next push of a way out, and the way back from a closed one', () => {
    const hint = findHint(room, '')
    expect(hint.kind).toBe('plan')
    const moves = hint.kind === 'plan' ? hint.moves : ''
    expect(isSolved(room, replay(room, moves)!)).toBe(true)
    // Two crates in a corridor: no way out, not even from the start.
    const blocked = parseRoom(`
#######
#@ $$ E
#######
`)
    expect(findHint(blocked, '')).toEqual({ kind: 'dead', undoTo: 0 })
  })

  it('never routes a crate onto the exit', () => {
    expect(cratePath(CORRIDOR, CORRIDOR, 10, 13)).toBeNull()
    expect(cratePath(CORRIDOR, CORRIDOR, 10, 12)).toBe('rRR')
  })
})

describe('crates way out: generator', () => {
  it('builds solvable rooms inside the band, with the way out closed at the start', () => {
    for (const difficulty of DIFFICULTIES) {
      const params = EXIT_PARAMS[difficulty]
      for (let seed = 1; seed <= 3; seed++) {
        const room = generateExitRoom(difficulty, seed)
        expect(isRoom(room)).toBe(true)
        expect(room.cols).toBeLessThanOrEqual(MAX_COLS)
        expect(room.rows).toBeLessThanOrEqual(MAX_ROWS)
        expect(room.targets).toEqual([])
        expect(walkRegion(room, room.player, new Set(room.crates)).seen[room.exit!]).toBe(0)
        const end = replay(room, room.solution)!
        expect(isSolved(room, end)).toBe(true)
        expect(room.rating).toBe(ratingOf(solutionStats(room, room.solution)))
        expect(room.rating).toBeGreaterThanOrEqual(params.rating[0])
        expect(room.rating).toBeLessThanOrEqual(params.rating[1])
      }
    }
  }, 120_000)

  it('gives the same room for the same seed', () => {
    expect(generateExitRoom('medium', 42)).toEqual(generateExitRoom('medium', 42))
  })
})
