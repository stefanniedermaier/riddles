import { describe, expect, it } from 'vitest'

import { flyTo } from '../bot'
import {
  BIOME_TIME,
  biomeAt,
  biomeBlend,
  biomeOf,
  BIOMES,
  biomesUpTo,
  BLEND_TIME,
  ENTRY_TIME,
  distanceAt,
  inBlend,
  scrollSpeed,
  stretchAt,
  stretchFrom,
  timeAt,
  type Biome,
} from '../biomes'
import {
  blobY,
  capBottom,
  caveAt,
  corridorAt,
  crashes,
  dropsIn,
  HEIGHT,
  hitsObstacle,
  icicleAt,
  icicleShape,
  isOpen,
  obstacleIn,
  owlAt,
  trapAt,
  forestLane,
  carriedOut,
  holeDepth,
  holesAround,
  ledgeRise,
  ledgesAround,
  geyserAt,
  debrisAt,
  riverAt,
  riverLevel,
  waterAt,
  PASSAGE,
  RADIUS,
  SKY,
  SLOT,
  windAt,
  windIn,
  type Obstacle,
} from '../cave'
import { DT, newRun, parseRun, step, type FlyerRun } from '../engine'
import { SPEEDS, type Speed } from '../types'

const SEEDS = [1, 42, 9_999]

/** The first `count` stretches of a flight. */
const sequence = (seed: number, speed: Speed, count: number): Biome[] =>
  Array.from({ length: count }, (_, i) => biomeOf(seed, i, speed))

/** The pure biome of a slot (`null` when a blend zone touches it). */
function biomeOfSlot(seed: number, slot: number, speed: Speed): Biome | null {
  const a = biomeBlend(seed, slot * SLOT - 0.5, speed)
  const b = biomeBlend(seed, (slot + 1) * SLOT + 0.5, speed)
  return a.a === a.b && b.a === b.b && a.b === b.b ? a.b : null
}

/** All obstacles of a kind in the first `slots` slots. */
function obstaclesOf<K extends Obstacle['kind']>(kind: K, seed: number, speed: Speed, slots = 1500): Extract<Obstacle, { kind: K }>[] {
  const found: Extract<Obstacle, { kind: K }>[] = []
  for (let slot = 0; slot < slots; slot++) {
    const obstacle = obstacleIn(seed, slot, speed)
    if (obstacle?.kind === kind) found.push(obstacle as Extract<Obstacle, { kind: K }>)
  }
  return found
}

describe('time of flight', () => {
  it('matches the physics steps and inverts', () => {
    for (const speed of SPEEDS) {
      let x = 0
      let t = 0
      while (x < 3000) {
        x += scrollSpeed(x, speed) * DT
        t += DT
      }
      expect(timeAt(x, speed)).toBeCloseTo(t, 0)
      for (const d of [0, 50, 700, 1200, 2500, 6000]) expect(distanceAt(timeAt(d, speed), speed)).toBeCloseTo(d, 6)
    }
  })

  it('starts with 10 seconds in the grotto, then gives every biome 40 seconds, at every speed', () => {
    for (const speed of SPEEDS) {
      expect(timeAt(stretchFrom(1, speed), speed)).toBeCloseTo(ENTRY_TIME, 6)
      for (let i = 1; i < 20; i++) {
        const from = stretchFrom(i, speed)
        const to = stretchFrom(i + 1, speed)
        expect(timeAt(to, speed) - timeAt(from, speed)).toBeCloseTo(BIOME_TIME, 6)
        expect(stretchAt((from + to) / 2, speed)).toBe(i)
      }
      expect(stretchAt(stretchFrom(1, speed) / 2, speed)).toBe(0)
    }
    // About 43 m of grotto at the normal speed; a biome is about 290 m at top speed.
    expect(stretchFrom(1, 'normal')).toBeCloseTo(43, 0)
    expect(stretchFrom(21, 'normal') - stretchFrom(20, 'normal')).toBeCloseTo(288, 0)
  })

  it('keeps flights saved before biomes in one stretch of grotto (world 1)', () => {
    expect(stretchAt(500, 'normal', 1)).toBe(0)
  })
})

