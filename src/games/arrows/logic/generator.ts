/**
 * Arrows generator.
 *
 * The board is built in **reverse removal order**: every new arrow is placed so that its exit
 * ray (head → edge) crosses none of the arrows placed before it. Removing the arrows in the
 * reverse placement order is therefore always possible – every puzzle is solvable by
 * construction. Later arrows may (and usually do) sit on the rays of earlier ones, which
 * creates the dependency chains that make the puzzle interesting.
 *
 * Two heads side by side never point the same way: a row of parallel arrows that all leave
 * alike is a block of taps, not a puzzle.
 */
import { createRng, hashSeed, type Rng } from '@/core/rng'

import { dependencyDepth, freeArrows, headOf, rayCells, sideCells, solveOrder } from './analysis'
import { DELTAS, SIZES, type Arrow, type ArrowsPuzzle, type Difficulty, type Direction } from './types'

export interface DifficultyParams {
  /** Inclusive window for the number of arrows. */
  arrows: readonly [number, number]
  /** Inclusive window for the dependency depth. */
  depth: readonly [number, number]
  /** Longest arrow (cells). */
  maxLength: number
  /** Minimum share of covered cells. */
  coverage: number
  /**
   * Most arrows that may leave right at the start. Many of them make the puzzle a chore of
   * tapping (mostly arrows on the edge pointing straight out) rather than a puzzle.
   */
  free: number
}

export const PARAMS: Record<Difficulty, DifficultyParams> = {
  easy: { arrows: [8, 13], depth: [3, 4], maxLength: 4, coverage: 0.8, free: 3 },
  medium: { arrows: [14, 22], depth: [5, 6], maxLength: 5, coverage: 0.82, free: 4 },
  hard: { arrows: [22, 32], depth: [7, 9], maxLength: 6, coverage: 0.82, free: 5 },
  expert: { arrows: [32, 52], depth: [8, 99], maxLength: 6, coverage: 0.8, free: 6 },
}

/**
 * Chance that an arrow may point straight out of the board from its edge (an empty way: it is
 * free from the start, which only adds a tap).
 */
const EDGE_OUT_CHANCE = 0.04
/** Chance that a new head is picked on the way of an arrow placed before (so it blocks it). */
const ON_RAY_CHANCE = 0.75

/** Candidate boards tried per puzzle before the best one so far is used. */
const MAX_ATTEMPTS = 300

export interface GenerateRequest {
  difficulty: Difficulty
  seed: number
}

function neighbours(size: number, cell: number): number[] {
  const row = Math.floor(cell / size)
  const col = cell % size
  const result: number[] = []
  for (const [dr, dc] of Object.values(DELTAS)) {
    const r = row + dr
    const c = col + dc
    if (r >= 0 && r < size && c >= 0 && c < size) result.push(r * size + c)
  }
  return result
}

/** Random arrow length 1…max, weighted towards 2–4 cells. */
function pickLength(rng: Rng, max: number): number {
  const weights = [1, 4, 5, 4, 2, 1].slice(0, max)
  let roll = rng.next() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i]!
    if (roll < 0) return i + 1
  }
  return max
}

/** One candidate board (no grading yet). */
function buildBoard(size: number, params: DifficultyParams, rng: Rng): Arrow[] {
  const occ = new Int32Array(size * size).fill(-1)
  const arrows: Arrow[] = []
  const free = (cell: number) => occ[cell] === -1

  // How many earlier arrows have each cell on their way: an arrow placed there blocks them.
  const onRays = new Int32Array(size * size)
  // The direction of the head on each cell (-1 = no head there).
  const headDir = new Int8Array(size * size).fill(-1)
  let failures = 0
  while (arrows.length < params.arrows[1] && failures < size * size * 2) {
    const freeCells = [...occ.keys()].filter(free)
    if (freeCells.length === 0) break
    const blocking = freeCells.filter((cell) => onRays[cell]! > 0)
    const head = rng.pick(blocking.length && rng.chance(ON_RAY_CHANCE) ? blocking : freeCells)
    const dirs = rng.shuffle([0, 1, 2, 3] as Direction[])
    let placed: Arrow | null = null

    for (const dir of dirs) {
      const ray = rayCells(size, head, dir)
      if (!ray.every(free)) continue
      if (sideCells(size, head, dir).some((cell) => headDir[cell] === dir)) continue
      if (ray.length === 0 && !rng.chance(EDGE_OUT_CHANCE)) continue
      const rayCellsSet = new Set(ray)
      const length = pickLength(rng, params.maxLength)
      const cells = [head]
      // The cell behind the head fixes the direction of the last segment.
      const [dr, dc] = DELTAS[dir]
      const behindRow = Math.floor(head / size) - dr
      const behindCol = (head % size) - dc
      if (length > 1 && behindRow >= 0 && behindRow < size && behindCol >= 0 && behindCol < size) {
        const behind = behindRow * size + behindCol
        if (free(behind)) {
          cells.unshift(behind)
          // Grow the tail as a random walk, preferring tight spots to avoid isolated holes.
          while (cells.length < length) {
            const tail = cells[0]!
            const options = neighbours(size, tail).filter(
              (cell) => free(cell) && !cells.includes(cell) && !rayCellsSet.has(cell),
            )
            if (options.length === 0) break
            const scored = options.map((cell) => ({
              cell,
              score:
                neighbours(size, cell).filter((n) => free(n) && !cells.includes(n)).length +
                rng.next() * 2.5,
            }))
            scored.sort((a, b) => a.score - b.score)
            cells.unshift(scored[0]!.cell)
          }
        }
      }
      if (cells.length === 1 && length > 1 && rng.chance(0.75)) continue // prefer longer arrows
      placed = { id: arrows.length, cells, dir }
      break
    }

    if (!placed) {
      failures++
      continue
    }
    for (const cell of placed.cells) occ[cell] = placed.id
    headDir[head] = placed.dir
    for (const cell of rayCells(size, headOf(placed), placed.dir)) onRays[cell]!++
    arrows.push(placed)
  }
  fillHoles(size, params, arrows, occ, rng)
  return arrows
}

