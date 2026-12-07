/**
 * Crates generator.
 *
 * 1. Room shape: 3 × 3 floor/wall templates (rotated, mirrored) on a coarse grid, then the
 *    largest floor area is kept, dead ends are filled and rooms with too much open floor or
 *    too little floor are rejected.
 * 2. Targets on floor cells a crate can be pulled away from.
 * 3. Reverse play: from the solved state (every crate on a target, the figure in any free
 *    region) a breadth-first search over **pulls** – the inverse of pushes. Every state it
 *    reaches is solvable by construction, and its depth is the fewest pushes that solve it.
 * 4. The deepest states are solved forwards (push-optimal) and rated (`rating.ts`); the best
 *    one inside the difficulty's band becomes the start.
 */
import { createRng, hashSeed, type Rng } from '@/core/rng'

import { analyse } from './deadlocks'
import { ratingOf, solutionStats } from './rating'
import { isFloor, neighbour } from './room'
import { solve, stateKey, walkRegion } from './solver'
import { CRATE_COUNT, DIRS, type Difficulty, type Room } from './types'
import { Walker } from './walker'

export interface GeneratorParams {
  /** Coarse grid of 3 × 3 templates (cols × rows); the inner area is three times that. */
  blocks: readonly [number, number]
  crates: number
  /** Crates allowed to start on a target. */
  onTarget: number
  /** Fewest floor cells, as a share of the inner area. */
  minFloor: number
  /** Most fully open 3 × 3 squares. */
  maxOpen: number
  /** States the reverse search may visit. */
  reverseNodes: number
  /** Deepest states solved forwards and rated. */
  candidates: number
  /** Rating band of the chosen start. */
  rating: readonly [number, number]
}

export const PARAMS: Record<Difficulty, GeneratorParams> = {
  easy: { blocks: [2, 2], crates: CRATE_COUNT.easy, onTarget: 0, minFloor: 0.5, maxOpen: 1, reverseNodes: 6_000, candidates: 4, rating: [8, 22] },
  medium: { blocks: [2, 3], crates: CRATE_COUNT.medium, onTarget: 1, minFloor: 0.45, maxOpen: 1, reverseNodes: 20_000, candidates: 5, rating: [18, 40] },
  hard: { blocks: [3, 3], crates: CRATE_COUNT.hard, onTarget: 1, minFloor: 0.42, maxOpen: 2, reverseNodes: 20_000, candidates: 6, rating: [28, 70] },
  expert: { blocks: [3, 4], crates: CRATE_COUNT.expert, onTarget: 1, minFloor: 0.4, maxOpen: 2, reverseNodes: 25_000, candidates: 6, rating: [42, 120] },
}

/** 3 × 3 templates: `#` wall, space floor. Each is used rotated and mirrored as well. */
const TEMPLATES: readonly string[] = [
  '         ',
  '#        ',
  '##       ',
  '###      ',
  '#  #     ',
  '#      ##',
  ' #       ',
  ' #  #    ',
  '    #    ',
  '#   #    ',
  '# #      ',
  '## #     ',
  ' ##   #  ',
  '#  ##    ',
  '###   ###',
  '  ##     ',
]

/** A template turned `turns` × 90° and mirrored, as nine 0/1 cells. */
function template(rng: Rng): number[] {
  let cells = [...rng.pick(TEMPLATES)].map((ch) => (ch === '#' ? 1 : 0))
  for (let t = rng.int(4); t > 0; t--) cells = cells.map((_, i) => cells[(2 - (i % 3)) * 3 + Math.floor(i / 3)]!)
  if (rng.chance(0.5)) cells = cells.map((_, i) => cells[Math.floor(i / 3) * 3 + 2 - (i % 3)]!)
  return cells
}

