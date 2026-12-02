import { areaCells, cloneBoard, colCells, findAnyMove, newItem, newPiece, shuffleBoard } from './board'
import { findMatches, specialForGroup, type MatchGroup } from './match'
import { CELL_SCORE, SPECIAL_BONUS, groupScore } from './scoring'
import { comboFor, effectCells, type ComboSeeds } from './specials'
import {
  BELT,
  KIND_COUNT,
  PRISM_KIND,
  areAdjacent,
  cellCount,
  cloneField,
  colOf,
  exitCells,
  isBlocked,
  isItem,
  neighbours,
  rowOf,
  type Board,
  type EngineContext,
  type Field,
  type Geometry,
  type Piece,
} from './types'

/** Upper bound for cascades per move – a safety net, practically never reached. */
const MAX_CASCADES = 60
/** Weeds spread after this many moves in a row without removing any. */
export const WEED_PATIENCE = 2

/** Cell a conveyor belt moves its piece to. */
function beltTarget(cell: number, direction: number, geo: Geometry): number {
  switch (direction) {
    case BELT.up:
      return cell - geo.width
    case BELT.right:
      return cell + 1
    case BELT.down:
      return cell + geo.width
    case BELT.left:
      return cell - 1
    default:
      return cell
  }
}

interface SwapPhase {
  type: 'swap'
  a: number
  b: number
  /** Invalid swaps are animated there and back again. */
  valid: boolean
}

export interface ClearPhase {
  type: 'clear'
  /** Cells whose pieces disappear. */
  cells: number[]
  /** Specials created by this clear (the piece at `cell` keeps its id and transforms). */
  created: { cell: number; piece: Piece }[]
  /** Cells of specials whose effect fired. */
  triggered: number[]
  /** Levels: beehives that were filled and burst in this phase. */
  bursts: number[]
  score: number
  /** 1 for the direct result of the move, 2+ for cascades. */
  cascade: number
  /** Board after this phase. */
  board: Board
  /** Levels: obstacles after this phase. */
  field?: Field
}

export interface FallPhase {
  type: 'fall'
  moves: { from: number; to: number; id: number }[]
  /**
   * New pieces. `fromRow` is the row they start from: negative (above the board) for the
   * drop animation, or the target row itself for pieces appearing in a cell that no piece
   * can reach (enclosed by obstacles).
   */
  spawned: { cell: number; piece: Piece; fromRow: number }[]
  board: Board
}

/** Levels: drop items that reached the bottom row and leave the board. */
interface CollectPhase {
  type: 'collect'
  cells: number[]
  board: Board
  field: Field
}

/** Levels: conveyor belts moved every piece on them one step. */
interface ConveyPhase {
  type: 'convey'
  moves: { from: number; to: number; id: number }[]
  board: Board
}

/** Levels: weeds spread from `from` onto `to`; the piece there (`id`) is lost. */
interface GrowPhase {
  type: 'grow'
  from: number
  to: number
  id: number
  board: Board
  field: Field
}

interface ShufflePhase {
  type: 'shuffle'
  board: Board
  field?: Field
}

export type Phase =
  | SwapPhase
  | ClearPhase
  | FallPhase
  | CollectPhase
  | ConveyPhase
  | GrowPhase
  | ShufflePhase

interface MoveSummary {
  score: number
  /** Number of pieces cleared. */
  cleared: number
  /** Cleared pieces per kind (index = kind). */
  clearedByKind: number[]
  specialsCreated: number
  /** Deepest cascade level reached (1 = no cascade). */
  maxCascade: number
  /** Levels: target tiles cleared. */
  targetsCleared: number
  /** Levels: crates destroyed completely. */
  cratesDestroyed: number
  /** Levels: chains released. */
  chainsFreed: number
  /** Levels: drop items that reached the bottom. */
  itemsCollected: number
  /** Levels: flower pots broken. */
  potsBroken: number
  /** Levels: weeds removed. */
  weedsRemoved: number
  /** Levels: beehives filled. */
  hivesFilled: number
}

export interface ResolveResult {
  valid: boolean
  phases: Phase[]
  /** Final, stable board (unchanged input board for invalid moves). */
  board: Board
  /** Final obstacles (levels only; the unchanged input field for invalid moves). */
  field?: Field
  summary: MoveSummary
}

function emptySummary(): MoveSummary {
  return {
    score: 0,
    cleared: 0,
    clearedByKind: new Array<number>(KIND_COUNT).fill(0),
    specialsCreated: 0,
    maxCascade: 0,
    targetsCleared: 0,
    cratesDestroyed: 0,
    chainsFreed: 0,
    itemsCollected: 0,
    potsBroken: 0,
    weedsRemoved: 0,
    hivesFilled: 0,
  }
}

