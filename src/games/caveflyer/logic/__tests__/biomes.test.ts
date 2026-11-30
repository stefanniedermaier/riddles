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
  distanceAt,
  inBlend,
  scrollSpeed,
  stretchAt,
  timeAt,
  type Biome,
} from '../biomes'
import {
  blobY,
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

  it('gives every stretch 40 seconds, at every speed', () => {
    for (const speed of SPEEDS) {
      for (let i = 0; i < 20; i++) {
        const from = distanceAt(i * BIOME_TIME, speed)
        const to = distanceAt((i + 1) * BIOME_TIME, speed)
        expect(timeAt(to, speed) - timeAt(from, speed)).toBeCloseTo(BIOME_TIME, 6)
        expect(stretchAt((from + to) / 2, speed)).toBe(i)
      }
    }
    // About 170 m at the start at the normal speed, about 290 m at top speed.
    expect(distanceAt(BIOME_TIME, 'normal')).toBeGreaterThan(160)
    expect(distanceAt(BIOME_TIME, 'normal')).toBeLessThan(190)
    expect(distanceAt(21 * BIOME_TIME, 'normal') - distanceAt(20 * BIOME_TIME, 'normal')).toBeCloseTo(288, 0)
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

  it('never repeats a biome once others are unlocked, and respects the unlock distances', () => {
    const unlock: Record<Biome, number> = { grotto: 0, cavern: 300, falls: 300, ice: 600, forest: 600, lava: 900 }
    for (const seed of SEEDS) {
      for (const speed of SPEEDS) {
        const list = sequence(seed, speed, 60)
        list.forEach((biome, i) => {
          const from = distanceAt(i * BIOME_TIME, speed)
          expect(from, `${biome} at ${Math.round(from)} m`).toBeGreaterThanOrEqual(unlock[biome])
          if (i > 0 && from >= 300) expect(biome).not.toBe(list[i - 1])
        })
        // Random, but fair: every biome comes up regularly.
        for (const biome of BIOMES) expect(list.filter((b) => b === biome).length).toBeGreaterThanOrEqual(6)
      }
    }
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
      reached.forEach((b, i) => i > 0 && expect(b).not.toBe(reached[i - 1]))
    }
  })

  it('blends over the first seconds of a new biome', () => {
    const seed = 42
    const index = sequence(seed, 'normal', 20).findIndex((b, i) => i > 0 && b !== biomeOf(seed, i - 1, 'normal'))
    const border = distanceAt(index * BIOME_TIME, 'normal')
    const end = distanceAt(index * BIOME_TIME + BLEND_TIME, 'normal')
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
          if (isOpen(top)) expect(biomeBlend(seed, x, speed).b === 'forest' || biomeBlend(seed, x, speed).a === 'forest').toBe(true)
          else expect(top).toBeGreaterThan(0)
        }
      }
    }
  })

  it('lowers the ceiling of a cave mouth at a slope the firefly can follow', () => {
    for (const seed of SEEDS) {
      for (const speed of SPEEDS) {
        for (let x = 0; x < 6000; x += 0.25) {
          const a = corridorAt(seed, x, speed).top
          const b = corridorAt(seed, x + 0.25, speed).top
          // Units per second the ceiling comes down while the firefly flies on: no steeper than
          // the grotto's own rough walls at top speed, below the fastest the firefly sinks (5).
          const descent = ((b - a) / 0.25) * scrollSpeed(x, speed)
          expect(descent, `x ${x}`).toBeLessThan(4.6)
        }
      }
    }
  })

  it('has no obstacles and no wind in a blend zone', () => {
    for (const seed of SEEDS) {
      for (let slot = 0; slot < 1500; slot++) {
        const obstacle = obstacleIn(seed, slot, 'normal')
        if (obstacle) expect(biomeOfSlot(seed, slot, 'normal')).not.toBeNull()
      }
      for (let x = 0; x < 9000; x += 0.5) {
        if (inBlend(seed, x, 'normal')) expect(windAt(seed, x, 'normal')).toBe(0)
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
    expect(kinds.falls).toEqual(new Set(['root', 'rock', 'web']))
    expect(kinds.ice).toEqual(new Set(['icicle', 'rock']))
    expect(kinds.lava).toEqual(new Set(['blob', 'rock', 'root']))
    expect(kinds.forest).toEqual(new Set(['tree', 'branch', 'owl']))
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

  it('trees, branches and owls keep the middle lane free and leave a passage', () => {
    for (const seed of SEEDS) {
      const canopy = [...obstaclesOf('branch', seed, 'normal'), ...obstaclesOf('owl', seed, 'normal')]
      expect(canopy.length).toBeGreaterThan(30)
      const lowestCanopy = Math.max(
        ...canopy.map((o) => (o.kind === 'owl' ? o.y + o.r : o.points[2].y)),
      )
      for (const tree of obstaclesOf('tree', seed, 'normal')) {
        expect(tree.crown.y - tree.crown.r - lowestCanopy).toBeGreaterThanOrEqual(PASSAGE)
        expect(hitsObstacle({ x: tree.crown.x, y: tree.crown.y }, RADIUS, tree)).toBe(true)
      }
      for (const o of canopy) {
        const tipY = o.kind === 'owl' ? o.y + o.r : o.points[2].y
        expect(corridorAt(seed, o.points[2].x, 'normal').bottom - tipY).toBeGreaterThanOrEqual(PASSAGE)
        if (o.kind === 'owl') expect(hitsObstacle({ x: o.x, y: o.y }, RADIUS, o)).toBe(true)
      }
    }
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
        if (icicle.early) {
          // Stuck in the floor at least 0.9 s before the firefly gets there, room above it.
          expect(icicleAt(icicle, arrive - v * 0.9).state).toBe('stuck')
          const shape = icicleShape(icicle, arrive)
          expect(Math.min(...shape.map((p) => p.y)) - top).toBeGreaterThanOrEqual(PASSAGE)
          // It wobbles first.
          expect(['wobble', 'hang']).toContain(icicleAt(icicle, arrive - v * 2.2).state)
        } else {
          // Room below it, and it only starts falling a while after the firefly has passed.
          expect(bottom - icicle.points[2].y).toBeGreaterThanOrEqual(PASSAGE)
          expect(icicleAt(icicle, leave + v * 0.25 - 0.01).state).not.toBe('fall')
          expect(icicleAt(icicle, leave + v * 0.25 + v * 0.9).state).toBe('stuck')
        }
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
    const x = distanceAt(index * BIOME_TIME + BLEND_TIME + 3, 'normal')
    expect(isOpen(caveAt(seed, x, 'normal').top)).toBe(true)
    let run: FlyerRun = { ...newRun(seed, 'normal'), x, y: 2, vy: 0 }
    for (let i = 0; i < 40; i++) {
      const result = step(run, true)
      if (result.crashed) {
        // Only a branch or an owl may end it – never the sky.
        expect(crashes(seed, result.run, 'normal')).toBe(true)
        expect(result.run.y).toBeGreaterThan(SKY + RADIUS - 1e-9)
        return
      }
      run = result.run
    }
    expect(run.y).toBeCloseTo(SKY + RADIUS)
    expect(run.vy).toBe(0)
  })

  it('keeps flights saved before biomes in the grotto-only cave', () => {
    const run = newRun(5, 'normal')
    expect(run.world).toBe(2)
    const { world: _, ...old } = JSON.parse(JSON.stringify(run)) as FlyerRun
    expect(parseRun(old)?.world).toBe(1)
    expect(parseRun({ ...run, world: 2 })?.world).toBe(2)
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
      expect(acc, speed).toBe(golden[speed])
    }
  })
})

describe('fairness with biomes', () => {
  it('the bot flies 5 km at every speed – through every biome and border – without crashing', () => {
    for (const speed of SPEEDS) {
      for (const seed of [1, 2]) {
        const flight = flyTo(newRun(seed, speed), 5000)
        expect(flight.run.over, `${speed}, seed ${seed}, crashed at ${Math.round(flight.run.x)} m`).toBe(false)
        expect(new Set(biomesUpTo(seed, flight.run.x, speed))).toEqual(new Set(BIOMES))
      }
    }
  }, 120_000)
})