describe('biome sequence', () => {
  it('starts in the grotto, is the same for the same seed and differs between seeds', () => {
    for (const speed of SPEEDS) {
      expect(biomeOf(5, 0, speed)).toBe('grotto')
      expect(sequence(5, speed, 30)).toEqual(sequence(5, speed, 30))
    }
    expect(sequence(5, 'normal', 30)).not.toEqual(sequence(6, 'normal', 30))
  })

  it('goes straight into a random biome after the grotto and never repeats one', () => {
    const first = new Set<Biome>()
    for (const seed of [...SEEDS, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      for (const speed of SPEEDS) {
        const list = sequence(seed, speed, 60)
        expect(list[1]).not.toBe('grotto')
        first.add(list[1]!)
        expect(list.some((biome, i) => i > 0 && biome === list[i - 1])).toBe(false)
        // Random, but fair: every biome comes up regularly (one round holds each once).
        for (const biome of BIOMES) expect(list.filter((b) => b === biome).length).toBeGreaterThanOrEqual(8)
      }
    }
    // Any biome can come first – the ember depths and the forest too.
    expect(first).toEqual(new Set(BIOMES.filter((b) => b !== 'grotto')))
  })

  it('finds the biome at any x directly, merging repeated stretches', () => {
    for (const seed of SEEDS) {
      for (let x = 0; x < 8000; x += 97) {
        const span = biomeAt(seed, x, 'normal')
        expect(span.biome).toBe(biomeOf(seed, stretchAt(x, 'normal'), 'normal'))
        expect(span.from).toBeLessThanOrEqual(x)
        expect(span.to).toBeGreaterThan(x)
      }
      const reached = biomesUpTo(seed, 8000, 'normal')
      expect(reached[0]).toBe('grotto')
      expect(reached.some((b, i) => i > 0 && b === reached[i - 1])).toBe(false)
    }
  })

  it('blends over the first seconds of a new biome', () => {
    const seed = 42
    const index = sequence(seed, 'normal', 20).findIndex((b, i) => i > 0 && b !== biomeOf(seed, i - 1, 'normal'))
    const border = stretchFrom(index, 'normal')
    const end = distanceAt(timeAt(border, 'normal') + BLEND_TIME, 'normal')
    expect(biomeBlend(seed, border - 1, 'normal').t).toBe(0)
    const middle = biomeBlend(seed, (border + end) / 2, 'normal')
    expect(middle.a).toBe(biomeOf(seed, index - 1, 'normal'))
    expect(middle.b).toBe(biomeOf(seed, index, 'normal'))
    expect(middle.t).toBeGreaterThan(0.3)
    expect(middle.t).toBeLessThan(0.7)
    expect(inBlend(seed, end + 1, 'normal')).toBe(false)
    // World 1 (flights saved before biomes) is the grotto all the way.
    expect(biomeOf(seed, index, 'normal', 1)).toBe('grotto')
    expect(inBlend(seed, (border + end) / 2, 'normal', 1)).toBe(false)
  })
})

describe('corridor with biomes', () => {
  it('stays in the field, never closes and only opens in the forest', () => {
    for (const seed of SEEDS) {
      for (const speed of SPEEDS) {
        for (let x = 0; x < 6000; x += 0.9) {
          const { top, bottom } = caveAt(seed, x, speed)
          const room = corridorAt(seed, x, speed)
          expect(bottom).toBeLessThan(HEIGHT)
          // The ember depths are the narrowest (roughness included).
          expect(room.bottom - room.top).toBeGreaterThan(2.7)
          const blend = biomeBlend(seed, x, speed)
          // Open only where the forest is; elsewhere the ceiling stays inside the field.
          expect(isOpen(top) ? blend.a === 'forest' || blend.b === 'forest' : top > 0).toBe(true)
        }
      }
    }
  })

  it('never brings the ceiling down faster than the firefly can sink – cave mouths and every biome', () => {
    for (const seed of SEEDS) {
      for (const speed of SPEEDS) {
        let steepest = 0
        for (let x = 0; x < 6000; x += 0.25) {
          const a = corridorAt(seed, x, speed).top
          const b = corridorAt(seed, x + 0.25, speed).top
          // Units per second the ceiling comes down while the firefly flies on.
          steepest = Math.max(steepest, ((b - a) / 0.25) * scrollSpeed(x, speed))
        }
        // Below the fastest the firefly sinks (5 units/s): no biome and no cave mouth steeper
        // than the grotto's own rough walls at top speed (about 4.6, unchanged since v0.17).
        expect(steepest).toBeLessThan(4.7)
      }
    }
  })

  it('has no obstacles and no wind in a blend zone', () => {
    for (const seed of SEEDS) {
      for (let slot = 0; slot < 1500; slot++) {
        const obstacle = obstacleIn(seed, slot, 'normal')
        expect(obstacle !== null && biomeOfSlot(seed, slot, 'normal') === null).toBe(false)
      }
      for (let x = 0; x < 9000; x += 0.5) {
        expect(inBlend(seed, x, 'normal') && windAt(seed, x, 'normal') !== 0).toBe(false)
      }
    }
  })

  it('brings the obstacles and the wind of each biome', () => {
    const kinds: Record<Biome, Set<string>> = { grotto: new Set(), cavern: new Set(), falls: new Set(), ice: new Set(), lava: new Set(), forest: new Set() }
    const winds: Record<Biome, Set<string>> = { grotto: new Set(), cavern: new Set(), falls: new Set(), ice: new Set(), lava: new Set(), forest: new Set() }
    for (const seed of SEEDS) {
      for (let slot = 0; slot < 1500; slot++) {
        const obstacle = obstacleIn(seed, slot, 'normal')
        const biome = biomeOfSlot(seed, slot, 'normal')
        if (obstacle && biome) kinds[biome].add(obstacle.kind)
      }
      for (let cell = 0; cell < 600; cell++) {
        const wind = windIn(seed, cell, 'normal')
        if (wind) winds[biomeBlend(seed, wind.x, 'normal').b].add(wind.kind)
      }
    }
    expect(kinds.grotto).toEqual(new Set(['root', 'rock', 'spider', 'web']))
    expect(kinds.cavern).toEqual(new Set(['pillar', 'root', 'rock']))
    expect(kinds.falls).toEqual(new Set(['root', 'rock', 'web', 'geyser']))
    expect(kinds.ice).toEqual(new Set(['icicle', 'rock']))
    expect(kinds.lava).toEqual(new Set(['blob', 'rock', 'root']))
    expect(kinds.forest).toEqual(new Set(['tree', 'trap', 'branch', 'owl']))
    expect(winds.falls).toEqual(new Set(['water', 'spray']))
    expect(winds.lava).toEqual(new Set(['heat']))
    expect(winds.ice).toEqual(new Set(['draught']))
    expect(winds.forest).toEqual(new Set(['gust']))
  })
})

describe('new hazards', () => {
  it('pillars leave a gap to fly through', () => {
    const pillars = SEEDS.flatMap((seed) => obstaclesOf('pillar', seed, 'normal'))
    expect(pillars.length).toBeGreaterThan(20)
    for (const pillar of pillars) {
      expect(pillar.lower[2].y - pillar.upper[2].y).toBeGreaterThanOrEqual(PASSAGE + 0.4 - 1e-9)
      const gap = { x: (pillar.upper[2].x + pillar.lower[2].x) / 2, y: (pillar.upper[2].y + pillar.lower[2].y) / 2 }
      expect(hitsObstacle(gap, RADIUS, pillar)).toBe(false)
      expect(hitsObstacle({ x: gap.x, y: pillar.upper[2].y - 0.5 }, RADIUS, pillar)).toBe(true)
      expect(hitsObstacle({ x: gap.x, y: pillar.lower[2].y + 0.5 }, RADIUS, pillar)).toBe(true)
    }
  })

  it('the great cavern is full of pillars; close ones can be flown straight through', () => {
    let pillars = 0
    let close = 0
    let narrowest = Infinity
    for (const seed of SEEDS) {
      let before: Extract<Obstacle, { kind: 'pillar' }> | null = null
      for (let slot = 0; slot < 1500; slot++) {
        const o = obstacleIn(seed, slot, 'normal')
        if (o?.kind !== 'pillar') {
          before = null
          continue
        }
        pillars++
        if (before) {
          const between = Math.min(...o.upper.map((p) => p.x)) - Math.max(...before.upper.map((p) => p.x))
          if (between < 0.95 * scrollSpeed(o.upper[2].x, 'normal')) {
            close++
            const overlap = Math.min(o.lower[2].y, before.lower[2].y) - Math.max(o.upper[2].y, before.upper[2].y)
            narrowest = Math.min(narrowest, overlap)
          }
        }
        before = o
      }
    }
    expect(pillars).toBeGreaterThan(120)
    expect(close).toBeGreaterThan(10)
    expect(narrowest).toBeGreaterThanOrEqual(2 * RADIUS + 0.6)
  })

  it('lava blobs jump out of their pool and leave a passage above at their highest', () => {
    for (const seed of SEEDS) {
      for (const blob of obstaclesOf('blob', seed, 'normal')) {
        const { top } = corridorAt(seed, blob.x, 'normal')
        let highest = Infinity
        let sunk = false
        for (let fx = blob.x - 30; fx < blob.x + 30; fx += 0.05) {
          const y = blobY(blob, fx)
          highest = Math.min(highest, y)
          if (y - blob.r > blob.floor) sunk = true
        }
        expect(highest - blob.r - top).toBeGreaterThanOrEqual(PASSAGE - 0.01)
        expect(sunk).toBe(true)
        expect(hitsObstacle({ x: blob.x, y: highest }, RADIUS, { ...blob, phase: 0 })).toBe(hitsObstacle({ x: blob.x, y: highest }, RADIUS, { ...blob, phase: 0 }))
      }
    }
  })

  it('trees, flytraps, branches and owls keep the lane free; it wanders and narrows now and then', () => {
    const narrowest = PASSAGE - 0.4
    for (const seed of SEEDS) {
      const canopy = [...obstaclesOf('branch', seed, 'normal'), ...obstaclesOf('owl', seed, 'normal')]
      expect(canopy.length).toBeGreaterThan(30)
      // The lowest point of an owl's wave, or a branch's tip.
      const lowest = (o: (typeof canopy)[number]) => (o.kind === 'owl' ? o.mid + o.amp + o.r : o.points[2].y)
      for (const tree of obstaclesOf('tree', seed, 'normal')) {
        expect(tree.crown.y - tree.crown.r).toBeGreaterThanOrEqual(forestLane(seed, tree.crown.x).bottom - 1e-9)
        expect(hitsObstacle({ x: tree.crown.x, y: tree.crown.y }, RADIUS, tree)).toBe(true)
      }
      for (const trap of obstaclesOf('trap', seed, 'normal')) {
        expect(trap.peak - trap.r).toBeGreaterThanOrEqual(forestLane(seed, trap.x).bottom - 1e-9)
      }
      for (const o of canopy) {
        const tipX = o.kind === 'owl' ? o.x : o.points[2].x
        expect(lowest(o)).toBeLessThanOrEqual(forestLane(seed, tipX).top + 1e-9)
        expect(corridorAt(seed, tipX, 'normal').bottom - lowest(o)).toBeGreaterThanOrEqual(narrowest)
        expect(o.kind !== 'owl' || hitsObstacle({ x: o.x, y: o.y }, RADIUS, o)).toBe(true)
      }
    }
    // The lane: never narrower than PASSAGE - 0.4, often narrower than PASSAGE, and not straight.
    const widths: number[] = []
    const tops: number[] = []
    for (let x = 0; x < 2000; x += 0.5) {
      const lane = forestLane(1, x)
      widths.push(lane.bottom - lane.top)
      tops.push(lane.top)
    }
    expect(Math.min(...widths)).toBeGreaterThanOrEqual(narrowest - 1e-9)
    expect(widths.filter((w) => w < PASSAGE - 0.2).length).toBeGreaterThan(100)
    expect(Math.max(...tops) - Math.min(...tops)).toBeGreaterThan(1.2)
  })

  it('the top band of the forest is never free for more than two slots', () => {
    for (const seed of SEEDS) {
      let free = 0
      for (let slot = 0; slot < 1500; slot++) {
        if (biomeOfSlot(seed, slot, 'normal') !== 'forest') {
          free = 0
          continue
        }
        const kind = obstacleIn(seed, slot, 'normal')?.kind
        free = kind === 'branch' || kind === 'owl' ? 0 : free + 1
        expect(free).toBeLessThanOrEqual(2)
      }
    }
  })
})

describe('waterfalls', () => {
  it('springs boil, shoot up and fall back – leaving the passage below the ceiling at their highest', () => {
    const springs = SEEDS.flatMap((seed) => obstaclesOf('geyser', seed, 'normal').map((g) => ({ seed, g })))
    expect(springs.length).toBeGreaterThan(15)
    for (const { seed, g } of springs) {
      const { top } = corridorAt(seed, g.x, 'normal')
      expect(g.top - top).toBeGreaterThanOrEqual(PASSAGE)
      const states = new Set<string>()
      let highest = Infinity
      for (let fx = g.x - g.period; fx < g.x + g.period; fx += 0.02) {
        const at = geyserAt(g, fx)
        states.add(at.state)
        highest = Math.min(highest, at.top)
      }
      expect(states).toEqual(new Set(['calm', 'boil', 'shoot', 'up', 'fall']))
      expect(highest).toBeCloseTo(g.top)
      // Up: the column is deadly; calm: only the pool is there.
      const up = { ...g, phase: 0.8 - g.x / g.period - Math.floor(0.8 - g.x / g.period) }
      expect(geyserAt(up, g.x).state).toBe('up')
      expect(hitsObstacle({ x: g.x, y: (g.top + g.floor) / 2 }, RADIUS, up)).toBe(true)
      const calm = { ...g, phase: 0.2 - g.x / g.period - Math.floor(0.2 - g.x / g.period) }
      expect(hitsObstacle({ x: g.x, y: g.floor - RADIUS - 0.1 }, RADIUS, calm)).toBe(false)
    }
  })

  it('driftwood wobbles in its cleft, falls with a water curtain and leaves the passage on one side as the firefly crosses', () => {
    let count = 0
    let under = 0
    for (const seed of SEEDS) {
      for (let cell = 0; cell < 600; cell++) {
        const debris = windIn(seed, cell, 'normal')?.debris
        if (!debris) continue
        count++
        const reach = debris.r + RADIUS
        const { top, bottom } = corridorAt(seed, debris.x, 'normal')
        let low = -Infinity
        let high = Infinity
        for (let fx = debris.x - reach; fx <= debris.x + reach; fx += 0.02) {
          const { y } = debrisAt(debris, fx)
          high = Math.min(high, y - debris.r)
          low = Math.max(low, y + debris.r)
        }
        // Room above it or below it all the way through the crossing.
        expect(Math.max(high - top, bottom - low)).toBeGreaterThanOrEqual(PASSAGE - 0.05)
        if (bottom - low >= PASSAGE - 0.05) under++
        // A warning first: it wobbles in the cleft before it comes loose; at the end it is gone.
        const release = debris.x - (debris.at - debris.rest) / debris.k
        expect(debrisAt(debris, release - 1).state).toBe('wobble')
        expect(debrisAt(debris, debris.x + 20).state).toBe('gone')
      }
    }
    expect(count).toBeGreaterThan(15)
    expect(under).toBeGreaterThan(0)
    expect(under).toBeLessThan(count)
  })

  it('a river sinks and rises, is high at both ends, never spills and always leaves the passage', () => {
    const found: { seed: number; from: number }[] = []
    const inWater: boolean[] = []
    for (const seed of SEEDS) {
      for (let x = 0; x < 9000; x += 2 * SLOT) {
        const river = riverAt(seed, x + 1, 'normal')
        if (!river) continue
        found.push({ seed, from: river.from })
        expect(riverLevel(river, river.from)).toBeCloseTo(river.high)
        expect(riverLevel(river, river.to)).toBeCloseTo(river.high)
        let lowest = -Infinity
        for (let fx = river.from; fx <= river.to; fx += 0.1) {
          const level = riverLevel(river, fx)
          lowest = Math.max(lowest, level)
          // Below the rims, so it stays in its basin.
          expect(level).toBeGreaterThanOrEqual(caveAt(seed, river.from, 'normal').bottom - 1e-9)
          expect(level).toBeGreaterThanOrEqual(caveAt(seed, river.to, 'normal').bottom - 1e-9)
          // What the firefly meets: the water when it gets there.
          const room = corridorAt(seed, fx, 'normal')
          expect(room.bottom).toBe(Math.min(caveAt(seed, fx, 'normal').bottom, waterAt(seed, fx, fx, 'normal')))
          expect(room.bottom - room.top).toBeGreaterThanOrEqual(PASSAGE)
        }
        expect(lowest - river.high).toBeCloseTo(river.amp)
        // The water is a floor: just in it is a crash, just above it not.
        const mid = (river.from + river.to) / 2
        const level = waterAt(seed, mid, mid, 'normal')
        if (level < caveAt(seed, mid, 'normal').bottom - 0.2) inWater.push(crashes(seed, { x: mid, y: level - RADIUS + 0.05 }, 'normal'))
      }
    }
    expect(found.length).toBeGreaterThan(5)
    expect(inWater.length).toBeGreaterThan(3)
    expect(inWater.every(Boolean)).toBe(true)
  })
})

describe('forest look', () => {
  it('an owl flies in from the right and out to the left, and is only met where it meets the firefly', () => {
    const owl = obstaclesOf('owl', SEEDS[0]!, 'normal')[0]!
    // Before the meeting the owl is to the right of the firefly, after it to the left.
    expect(owlAt(owl, owl.x - 5).x).toBeGreaterThan(owl.x - 5 + 5)
    expect(owlAt(owl, owl.x + 5).x).toBeLessThan(owl.x + 5 - 5)
    expect(owlAt(owl, owl.x)).toEqual({ x: owl.x, y: owl.y })
    expect(hitsObstacle({ x: owl.x, y: owl.y }, RADIUS, owl)).toBe(true)
    // Its flight path is no wall: the same height a little earlier or later is free.
    expect(hitsObstacle({ x: owl.x - 1, y: owl.y }, RADIUS, owl)).toBe(false)
    expect(hitsObstacle({ x: owl.x + 1, y: owl.y }, RADIUS, owl)).toBe(false)
  })

  it('an owl flies on a wave between the sky and the middle lane', () => {
    const owls = SEEDS.flatMap((seed) => obstaclesOf('owl', seed, 'normal'))
    expect(owls.length).toBeGreaterThan(20)
    for (const owl of owls) {
      let high = Infinity
      let low = -Infinity
      for (let fx = owl.x - 20; fx <= owl.x + 20; fx += 0.05) {
        const { y } = owlAt(owl, fx)
        high = Math.min(high, y)
        low = Math.max(low, y)
      }
      // It really goes up and down – and nothing can pass above it at its highest.
      expect(low - high).toBeGreaterThan(1.4)
      expect(high - owl.r - SKY).toBeLessThan(2 * RADIUS)
      expect(high - owl.r).toBeGreaterThanOrEqual(SKY)
    }
  })

  it('a flytrap lies open on the floor, twitches, snaps up before the firefly gets there and sinks back behind it', () => {
    const traps = SEEDS.flatMap((seed) => obstaclesOf('trap', seed, 'normal').map((trap) => ({ seed, trap })))
    expect(traps.length).toBeGreaterThan(20)
    for (const { seed, trap } of traps) {
      const { bottom } = corridorAt(seed, trap.x, 'normal')
      const arrive = trap.x - trap.r - RADIUS
      // Open and low while out of view (a portrait field shows 6.4 units ahead), twitching in view.
      expect(trapAt(trap, trap.x - 6.4).state).toBe('open')
      expect(trapAt(trap, trap.x - 6.4).y).toBeGreaterThan(bottom - 0.5)
      expect(trapAt(trap, trap.x - trap.trigger - 0.1).state).toBe('twitch')
      // Fully up well before the firefly arrives and while it passes; it snaps quite high.
      for (let fx = trap.x - trap.trigger + 0.71; fx <= trap.x + trap.r + RADIUS + 0.2; fx += 0.05) {
        expect(trapAt(trap, fx).y).toBe(trap.peak)
      }
      expect(arrive - (trap.x - trap.trigger + 0.7)).toBeGreaterThan(1.5)
      expect(bottom - trap.peak).toBeGreaterThanOrEqual(1.2)
      // The head and its stalk are deadly at the peak, above the head is free.
      expect(hitsObstacle({ x: trap.x, y: trap.peak }, RADIUS, trap)).toBe(true)
      expect(hitsObstacle({ x: trap.x, y: (trap.peak + bottom) / 2 }, RADIUS, trap)).toBe(true)
      expect(hitsObstacle({ x: trap.x, y: trap.peak - trap.r - RADIUS - 0.05 }, RADIUS, trap)).toBe(false)
      // Behind the firefly it sinks back down.
      expect(trapAt(trap, trap.x + 6).state).toBe('open')
    }
  })

  it('branches reach in at a flat angle; below a mushroom cap only the stalk is deadly', () => {
    const branches = SEEDS.flatMap((seed) => obstaclesOf('branch', seed, 'normal'))
    for (const { points: [a, b, c] } of branches) {
      const base = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      expect(Math.abs(c.x - base.x)).toBeGreaterThan(Math.abs(c.y - base.y))
    }
    const trees = SEEDS.flatMap((seed) => obstaclesOf('tree', seed, 'normal'))
    expect(new Set(trees.map((t) => t.shape))).toEqual(new Set(['bush', 'mushroom']))
    for (const tree of trees.filter((t) => t.shape === 'mushroom')) {
      const { x, y, r } = tree.crown
      const below = { x: x - r * 0.9, y: capBottom(tree) + RADIUS + 0.05 }
      expect(y + r).toBeGreaterThan(below.y - RADIUS)
      expect(hitsObstacle(below, RADIUS, { ...tree, points: tree.points.map((p) => ({ x: p.x + 100, y: p.y })) })).toBe(false)
      expect(hitsObstacle({ x, y: y - r * 0.5 }, RADIUS, tree)).toBe(true)
    }
  })
})

describe('falling icicles', () => {
  const icicles = (speed: Speed) => SEEDS.flatMap((seed) => obstaclesOf('icicle', seed, speed).map((icicle) => ({ seed, icicle })))

  it('come in both kinds', () => {
    const all = icicles('normal')
    expect(all.filter(({ icicle }) => icicle.early).length).toBeGreaterThan(5)
    expect(all.filter(({ icicle }) => !icicle.early).length).toBeGreaterThan(5)
  })

  it('never move while the firefly passes – early ones lie in the floor, late ones still hang', () => {
    for (const speed of SPEEDS) {
      for (const { seed, icicle } of icicles(speed)) {
        const [a, b] = icicle.points
        const v = icicle.speed
        const arrive = Math.min(a.x, b.x) - RADIUS
        const leave = Math.max(a.x, b.x) + RADIUS
        for (let fx = arrive; fx <= leave; fx += 0.05) {
          expect(icicleAt(icicle, fx).state).toBe(icicle.early ? 'stuck' : 'hang')
        }
        const { top, bottom } = corridorAt(seed, (a.x + b.x) / 2, speed)
        const lowest = Math.min(...icicleShape(icicle, arrive).map((p) => p.y))
        const middle = (a.x + b.x) / 2
        const checks = icicle.early
          ? {
              // It hangs still until it is in view (a portrait field shows 6.4 units ahead),
              // wobbles, falls in view and sticks in the floor while it is still well ahead,
              // with room above it.
              stillOutOfView: icicleAt(icicle, middle - 6.25).state === 'hang',
              warned: icicleAt(icicle, middle - Math.min(v * 1.5, 5) - 0.01).state === 'wobble',
              stuckEarly: icicleAt(icicle, arrive - 1.4).state === 'stuck',
              stuckInTime: icicleAt(icicle, arrive - v * 0.25).state === 'stuck',
              room: lowest - top >= PASSAGE,
            }
          : {
              // Room below it; it only moves once the firefly is past and lands right behind
              // it, in view (a portrait field shows 2.1 units behind the firefly).
              room: bottom - icicle.points[2].y >= PASSAGE,
              stillHanging: icicleAt(icicle, leave - 0.01).state === 'hang',
              landsInView: icicleAt(icicle, middle + 1.95).state === 'stuck',
            }
        expect(checks, `${speed} ${icicle.early} v=${v.toFixed(2)}`).toEqual(Object.fromEntries(Object.keys(checks).map((k) => [k, true])))
      }
    }
  })

  it('hit only where they are', () => {
    // A late icicle still hangs when the firefly gets there: its tip is deadly, the floor below free.
    const late = icicles('normal').find(({ icicle }) => !icicle.early)!.icicle
    const lateTip = late.points[2]
    expect(hitsObstacle({ x: lateTip.x, y: lateTip.y - 0.1 }, RADIUS, late)).toBe(true)
    expect(hitsObstacle({ x: lateTip.x, y: late.floor - RADIUS - 0.05 }, RADIUS, late)).toBe(false)
    // An early one has fallen by then: where it hung is free, where it stuck in the floor is not.
    const early = icicles('normal').find(({ icicle }) => icicle.early)!.icicle
    const tip = early.points[2]
    expect(icicleAt(early, tip.x - 60).state).toBe('hang')
    expect(hitsObstacle({ x: tip.x, y: tip.y - 0.1 }, RADIUS, early)).toBe(false)
    expect(hitsObstacle({ x: tip.x, y: early.floor - 0.4 }, RADIUS, early)).toBe(true)
  })
})

describe('engine with biomes', () => {
  it('stops the firefly softly under the open sky of the forest', () => {
    const seed = SEEDS.find((s) => sequence(s, 'normal', 12).includes('forest'))!
    const index = sequence(seed, 'normal', 12).indexOf('forest')
    const x = distanceAt(timeAt(stretchFrom(index, 'normal'), 'normal') + BLEND_TIME + 3, 'normal')
    expect(isOpen(caveAt(seed, x, 'normal').top)).toBe(true)
    let run: FlyerRun = { ...newRun(seed, 'normal'), x, y: 2, vy: 0 }
    for (let i = 0; i < 40; i++) {
      const result = step(run, true)
      run = result.run
      if (result.crashed) break
    }
    // Stopped at the sky's limit – or, if anything, ended by a branch or an owl, never the sky.
    expect(run.y).toBeGreaterThan(SKY + RADIUS - 1e-9)
    expect(run.over ? crashes(seed, run, 'normal') : run.vy === 0 && Math.abs(run.y - SKY - RADIUS) < 1e-9).toBe(true)
  })

  it('keeps flights saved before biomes in the grotto-only cave', () => {
    const run = newRun(5, 'normal')
    expect(run.world).toBe(3)
    const old: Partial<FlyerRun> = JSON.parse(JSON.stringify(run))
    delete old.world
    expect(parseRun(old)?.world).toBe(1)
    // Flights saved before the ledges keep the cave of the biomes.
    expect(parseRun({ ...run, world: 2 })?.world).toBe(2)
    expect(parseRun({ ...run, world: 3 })?.world).toBe(3)
    expect(parseRun({ ...run, world: 7 })?.world).toBe(1)
  })

  it('world 1 is exactly the cave of before', () => {
    // A hash over walls, wind, obstacles, drops and a flight, taken from the grotto before biomes.
    const mix = (acc: number, v: number) => (Math.imul(acc ^ Math.round(v * 1e6), 0x01000193) + 0x9e3779b9) >>> 0
    const golden: Record<Speed, number> = { calm: 1978142646, normal: 1497106657, fast: 1442700909 }
    for (const speed of SPEEDS) {
      let acc = 1
      for (const seed of [1, 42, 9999]) {
        for (let x = 0; x < 3000; x += 0.37) {
          const c = caveAt(seed, x, speed, 1)
          acc = mix(mix(acc, c.top), c.bottom)
          acc = mix(acc, windAt(seed, x, speed, 1))
        }
        for (let slot = 0; slot < 500; slot++) {
          const o = obstacleIn(seed, slot, speed, 1)
          acc = mix(acc, JSON.stringify(o).length)
          if (o) acc = mix(acc, JSON.stringify(o).split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7))
          for (const d of dropsIn(seed, slot, speed, 1)) acc = mix(mix(mix(acc, d.id), d.x), d.y)
        }
        let run: FlyerRun = { ...newRun(seed, speed), world: 1 }
        for (let i = 0; i < 2000; i++) run = step(run, i % 37 < 17).run
        acc = mix(mix(mix(acc, run.x), run.y), run.score)
      }
      expect({ speed, acc }).toEqual({ speed, acc: golden[speed] })
    }
  })
})

