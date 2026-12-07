import { describe, expect, it } from 'vitest'

import { createRng } from '@/core/rng'

import { crop, generateRoom, PARAMS, reverseSearch, roomShape } from '../generator'
import { ratingOf, solutionStats } from '../rating'
import { parseRoom } from '../room'
import { cratesHome, isWon, replay } from '../rules'
import { solve, walkRegion } from '../solver'
import { DIFFICULTIES, isRoom, MAX_COLS, MAX_ROWS } from '../types'

describe('crates room shapes', () => {
  it('keeps one connected floor area without dead ends, cropped to one ring of wall', () => {
    for (const difficulty of DIFFICULTIES) {
      const params = PARAMS[difficulty]
      for (let seed = 1; seed <= 40; seed++) {
        const room = roomShape(createRng(seed), params)
        if (!room) continue
        const floor = room.walls.flatMap((w, cell) => (w ? [] : [cell]))
        const { seen } = walkRegion(room, floor[0]!, new Set())
        expect(floor.every((c) => seen[c])).toBe(true)
        for (const cell of floor) {
          const open = [-1, 1, -room.cols, room.cols].filter((d) => room.walls[cell + d] === 0).length
          expect(open).toBeGreaterThan(1)
        }
        // The outer ring is wall, and each side of it touches floor.
        const rows = Array.from({ length: room.rows }, (_, y) => room.walls.slice(y * room.cols, (y + 1) * room.cols))
        expect(rows[0]!.every((w) => w === 1) && rows[room.rows - 1]!.every((w) => w === 1)).toBe(true)
        expect(rows[1]!.includes(0) && rows[room.rows - 2]!.includes(0)).toBe(true)
        expect(rows.some((r) => r[1] === 0) && rows.some((r) => r[room.cols - 2] === 0)).toBe(true)
        expect(room.cols).toBeLessThanOrEqual(MAX_COLS)
        expect(room.rows).toBeLessThanOrEqual(MAX_ROWS)
      }
    }
  })

  it('crops a room and moves its cells along', () => {
    const room = parseRoom(`
########
########
###@$.##
########
`)
    const cropped = crop(room)
    expect(cropped.cols).toBe(5)
    expect(cropped.rows).toBe(3)
    expect(cropped.player).toBe(6)
    expect(cropped.crates).toEqual([7])
    expect(cropped.targets).toEqual([8])
  })
})

describe('crates reverse search', () => {
  it('finds the fewest pushes as the depth of each state', () => {
    const room = parseRoom(`
#######
#     #
# $#  #
#@  . #
#######
`)
    const goal = { ...room, crates: room.targets }
    const states = reverseSearch(goal, 10_000)
    expect(states[0]!.depth).toBe(0)
    // Depths never decrease (breadth first), and the depth equals the optimal push count.
    for (let i = 1; i < states.length; i++) expect(states[i]!.depth).toBeGreaterThanOrEqual(states[i - 1]!.depth)
    for (const state of states.filter((_, i) => i % 7 === 0)) {
      const start = { ...goal, crates: state.crates, player: state.player }
      const result = solve(start)
      expect(result).toMatchObject({ status: 'solved', pushes: state.depth })
    }
  })
})

describe('crates generator', () => {
  it.each(DIFFICULTIES)('makes valid, solvable %s rooms inside the rating band', (difficulty) => {
    const params = PARAMS[difficulty]
    const seeds = difficulty === 'expert' ? 4 : 8
    for (let seed = 1; seed <= seeds; seed++) {
      const room = generateRoom(difficulty, seed)
      expect(isRoom(room)).toBe(true)
      expect(room.crates).toHaveLength(params.crates)
      expect(cratesHome(room, room.crates)).toBe(0) // no crate starts on a platform
      const end = replay(room, room.solution)
      expect(end && isWon(room, end.crates)).toBe(true)
      expect(room.rating).toBe(ratingOf(solutionStats(room, room.solution)))
      expect(room.rating).toBeGreaterThanOrEqual(params.rating[0])
      expect(room.rating).toBeLessThanOrEqual(params.rating[1])
    }
  })

  it('makes the same room for the same seed', () => {
    expect(generateRoom('medium', 42)).toEqual(generateRoom('medium', 42))
    expect(generateRoom('medium', 42)).not.toEqual(generateRoom('medium', 43))
  })
})