/**
 * Plays the swap of cells `a` → `b` (the piece on `a` is the one the player moved) and
 * resolves all consequences: matches, specials, obstacles, cascades, refills, collected
 * drop items and – if needed – a shuffle. Deterministic for a given context (RNG state and
 * next id).
 *
 * Neither the input board nor the input field is mutated.
 */
export function resolveMove(
  board: Board,
  a: number,
  b: number,
  ctx: EngineContext,
  inputField?: Field,
): ResolveResult {
  const invalid = (): ResolveResult => ({
    valid: false,
    phases: [{ type: 'swap', a, b, valid: false }],
    board,
    field: inputField,
    summary: emptySummary(),
  })

  const { geo } = ctx
  if (!areAdjacent(a, b, geo)) return invalid()
  const pa = board[a]
  const pb = board[b]
  if (!pa || !pb) return invalid()
  if (inputField && (inputField.chains[a]! > 0 || inputField.chains[b]! > 0)) return invalid()

  const work = cloneBoard(board)
  work[a] = pb
  work[b] = pa
  const field = inputField ? cloneField(inputField) : undefined

  const combo = comboFor(work, a, b, ctx)
  let groups = findMatches(work, geo)
  if (!combo && groups.length === 0) return invalid()

  const summary = emptySummary()
  const phases: Phase[] = [{ type: 'swap', a, b, valid: true }]

  const collectAll = () => {
    for (let guard = 0; field && guard < cellCount(geo); guard++) {
      const collected = collectStep(work, field, geo, summary)
      if (!collected) break
      phases.push(collected)
      phases.push(...fallStep(work, field, ctx))
    }
  }

  let seeds: ComboSeeds | null = combo
  let cascade = 0
  const cascades = () => {
    while (seeds || groups.length > 0) {
      cascade++
      phases.push(
        clearStep(work, field, geo, groups, seeds, cascade === 1 ? [b, a] : [], cascade, summary),
      )
      phases.push(...fallStep(work, field, ctx))
      collectAll()
      seeds = null
      groups = findMatches(work, geo)
      if (cascade >= MAX_CASCADES) break
    }
  }
  cascades()

  // Conveyor belts move once the board is stable; what lines up then cascades as well.
  if (field && field.belts.some((direction) => direction > 0)) {
    const convey = conveyStep(work, field, geo)
    if (convey) {
      phases.push(convey)
      collectAll()
      groups = findMatches(work, geo)
      cascades()
    }
  }

  // Weeds that were left alone for two moves in a row spread.
  if (field && field.weeds.some((weed) => weed > 0)) {
    field.weedClock = summary.weedsRemoved > 0 ? 0 : field.weedClock + 1
    if (field.weedClock >= WEED_PATIENCE) {
      const grow = growStep(work, field, ctx)
      field.weedClock = 0
      if (grow) phases.push({ ...grow, field: cloneField(field) })
    }
  }
  summary.maxCascade = Math.max(1, cascade)

  if (!findAnyMove(work, field, geo)) {
    shuffleBoard(work, ctx, field)
    phases.push({
      type: 'shuffle',
      board: cloneBoard(work),
      field: field ? cloneField(field) : undefined,
    })
  }

  return { valid: true, phases, board: work, field, summary }
}

/** Picks the cell where a group's special appears (never on a chained piece). */
function creationCell(
  group: MatchGroup,
  preferred: number[],
  board: Board,
  used: Set<number>,
  field: Field | undefined,
): number | null {
  const candidates: number[] = preferred.filter((cell) => group.cells.includes(cell))
  if (group.shape === 'cross') {
    const h = new Set(group.runs.filter((run) => run.dir === 'h').flatMap((run) => run.cells))
    for (const run of group.runs) {
      if (run.dir === 'v') candidates.push(...run.cells.filter((cell) => h.has(cell)))
    }
  }
  const longest = group.runs.reduce((best, run) => (run.cells.length > best.cells.length ? run : best), group.runs[0]!)
  candidates.push(longest.cells[Math.floor((longest.cells.length - 1) / 2)]!)
  candidates.push(...group.cells)
  return (
    candidates.find(
      (cell) =>
        !used.has(cell) &&
        board[cell]?.special === 'none' &&
        !(field && field.chains[cell]! > 0),
    ) ?? null
  )
}