/** How much longer than `maxLength` an arrow may grow when it fills a hole. */
export const GROWN_EXTRA = 2

/**
 * Fills holes left inside the board (a head there needs a clear way to the edge, which is rare
 * late on): arrows grow their tails into neighbouring empty cells, a little beyond the usual
 * length. Heads and their ways stay; a tail on another arrow's way makes that one wait – kept
 * only while the board stays solvable.
 */
function fillHoles(size: number, params: DifficultyParams, arrows: Arrow[], occ: Int32Array, rng: Rng): void {
  const limit = params.maxLength + GROWN_EXTRA
  const solvable = () => solveOrder({ seed: 0, difficulty: 'easy', size, arrows, depth: 0 }) !== null
  let grown = true
  while (grown) {
    grown = false
    for (const arrow of rng.shuffle([...arrows])) {
      if (arrow.cells.length >= limit) continue
      const ray = new Set(rayCells(size, headOf(arrow), arrow.dir))
      // A one-cell arrow can only grow straight back: its tail fixes the head's direction.
      const [dr, dc] = DELTAS[arrow.dir]
      const head = headOf(arrow)
      const behind = (Math.floor(head / size) - dr) * size + (head % size) - dc
      const options = neighbours(size, arrow.cells[0]!).filter(
        (cell) => occ[cell] === -1 && !ray.has(cell) && (arrow.cells.length > 1 || cell === behind),
      )
      if (!options.length) continue
      const cell = rng.pick(options)
      arrow.cells.unshift(cell)
      occ[cell] = arrow.id
      if (solvable()) {
        grown = true
      } else {
        arrow.cells.shift()
        occ[cell] = -1
      }
    }
  }
}

/** Penalty of a candidate board relative to the difficulty targets (0 = inside all windows). */
function distance(arrows: number, depth: number, coverage: number, free: number, params: DifficultyParams): number {
  const outside = (value: number, [lo, hi]: readonly [number, number]) =>
    value < lo ? lo - value : value > hi ? value - hi : 0
  return (
    outside(arrows, params.arrows) * 2 +
    outside(depth, params.depth) * 3 +
    Math.max(0, params.coverage - coverage) * 40 +
    Math.max(0, free - params.free) * 2
  )
}

export function generatePuzzle(difficulty: Difficulty, seed: number): ArrowsPuzzle {
  const size = SIZES[difficulty]
  const params = PARAMS[difficulty]
  let best: { puzzle: ArrowsPuzzle; distance: number } | null = null

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = createRng(hashSeed('arrows', seed, attempt))
    const arrows = buildBoard(size, params, rng)
    // Shuffle ids so the placement order is not visible in the data.
    const order = rng.shuffle(arrows.map((_, index) => index))
    const shuffled = order.map((from, id) => ({ ...arrows[from]!, id }))
    const puzzle: ArrowsPuzzle = { seed, difficulty, size, arrows: shuffled, depth: 0 }
    puzzle.depth = dependencyDepth(puzzle)
    const covered = shuffled.reduce((sum, arrow) => sum + arrow.cells.length, 0) / (size * size)
    const d = distance(shuffled.length, puzzle.depth, covered, freeArrows(puzzle).length, params)
    if (!best || d < best.distance) best = { puzzle, distance: d }
    if (d === 0) break
  }
  return best!.puzzle
}

export function handleGenerateRequest(request: GenerateRequest): ArrowsPuzzle {
  return generatePuzzle(request.difficulty, request.seed)
}