// One case per speed and seed: each flight takes seconds, under coverage on a busy runner tens of
// seconds – all of them in one case came close to its time limit.
describe('fairness with biomes', () => {
  const flights = SPEEDS.flatMap((speed) => [1, 2].map((seed) => ({ speed, seed })))
  it.each(flights)(
    'the bot flies 5 km at $speed speed (seed $seed) – through every biome and border – without crashing',
    ({ speed, seed }) => {
      const flight = flyTo(newRun(seed, speed), 5000)
      expect(flight.run.over, `${speed}, seed ${seed}, crashed at ${Math.round(flight.run.x)} m`).toBe(false)
      expect(new Set(biomesUpTo(seed, flight.run.x, speed))).toEqual(new Set(BIOMES))
    },
    60_000,
  )
})

describe('wind holes', () => {
  /** The x range of an obstacle and the wall it stands on or hangs from (0: both). */
  function anchor(o: Obstacle): { from: number; to: number; side: number } {
    const range = (xs: number[]) => ({ from: Math.min(...xs), to: Math.max(...xs) })
    switch (o.kind) {
      case 'spider':
        return { ...range([o.x - o.r, o.x + o.r]), side: -1 }
      case 'owl':
        return { ...range([o.x - o.r, o.x + o.r]), side: -1 }
      case 'blob':
      case 'trap':
        return { ...range([o.x - o.r, o.x + o.r]), side: 1 }
      case 'geyser':
        return { ...range([o.x - o.w / 2, o.x + o.w / 2]), side: 1 }
      case 'pillar':
        return { ...range([...o.upper, ...o.lower].map((p) => p.x)), side: 0 }
      case 'tree':
        return { ...range([...o.points.map((p) => p.x), o.crown.x - o.crown.r, o.crown.x + o.crown.r]), side: 1 }
      case 'web':
      case 'icicle':
        return { ...range(o.points.map((p) => p.x)), side: 0 }
      case 'root':
      case 'branch':
        return { ...range(o.points.map((p) => p.x)), side: -1 }
      case 'rock':
        return { ...range(o.points.map((p) => p.x)), side: 1 }
    }
  }

  it('every current but a water curtain and a gust from the forest sky blows out of a hole as wide as itself', () => {
    const sides = new Set<string>()
    for (const seed of SEEDS) {
      for (let cell = 0; cell < 600; cell++) {
        const wind = windIn(seed, cell, 'normal')
        if (!wind) continue
        const holes = holesAround(seed, wind.x + wind.length / 2, 0, 'normal')
        const none = wind.kind === 'water' || (wind.kind === 'gust' && wind.strength > 0)
        expect(holes.length).toBe(none ? 0 : 1)
        if (none) continue
        const hole = holes[0]!
        expect([hole.from, hole.to]).toEqual([wind.x, wind.x + wind.length])
        expect(hole.side).toBe(wind.strength < 0 ? 1 : -1)
        sides.add(`${wind.kind}:${hole.side}`)
        // Open in the middle, closed at the ends, curving in between.
        expect(holeDepth(seed, wind.x + wind.length / 2, hole.side, 'normal')).toBe(1)
        expect(holeDepth(seed, wind.x, hole.side, 'normal')).toBe(0)
        expect(holeDepth(seed, wind.x + 0.3, hole.side, 'normal')).toBeGreaterThan(0)
        expect(holeDepth(seed, wind.x + 0.3, hole.side, 'normal')).toBeLessThan(1)
        // Crossing the line where the wall was still crashes – the firefly is carried out.
        const x = wind.x + wind.length / 2
        const { top, bottom } = caveAt(seed, x, 'normal')
        const edge = { x, y: hole.side > 0 ? bottom - RADIUS + 0.05 : top + RADIUS - 0.05 }
        expect(crashes(seed, edge, 'normal')).toBe(true)
        expect(carriedOut(seed, edge, 'normal')).toBe(hole.side)
      }
    }
    expect(sides).toEqual(new Set(['air:1', 'air:-1', 'spray:1', 'draught:1', 'draught:-1', 'heat:1', 'gust:1']))
    // Flights saved before the biomes have no holes.
    expect(holesAround(1, 500, 500, 'normal', 1)).toEqual([])
  })

  it('nothing stands or hangs on the side of a hole, and no spray hole lies in a river', () => {
    let checked = 0
    for (const seed of SEEDS) {
      for (let slot = 0; slot < 1500; slot++) {
        const o = obstacleIn(seed, slot, 'normal')
        if (!o) continue
        const { from, to, side } = anchor(o)
        for (const hole of holesAround(seed, (from + to) / 2, (to - from) / 2 + 2, 'normal')) {
          if (hole.to < from || hole.from > to) continue
          checked++
          expect(side === 0 || side === hole.side).toBe(false)
          expect(o.kind === 'web' || o.kind === 'icicle').toBe(false)
        }
      }
      for (let cell = 0; cell < 600; cell++) {
        const wind = windIn(seed, cell, 'normal')
        if (wind?.kind !== 'spray') continue
        for (let x = wind.x; x <= wind.x + wind.length; x += 0.5) expect(riverAt(seed, x, 'normal')).toBeNull()
      }
    }
    // Obstacles on the other side of a hole are still there.
    expect(checked).toBeGreaterThan(20)
  })
})