function clearStep(
  work: Board,
  field: Field | undefined,
  geo: Geometry,
  groups: MatchGroup[],
  seeds: ComboSeeds | null,
  preferred: number[],
  cascade: number,
  summary: MoveSummary,
): ClearPhase {
  const toClear = new Set<number>()
  const matched = new Set<number>()
  const created: { cell: number; piece: Piece }[] = []
  const used = new Set<number>()
  /** Obstacles hit in this phase – each loses at most one hit point per phase. */
  const crateHits = new Set<number>()
  const potHits = new Set<number>()
  const weedHits = new Set<number>()
  const hiveHits = new Set<number>()
  const bursts: number[] = []
  let score = 0

  const isChained = (cell: number) => field !== undefined && field.chains[cell]! > 0
  const freeChain = (cell: number) => {
    if (!isChained(cell)) return
    field!.chains[cell] = 0
    summary.chainsFreed++
  }
  /** A hive gets one more fill; a full hive bursts right away (its area is hit below). */
  const fillHive = (cell: number) => {
    if (!field || field.hives[cell]! <= 0 || hiveHits.has(cell)) return
    hiveHits.add(cell)
    field.hives[cell]!--
    if (field.hives[cell] === 0) {
      bursts.push(cell)
      summary.hivesFilled++
    }
  }

  /** A cell hit by a special effect, combo or bursting hive. Returns whether the piece is cleared. */
  const hit = (cell: number): boolean => {
    if (field) {
      if (field.crates[cell]! > 0) {
        crateHits.add(cell)
        return false
      }
      if (field.pots[cell]! > 0) {
        potHits.add(cell)
        return false
      }
      if (field.weeds[cell]! > 0) {
        weedHits.add(cell)
        return false
      }
      if (field.hives[cell]! > 0) {
        fillHive(cell)
        return false
      }
      if (isChained(cell)) {
        freeChain(cell)
        return false
      }
    }
    // Drop items are immune; they only leave the board at the bottom.
    return work[cell] != null && !isItem(work[cell])
  }

  for (const { cell, special } of seeds?.convert ?? []) {
    const piece = work[cell]
    if (piece) work[cell] = { ...piece, special }
  }

  for (const group of groups) {
    for (const cell of group.cells) {
      matched.add(cell)
      // A chained piece in a match only loses its chain.
      if (isChained(cell)) freeChain(cell)
      else toClear.add(cell)
    }
    score += groupScore(group.cells.length) * cascade
    const special = specialForGroup(group)
    if (special === 'none') continue
    const cell = creationCell(group, preferred, work, used, field)
    if (cell === null) continue
    used.add(cell)
    created.push({
      cell,
      piece: {
        id: work[cell]!.id,
        kind: special === 'prism' ? PRISM_KIND : group.kind,
        special,
      },
    })
    score += SPECIAL_BONUS * cascade
    summary.specialsCreated++
  }

  // Matches damage obstacles next to them (pots only by a match of their own kind).
  if (field) {
    for (const group of groups) {
      for (const cell of group.cells) {
        for (const next of neighbours(cell, geo)) {
          if (field.crates[next]! > 0) crateHits.add(next)
          else if (field.pots[next] === group.kind + 1) potHits.add(next)
          else if (field.weeds[next]! > 0) weedHits.add(next)
          else if (field.hives[next]! > 0) fillHive(next)
        }
      }
    }
  }

  for (const cell of seeds?.cells ?? []) if (hit(cell)) toClear.add(cell)

  // Chain reaction: every special that gets cleared fires its effect, every full hive bursts.
  const done = new Set<number>(seeds?.consumed ?? [])
  const queue = [...toClear].filter((cell) => !used.has(cell) && work[cell]?.special !== 'none')
  const triggered: number[] = []
  let burstIndex = 0
  const strike = (target: number) => {
    if (used.has(target) || toClear.has(target)) return
    if (!hit(target)) return
    toClear.add(target)
    const hitPiece = work[target]
    if (hitPiece && hitPiece.special !== 'none') queue.push(target)
  }
  while (queue.length > 0 || burstIndex < bursts.length) {
    if (burstIndex < bursts.length) {
      const hive = bursts[burstIndex++]!
      for (const target of areaCells(hive, 1, geo)) if (target !== hive) strike(target)
      continue
    }
    const cell = queue.shift()!
    const piece = work[cell]
    if (!piece || done.has(piece.id)) continue
    done.add(piece.id)
    triggered.push(cell)
    for (const target of effectCells(work, cell, piece, geo)) strike(target)
  }

  const cells = [...toClear]
    .filter((cell) => !used.has(cell) && work[cell] && !isItem(work[cell]))
    .sort((x, y) => x - y)
  score += cells.filter((cell) => !matched.has(cell)).length * CELL_SCORE * cascade

  for (const cell of cells) {
    const piece = work[cell]!
    if (piece.kind >= 0) summary.clearedByKind[piece.kind]! += 1
    summary.cleared++
    work[cell] = null
    if (field && field.targets[cell]! > 0) {
      // One layer per clear: a frost bed needs two.
      field.targets[cell]!--
      summary.targetsCleared++
    }
  }
  for (const { cell, piece } of created) work[cell] = piece

  if (field) {
    for (const cell of crateHits) {
      field.crates[cell] = Math.max(0, field.crates[cell]! - 1)
      if (field.crates[cell] === 0) summary.cratesDestroyed++
    }
    for (const cell of potHits) {
      field.pots[cell] = 0
      summary.potsBroken++
    }
    for (const cell of weedHits) {
      field.weeds[cell] = 0
      summary.weedsRemoved++
    }
  }
  summary.score += score

  return {
    type: 'clear',
    cells,
    created,
    triggered,
    bursts,
    score,
    cascade,
    board: cloneBoard(work),
    field: field ? cloneField(field) : undefined,
  }
}