/** Builds the walls of a room shape, or null when it is rejected. */
export function roomShape(rng: Rng, params: GeneratorParams): Room | null {
  const [bc, br] = params.blocks
  const cols = bc * 3 + 2
  const rows = br * 3 + 2
  const walls = new Array<number>(cols * rows).fill(1)
  for (let by = 0; by < br; by++) {
    for (let bx = 0; bx < bc; bx++) {
      const cells = template(rng)
      for (let i = 0; i < 9; i++) {
        walls[(by * 3 + 1 + Math.floor(i / 3)) * cols + bx * 3 + 1 + (i % 3)] = cells[i]!
      }
    }
  }
  const room: Room = { cols, rows, walls, targets: [], crates: [], player: 0 }

  // Fill dead ends (floor with three walls around it) until none is left.
  for (let changed = true; changed; ) {
    changed = false
    for (let cell = 0; cell < walls.length; cell++) {
      if (walls[cell]) continue
      const open = DIRS.filter((d) => isFloor(room, neighbour(room, cell, d))).length
      if (open <= 1) {
        walls[cell] = 1
        changed = true
      }
    }
  }

  // Keep the largest floor area.
  let best: Uint8Array | null = null
  let bestSize = 0
  const done = new Uint8Array(walls.length)
  for (let cell = 0; cell < walls.length; cell++) {
    if (walls[cell] || done[cell]) continue
    const { seen } = walkRegion(room, cell, new Set())
    let size = 0
    for (let c = 0; c < seen.length; c++) {
      if (seen[c]) {
        done[c] = 1
        size++
      }
    }
    if (size > bestSize) {
      best = seen
      bestSize = size
    }
  }
  if (!best || bestSize < params.minFloor * bc * br * 9) return null
  for (let cell = 0; cell < walls.length; cell++) if (!best[cell]) walls[cell] = 1

  // Too much open floor makes easy rooms.
  let open = 0
  for (let y = 0; y + 3 <= rows; y++) {
    for (let x = 0; x + 3 <= cols; x++) {
      let free = true
      for (let i = 0; i < 9 && free; i++) free = walls[(y + Math.floor(i / 3)) * cols + x + (i % 3)] === 0
      if (free) open++
    }
  }
  if (open > params.maxOpen) return null
  return crop(room)
}

/** Cuts the room down to its floor plus one ring of wall. */
export function crop(room: Room): Room {
  const { cols, rows, walls } = room
  let left = cols
  let right = 0
  let top = rows
  let bottom = 0
  for (let cell = 0; cell < walls.length; cell++) {
    if (walls[cell]) continue
    const x = cell % cols
    const y = Math.floor(cell / cols)
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.min(top, y)
    bottom = Math.max(bottom, y)
  }
  const nc = right - left + 3
  const nr = bottom - top + 3
  const at = (cell: number) => (Math.floor(cell / cols) - top + 1) * nc + (cell % cols) - left + 1
  const nw = new Array<number>(nc * nr).fill(1)
  for (let cell = 0; cell < walls.length; cell++) if (!walls[cell]) nw[at(cell)] = 0
  const map = (cells: number[]) => cells.map(at)
  return { cols: nc, rows: nr, walls: nw, targets: map(room.targets), crates: map(room.crates), player: at(room.player) }
}

/** Floor cells a crate can be pulled away from (a target needs room around it). */
function pullable(room: Room, cell: number): boolean {
  return DIRS.some((d) => {
    const a = neighbour(room, cell, d)
    return isFloor(room, a) && isFloor(room, neighbour(room, a, d))
  })
}

interface ReverseState {
  crates: number[] // sorted
  player: number // a cell of the figure's region
  depth: number
}

/**
 * Breadth-first search over pulls from the solved state. Returns the states found, in order
 * of depth (the fewest pushes that solve them).
 */
export function reverseSearch(room: Room, maxNodes: number): ReverseState[] {
  const cells = room.walls.length
  const walker = new Walker(room)
  const goal = [...room.targets].sort((a, b) => a - b)
  const seenKeys = new Set<number | string>()
  const states: ReverseState[] = []
  walker.setCrates(goal)
  // The figure can stand in any free region of the solved room.
  for (let cell = 0; cell < cells; cell++) {
    if (room.walls[cell] || walker.hasCrate(cell)) continue
    const key = stateKey(goal, walker.fill(cell), cells)
    if (seenKeys.has(key)) continue
    seenKeys.add(key)
    states.push({ crates: goal, player: cell, depth: 0 })
  }
  const pulls: number[] = []
  for (let i = 0; i < states.length && states.length < maxNodes; i++) {
    const state = states[i]!
    walker.setCrates(state.crates)
    walker.fill(state.player)
    // Pulls the figure can make: it stands next to the crate (in direction k) and steps on.
    pulls.length = 0
    for (const crate of state.crates) {
      for (let k = 0; k < 4; k++) {
        const stand = walker.next[crate * 4 + k]!
        if (stand < 0 || !walker.reached(stand)) continue
        const back = walker.next[stand * 4 + k]!
        if (back < 0 || walker.hasCrate(back)) continue
        pulls.push(crate, stand, back)
      }
    }
    for (let p = 0; p < pulls.length; p += 3) {
      const crate = pulls[p]!
      const stand = pulls[p + 1]!
      const back = pulls[p + 2]!
      const crates = state.crates.map((c) => (c === crate ? stand : c)).sort((a, b) => a - b)
      walker.setCrates(crates)
      const key = stateKey(crates, walker.fill(back), cells)
      if (seenKeys.has(key)) continue
      seenKeys.add(key)
      states.push({ crates, player: back, depth: state.depth + 1 })
    }
  }
  return states
}