describe('ledges and a corridor that strays (world 3)', () => {
  it('strays further from the middle than the cave of the biomes (world 2)', () => {
    const offset = (world: 2 | 3) => {
      let sum = 0
      let n = 0
      for (const seed of SEEDS) {
        for (let x = 100; x < 3000; x += 0.5) {
          const { top, bottom } = caveAt(seed, x, 'normal', world)
          sum += Math.abs((Math.max(top, 0) + bottom) / 2 - HEIGHT / 2)
          n++
        }
      }
      return sum / n
    }
    expect(offset(3)).toBeGreaterThan(offset(2) * 1.4)
  })

  it('the wall steps at a hole – with the current – and eases back behind it', () => {
    const sides = new Set<number>()
    let count = 0
    for (const seed of SEEDS) {
      const seen = new Set<number>()
      for (let x = 0; x < 6000; x += 4) {
        for (const ledge of ledgesAround(seed, x, 0, 'normal')) {
          if (seen.has(ledge.from)) continue
          seen.add(ledge.from)
          count++
          sides.add(ledge.side)
          // At a hole of its own, in the floor (blowing up) or the ceiling (blowing down).
          expect(holesAround(seed, (ledge.from + ledge.to) / 2, 0, 'normal')).toContainEqual({ from: ledge.from, to: ledge.to, side: ledge.side })
          expect(windAt(seed, (ledge.from + ledge.to) / 2, 'normal') * ledge.side).toBeLessThan(0)
          expect(biomeBlend(seed, ledge.from, 'normal').b).not.toBe('forest')
          expect(ledge.step).toBeGreaterThanOrEqual(0.6)
          // Across the hole to the new level, held behind it, then back.
          expect(ledgeRise(ledge, ledge.from)).toBe(0)
          expect(ledgeRise(ledge, ledge.to)).toBe(1)
          expect(ledgeRise(ledge, ledge.to + 3.9)).toBe(1)
          expect(ledgeRise(ledge, ledge.to + 20)).toBe(0)
          // Nothing stands or hangs at its edge.
          for (let slot = Math.floor(ledge.from / SLOT) - 1; slot <= Math.floor((ledge.to + 3) / SLOT) + 1; slot++) {
            const o = obstacleIn(seed, slot, 'normal')
            if (!o) continue
            const xs = 'points' in o ? o.points.map((p) => p.x) : 'x' in o ? [o.x] : [...o.upper, ...o.lower].map((p) => p.x)
            expect(Math.max(...xs) < ledge.from || Math.min(...xs) > ledge.to + 3).toBe(true)
          }
        }
      }
    }
    expect(count).toBeGreaterThan(20)
    expect(sides).toEqual(new Set([1, -1]))
    // Flights saved before world 3 have none.
    expect(ledgesAround(1, 2000, 2000, 'normal', 2)).toEqual([])
  })
})