/**
 * Gravity and refill, in waves. Void cells are skipped: a piece falls through a void to the
 * next playable cell below. Each column is split into segments by fixed cells (obstacles that
 * occupy a cell and chained pieces).
 *
 * 1. Pieces fall to the bottom of their segment; the top segment of every column is refilled
 *    from above its first playable cell (drop items enter here).
 * 2. An empty cell directly below a fixed cell cannot be reached from above, so a piece
 *    slides into it diagonally from the row above – from the left neighbour column if
 *    possible, otherwise from the right one. Its old cell is filled by the next wave.
 *
 * Both steps repeat until nothing moves any more. Cells that no piece can reach (enclosed by
 * obstacles) finally get new pieces that appear in place. Each wave is one `fall` phase, so
 * the animation shows the falls and slides one after another.
 */
function fallStep(work: Board, field: Field | undefined, ctx: EngineContext): FallPhase[] {
  const { geo } = ctx
  const phases: FallPhase[] = []
  const fixed = (cell: number) =>
    field !== undefined && (isBlocked(field, cell) || field.chains[cell]! > 0)
  const columns = Array.from({ length: geo.width }, (_, col) => colCells(col, geo))
  let itemPlaced = false

  for (let wave = 0; wave < cellCount(geo); wave++) {
    const moves: FallPhase['moves'] = []
    const slots: { cell: number; fromRow: number }[] = []

    for (const list of columns) {
      let i = list.length - 1
      while (i >= 0) {
        if (fixed(list[i]!)) {
          i--
          continue
        }
        const bottom = i
        while (i >= 0 && !fixed(list[i]!)) i--
        const top = i + 1

        let write = bottom
        for (let r = bottom; r >= top; r--) {
          const cell = list[r]!
          const piece = work[cell]
          if (!piece) continue
          if (r !== write) {
            const to = list[write]!
            work[to] = piece
            work[cell] = null
            moves.push({ from: cell, to, id: piece.id })
          }
          write--
        }
        // Only the top segment is refilled from above; lower ones wait for slides.
        if (top !== 0) continue
        // New pieces queue up right above the column's first playable cell.
        const firstRow = rowOf(list[0]!, geo)
        const empty = write + 1
        for (let r = 0; r <= write; r++) {
          slots.push({ cell: list[r]!, fromRow: firstRow - empty + r })
        }
      }
    }

    // Order the refill like the original column-by-column, top-to-bottom spawning.
    slots.sort((x, y) => colOf(x.cell, geo) - colOf(y.cell, geo) || x.cell - y.cell)

    let itemSlot = -1
    if (!itemPlaced && field && field.itemsPending > 0) {
      const onBoard = work.filter((piece) => isItem(piece)).length
      // Items enter in the middle columns where possible (edge columns see few matches).
      const middle = slots.filter((slot) => {
        const col = colOf(slot.cell, geo)
        return col >= 2 && col <= geo.width - 3
      })
      const candidates = middle.length > 0 ? middle : slots
      if (onBoard < field.maxItems && candidates.length > 0) {
        itemSlot = ctx.rng.pick(candidates).cell
        field.itemsPending--
        itemPlaced = true
      }
    }

    const spawned: FallPhase['spawned'] = []
    for (const { cell, fromRow } of slots) {
      const piece = cell === itemSlot ? newItem(ctx) : newPiece(ctx)
      work[cell] = piece
      spawned.push({ cell, piece, fromRow })
    }
    if (wave === 0 || moves.length > 0 || spawned.length > 0) {
      phases.push({ type: 'fall', moves, spawned, board: cloneBoard(work) })
    }

    const slides = slideStep(work, geo, columns, fixed)
    if (slides.length === 0) break
    phases.push({ type: 'fall', moves: slides, spawned: [], board: cloneBoard(work) })
  }

  // Cells no piece can reach: new pieces appear in place (together with the last wave).
  const last = phases[phases.length - 1]!
  for (let cell = 0; cell < cellCount(geo); cell++) {
    if (geo.mask[cell] !== 1 || work[cell] || fixed(cell)) continue
    const piece = newPiece(ctx)
    work[cell] = piece
    last.spawned.push({ cell, piece, fromRow: rowOf(cell, geo) })
  }
  last.board = cloneBoard(work)
  return phases
}