export interface GeneratedRoom extends Room {
  /** Push-optimal solution in LURD form. */
  solution: string
  rating: number
}

/** One attempt with a room shape; null if it yields no start inside the band. */
/** Why attempts fail – for the tuning test. */
type AttemptStats = Record<'shape' | 'spots' | 'shallow' | 'low' | 'high' | 'budget' | 'ok', number>

function attempt(rng: Rng, params: GeneratorParams, stats?: AttemptStats): GeneratedRoom | null {
  const count = (reason: keyof AttemptStats) => {
    if (stats) stats[reason]++
    return null
  }
  const shape = roomShape(rng, params)
  if (!shape) return count('shape')
  const spots = []
  for (let cell = 0; cell < shape.walls.length; cell++) if (!shape.walls[cell] && pullable(shape, cell)) spots.push(cell)
  if (spots.length < params.crates * 3) return count('spots')
  const targets = rng.shuffle(spots).slice(0, params.crates).sort((a, b) => a - b)
  const base: Room = { ...shape, targets, crates: targets, player: 0 }

  const states = reverseSearch(base, params.reverseNodes)
  const targetSet = new Set(targets)
  const fits = states.filter(
    (s) => s.depth > 0 && s.crates.filter((c) => targetSet.has(c)).length <= params.onTarget,
  )
  if (fits.length === 0) return count('shallow')
  const maxDepth = fits[fits.length - 1]!.depth
  // A rating is at least the number of pushes; too shallow rooms cannot reach the band.
  if (maxDepth * 3 < params.rating[0]) return count('shallow')
  const deepest = fits.filter((s) => s.depth >= maxDepth - 1)
  const picks = rng.shuffle([...deepest]).slice(0, params.candidates)

  const info = analyse(base)
  let chosen: GeneratedRoom | null = null
  for (const state of picks) {
    const region = walkRegion(base, state.player, new Set(state.crates)).seen
    const free = []
    for (let c = 0; c < region.length; c++) if (region[c]) free.push(c)
    const room: Room = { ...base, crates: state.crates, player: rng.pick(free) }
    const result = solve(room, room, { info, maxNodes: params.reverseNodes * 2 })
    if (result.status !== 'solved') {
      count('budget')
      continue
    }
    const rating = ratingOf(solutionStats(room, result.moves))
    if (rating < params.rating[0]) continue
    const candidate: GeneratedRoom = { ...room, solution: result.moves, rating }
    // Inside the band: the highest rating wins. Above it: the lowest, as a fallback.
    if (
      !chosen ||
      (rating <= params.rating[1] && (chosen.rating > params.rating[1] || rating > chosen.rating)) ||
      (rating > params.rating[1] && chosen.rating > params.rating[1] && rating < chosen.rating)
    ) {
      chosen = candidate
    }
  }
  if (!chosen) return count('low')
  if (chosen.rating > params.rating[1]) return count('high')
  count('ok')
  return chosen
}

/** A room for `difficulty`, the same for the same seed. */
export function generateRoom(difficulty: Difficulty, seed: number, params = PARAMS[difficulty]): GeneratedRoom {
  for (let n = 0; ; n++) {
    const room = attempt(createRng(hashSeed('crates', seed, n)), params)
    if (room) return room
  }
}

// --- Way out --------------------------------------------------------------------------------

