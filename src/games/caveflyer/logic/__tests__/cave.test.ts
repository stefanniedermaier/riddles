import { describe, expect, it } from 'vitest'

import {
  caveAt,
  crashes,
  dropsIn,
  gapAt,
  HEIGHT,
  hitsObstacle,
  OBSTACLES_FROM,
  obstacleIn,
  PASSAGE,
  RADIUS,
  SLOT,
  type Obstacle,
} from '../cave'
import { SPEEDS } from '../types'

const SEEDS = [1, 42, 9_999, 123_456_789]

describe('walls', () => {
  it('are the same for the same seed and differ between seeds', () => {
    for (const x of [0, 17.3, 250, 1999.9]) expect(caveAt(7, x, 'normal')).toEqual(caveAt(7, x, 'normal'))
    expect(caveAt(7, 300, 'normal')).not.toEqual(caveAt(8, 300, 'normal'))
  })

  it('start with a wide, straight entry tunnel', () => {
    const start = caveAt(5, 0, 'normal')
    expect(start.bottom - start.top).toBeGreaterThan(7)
    expect((start.top + start.bottom) / 2).toBeCloseTo(HEIGHT / 2, 0)
  })

  it('narrow with the distance, stay in the field and never close', () => {
    expect(gapAt(1000, 'normal')).toBeLessThan(gapAt(100, 'normal'))
    expect(gapAt(500, 'calm')).toBeGreaterThan(gapAt(500, 'normal'))
    for (const seed of SEEDS) {
      for (const speed of SPEEDS) {
        for (let x = 0; x < 3000; x += 0.7) {
          const { top, bottom } = caveAt(seed, x, speed)
          expect(top).toBeGreaterThan(0)
          expect(bottom).toBeLessThan(HEIGHT)
          expect(bottom - top).toBeGreaterThan(3)
        }
      }
    }
  })
})

/** The free vertical room next to an obstacle at its tip (or around a web). */
function passage(seed: number, obstacle: Obstacle): number {
  if (obstacle.kind === 'web') {
    const { top, bottom } = caveAt(seed, obstacle.x, 'normal')
    return Math.max(obstacle.y - obstacle.r - top, bottom - obstacle.y - obstacle.r)
  }
  const tip = obstacle.points[2]
  const { top, bottom } = caveAt(seed, tip.x, 'normal')
  return obstacle.kind === 'root' ? bottom - tip.y : tip.y - top
}

describe('obstacles', () => {
  it('start after the entry and leave a passage', () => {
    let seen = 0
    const kinds = new Set<string>()
    for (const seed of SEEDS) {
      for (let slot = 0; slot < 400; slot++) {
        const obstacle = obstacleIn(seed, slot, 'normal')
        if (!obstacle) continue
        seen++
        kinds.add(obstacle.kind)
        expect(slot * SLOT).toBeGreaterThanOrEqual(OBSTACLES_FROM)
        expect(passage(seed, obstacle)).toBeGreaterThanOrEqual(PASSAGE - 0.01)
        // Inside its own slot.
        const xs = obstacle.kind === 'web' ? [obstacle.x] : obstacle.points.map((p) => p.x)
        for (const x of xs) {
          expect(x).toBeGreaterThanOrEqual(slot * SLOT)
          expect(x).toBeLessThan((slot + 1) * SLOT)
        }
      }
    }
    expect(seen).toBeGreaterThan(400)
    expect(kinds).toEqual(new Set(['root', 'rock', 'web']))
  })

  it('touch a circle that overlaps them', () => {
    const root: Obstacle = { kind: 'root', slot: 0, points: [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 3 }] }
    expect(hitsObstacle({ x: 1, y: 1 }, 0.3, root)).toBe(true)
    expect(hitsObstacle({ x: 1, y: 3.2 }, 0.3, root)).toBe(true)
    expect(hitsObstacle({ x: 1, y: 3.4 }, 0.3, root)).toBe(false)
    expect(hitsObstacle({ x: 3, y: 1 }, 0.3, root)).toBe(false)
    const web: Obstacle = { kind: 'web', slot: 0, x: 0, y: 0, r: 0.6 }
    expect(hitsObstacle({ x: 0.85, y: 0 }, 0.3, web)).toBe(true)
    expect(hitsObstacle({ x: 0.95, y: 0 }, 0.3, web)).toBe(false)
  })
})

describe('glow drops', () => {
  it('lie in free slots, inside the corridor and never in an obstacle', () => {
    let count = 0
    for (const seed of SEEDS) {
      for (let slot = 0; slot < 400; slot++) {
        const drops = dropsIn(seed, slot, 'normal')
        expect(drops.length === 0 || obstacleIn(seed, slot, 'normal') === null).toBe(true)
        for (const drop of drops) {
          count++
          expect(crashes(seed, drop, 'normal', RADIUS)).toBe(false)
          expect(Math.floor(drop.id / 8)).toBe(slot)
        }
      }
    }
    expect(count).toBeGreaterThan(1000)
  })
})