/**
 * Diagonal slides of one wave: every empty cell whose next playable cell above is fixed takes
 * a piece from the row above, left neighbour first. Each piece slides at most once per wave.
 * Holes are handled bottom-up, so the lowest gaps are served first.
 */
function slideStep(
  work: Board,
  geo: Geometry,
  columns: number[][],
  fixed: (cell: number) => boolean,
): FallPhase['moves'] {
  const holes: number[] = []
  for (const list of columns) {
    for (let i = 1; i < list.length; i++) {
      const cell = list[i]!
      if (!work[cell] && !fixed(cell) && fixed(list[i - 1]!)) holes.push(cell)
    }
  }
  // Bottom-up, left to right.
  holes.sort((x, y) => rowOf(y, geo) - rowOf(x, geo) || x - y)

  const slides: FallPhase['moves'] = []
  const slid = new Set<number>()
  for (const cell of holes) {
    const row = rowOf(cell, geo)
    const col = colOf(cell, geo)
    if (row === 0) continue
    for (const dc of [-1, 1]) {
      const c = col + dc
      if (c < 0 || c >= geo.width) continue
      const from = (row - 1) * geo.width + c
      if (geo.mask[from] !== 1) continue
      const piece = work[from]
      if (!piece || fixed(from) || slid.has(piece.id)) continue
      work[cell] = piece
      work[from] = null
      slid.add(piece.id)
      slides.push({ from, to: cell, id: piece.id })
      break
    }
  }
  return slides
}

/** Removes drop items that reached the exit cell (lowest playable cell) of their column. */
function collectStep(
  work: Board,
  field: Field,
  geo: Geometry,
  summary: MoveSummary,
): CollectPhase | null {
  const cells: number[] = []
  for (const cell of exitCells(geo)) {
    if (cell >= 0 && isItem(work[cell])) {
      work[cell] = null
      cells.push(cell)
    }
  }
  if (cells.length === 0) return null
  summary.itemsCollected += cells.length
  return { type: 'collect', cells, board: cloneBoard(work), field: cloneField(field) }
}

/** Every piece on a conveyor belt moves one step along it (belts form closed loops). */
function conveyStep(work: Board, field: Field, geo: Geometry): ConveyPhase | null {
  const moves: ConveyPhase['moves'] = []
  const next = cloneBoard(work)
  field.belts.forEach((direction, cell) => {
    if (direction <= 0) return
    const to = beltTarget(cell, direction, geo)
    const piece = work[cell] ?? null
    next[to] = piece
    if (piece) moves.push({ from: cell, to, id: piece.id })
  })
  if (moves.length === 0) return null
  next.forEach((piece, cell) => (work[cell] = piece))
  return { type: 'convey', moves, board: cloneBoard(work) }
}

/**
 * Weeds spread: one weed grows onto a neighbouring cell with a plain piece (never onto
 * specials, drop items, chained pieces, target tiles, belts or exit cells). The piece is lost.
 */
function growStep(work: Board, field: Field, ctx: EngineContext): GrowPhase | null {
  const { geo } = ctx
  const exits = new Set(exitCells(geo))
  const options: [number, number][] = []
  field.weeds.forEach((weed, from) => {
    if (weed <= 0) return
    for (const to of neighbours(from, geo)) {
      const piece = work[to]
      if (!piece || piece.kind < 0 || piece.special !== 'none') continue
      if (field.chains[to]! > 0 || field.targets[to]! > 0 || field.belts[to]! > 0) continue
      if (isBlocked(field, to) || exits.has(to)) continue
      options.push([from, to])
    }
  })
  if (options.length === 0) return null
  const [from, to] = ctx.rng.pick(options)
  const id = work[to]!.id
  work[to] = null
  field.weeds[to] = 1
  return { type: 'grow', from, to, id, board: cloneBoard(work), field: cloneField(field) }
}