export interface ExitParams {
  /** Coarse grid of 3 × 3 templates, as for platform rooms. */
  blocks: readonly [number, number]
  /** Crates as a share of the floor (not counting the cells next to the exit). */
  crates: number
  minFloor: number
  maxOpen: number
  /** Reverse walks per room shape; each one that closes the way is solved and rated. */
  walks: number
  /** Pulls per reverse walk. */
  walkLength: number
  /** Hill-climbing steps on the best walk's room … */
  climb: number
  /** … and the solver states they may expand in all (keeps an attempt within a second or so). */
  climbNodes: number
  /** Most crates, as a share of the floor. */
  maxCrates: number
  /** States the solver may expand per candidate. */
  maxNodes: number
  /** Rating band of the chosen start. */
  rating: readonly [number, number]
}

export const EXIT_PARAMS: Record<Difficulty, ExitParams> = {
  easy: { blocks: [2, 2], crates: 0.2, minFloor: 0.5, maxOpen: 1, walks: 20, walkLength: 40, climb: 150, climbNodes: 60_000, maxCrates: 0.3, maxNodes: 4_000, rating: [6, 18] },
  medium: { blocks: [2, 3], crates: 0.2, minFloor: 0.45, maxOpen: 1, walks: 20, walkLength: 40, climb: 200, climbNodes: 60_000, maxCrates: 0.3, maxNodes: 8_000, rating: [10, 30] },
  hard: { blocks: [3, 3], crates: 0.2, minFloor: 0.42, maxOpen: 2, walks: 20, walkLength: 40, climb: 300, climbNodes: 60_000, maxCrates: 0.3, maxNodes: 15_000, rating: [14, 45] },
  expert: { blocks: [3, 4], crates: 0.2, minFloor: 0.4, maxOpen: 2, walks: 20, walkLength: 40, climb: 400, climbNodes: 60_000, maxCrates: 0.3, maxNodes: 25_000, rating: [20, 60] },
}

/** Exit candidates: edge cells (no corners) whose neighbour inside is floor. */
function exitCells(room: Room): number[] {
  const { cols, rows, walls } = room
  const cells: number[] = []
  for (let col = 1; col < cols - 1; col++) {
    if (!walls[cols + col]) cells.push(col)
    if (!walls[(rows - 2) * cols + col]) cells.push((rows - 1) * cols + col)
  }
  for (let row = 1; row < rows - 1; row++) {
    if (!walls[row * cols + 1]) cells.push(row * cols)
    if (!walls[row * cols + cols - 2]) cells.push(row * cols + cols - 1)
  }
  return cells
}

/** Walking distance from `from` to every floor cell (−1: unreachable). */
function distances(room: Room, from: number): Int32Array {
  const dist = new Int32Array(room.walls.length).fill(-1)
  dist[from] = 0
  const queue = [from]
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i]!
    for (const d of DIRS) {
      const n = neighbour(room, cell, d)
      if (!isFloor(room, n) || dist[n]! >= 0) continue
      dist[n] = dist[cell]! + 1
      queue.push(n)
    }
  }
  return dist
}

/**
 * One *Way out* attempt with a room shape; null if it ends below the band.
 *
 * 1. Backwards: crates stand somewhere, the figure at the exit. Random walks of pulls lead it
 *    into the mine, pulling crates after it, until it has shut itself in. Every such end can
 *    be solved (by pushing the crates back); the hardest one is the starting point.
 * 2. Hill climbing: add, remove or move one crate and solve again (push-optimal); the change
 *    stays if the room is still solvable and at least as hard. This piles up blockades along
 *    the way out.
 */
function exitAttempt(rng: Rng, params: ExitParams): GeneratedRoom | null {
  const shape = roomShape(rng, { ...params, onTarget: 0, reverseNodes: 0, candidates: 0 })
  if (!shape) return null
  const exits = exitCells(shape)
  if (exits.length === 0) return null
  const exit = rng.pick(exits)
  const base: Room = { ...shape, walls: shape.walls.map((w, c) => (c === exit ? 0 : w)), exit }
  const dist = distances(base, exit)
  const floor: number[] = []
  for (let c = 0; c < dist.length; c++) if (dist[c]! > 1) floor.push(c)
  if (floor.length < 12) return null

  const crates = rng.shuffle([...floor]).slice(0, Math.max(2, Math.round(floor.length * params.crates))).sort((a, b) => a - b)
  const walker = new Walker(base)
  // Reverse walks: the figure walks in from the exit, pulling crates after it; the end of a
  // walk with the way out closed is a candidate.
  const picks: { crates: number[]; player: number }[] = []
  const pulls: number[] = []
  for (let w = 0; w < params.walks; w++) {
    let state = { crates: [...crates], player: exit }
    for (let step = 0; step < params.walkLength; step++) {
      walker.setCrates(state.crates)
      walker.fill(state.player)
      pulls.length = 0
      for (const crate of state.crates) {
        for (let k = 0; k < 4; k++) {
          const stand = walker.next[crate * 4 + k]!
          if (stand < 0 || stand === exit || !walker.reached(stand)) continue
          const back = walker.next[stand * 4 + k]!
          if (back >= 0 && !walker.hasCrate(back)) pulls.push(crate, stand, back)
        }
      }
      if (pulls.length === 0) break
      // Of two random pulls, the one that leads further in.
      let p = rng.int(pulls.length / 3) * 3
      const q = rng.int(pulls.length / 3) * 3
      if (dist[pulls[q + 2]!]! > dist[pulls[p + 2]!]!) p = q
      const [crate, stand, back] = [pulls[p]!, pulls[p + 1]!, pulls[p + 2]!]
      state = { crates: state.crates.map((c) => (c === crate ? stand : c)), player: back }
    }
    walker.setCrates(state.crates)
    walker.fill(state.player)
    if (!walker.reached(exit)) picks.push({ crates: [...state.crates].sort((a, b) => a - b), player: state.player })
  }
  if (picks.length === 0) return null

  // The best end of a walk …
  let best: { room: GeneratedRoom; nodes: number } | null = null
  for (const state of picks) {
    // The figure starts at the far end of its region.
    walker.setCrates(state.crates)
    walker.fill(state.player)
    let player = state.player
    for (let c = 0; c < dist.length; c++) if (walker.reached(c) && dist[c]! > dist[player]!) player = c
    const rated = rate({ ...base, crates: state.crates, player }, params.maxNodes)
    if (rated && (!best || rated.room.rating > best.room.rating)) best = rated
  }
  if (!best) return null

  // … then hill climbing: add, remove or move one crate; keep it if the room stays solvable
  // and is at least as hard (equal ratings let the search wander across plateaus).
  const most = Math.round(floor.length * params.maxCrates)
  let spent = 0
  for (let step = 0; step < params.climb && spent < params.climbNodes && best.room.rating < params.rating[1]; step++) {
    // Halfway and still far below the band: this room will not get there.
    if (step === params.climb >> 1 && best.room.rating * 3 < params.rating[0] * 2) return null
    const current = best.room
    const free = floor.filter((c) => c !== current.player && !current.crates.includes(c))
    const kind = rng.int(3)
    const one = rng.int(current.crates.length)
    let next: number[]
    if (kind === 0 && current.crates.length < most) next = [...current.crates, rng.pick(free)]
    else if (kind === 1 && current.crates.length > 2) next = current.crates.filter((_, i) => i !== one)
    else next = current.crates.map((c, i) => (i === one ? rng.pick(free) : c))
    // A mutation that takes far longer to solve than the current room is dropped early.
    const budget = Math.min(params.maxNodes, Math.max(1_500, best.nodes * 4))
    const rated = rate({ ...base, crates: next.sort((a, b) => a - b), player: current.player }, budget, (n) => (spent += n))
    if (rated && rated.room.rating >= current.rating && rated.room.rating <= params.rating[1]) best = rated
  }
  return best.room.rating < params.rating[0] ? null : best.room
}

/** Solves a *Way out* room and rates it; null if it is open from the start or not solved. */
function rate(room: Room, maxNodes: number, spend?: (nodes: number) => void): { room: GeneratedRoom; nodes: number } | null {
  const result = solve(room, room, { maxNodes })
  spend?.(result.nodes)
  if (result.status !== 'solved' || result.pushes === 0) return null
  return { room: { ...room, solution: result.moves, rating: ratingOf(solutionStats(room, result.moves)) }, nodes: result.nodes }
}

/** A *Way out* room for `difficulty`, the same for the same seed. */
export function generateExitRoom(difficulty: Difficulty, seed: number, params = EXIT_PARAMS[difficulty]): GeneratedRoom {
  for (let n = 0; ; n++) {
    const room = exitAttempt(createRng(hashSeed('crates-exit', seed, n)), params)
    if (room) return room
  }
}
