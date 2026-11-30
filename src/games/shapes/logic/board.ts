import { findMatches, matchesAt } from './match'
import {
  CLASSIC,
  ITEM_KIND,
  cellCount,
  isBlocked,
  isPlayable,
  type Board,
  type EngineContext,
  type Field,
  type Geometry,
  type Move,
  type Piece,
} from './types'

export function cloneBoard(board: Board): Board {
  return board.slice()
}

/** A new regular piece of a random kind. */
export function newPiece(ctx: EngineContext): Piece {
  return { id: ctx.nextId++, kind: ctx.rng.int(ctx.kinds), special: 'none' }
}

/** Kinds that would complete a run of three at `cell` given the cells left of and above it. */
function blockedKinds(
  kindAt: (cell: number) => number | undefined,
  cell: number,
  geo: Geometry,
): Set<number> {
  const blocked = new Set<number>()
  const row = Math.floor(cell / geo.width)
  const col = cell % geo.width
  if (col >= 2) {
    const k1 = kindAt(cell - 1)
    if (k1 !== undefined && k1 >= 0 && k1 === kindAt(cell - 2)) blocked.add(k1)
  }
  if (row >= 2) {
    const k1 = kindAt(cell - geo.width)
    if (k1 !== undefined && k1 >= 0 && k1 === kindAt(cell - 2 * geo.width)) blocked.add(k1)
  }
  return blocked
}

function pickKind(ctx: EngineContext, blocked: Set<number>): number {
  const options: number[] = []
  for (let kind = 0; kind < ctx.kinds; kind++) if (!blocked.has(kind)) options.push(kind)
  return ctx.rng.pick(options)
}

/** A new drop item. */
export function newItem(ctx: EngineContext): Piece {
  return { id: ctx.nextId++, kind: ITEM_KIND, special: 'none' }
}

/**
 * A board without any match that has at least one valid move: every playable cell holds a
 * piece, except cells blocked by an obstacle of the field. `itemCells` start with a drop item.
 */
export function createBoard(ctx: EngineContext, field?: Field, itemCells: number[] = []): Board {
  const { geo } = ctx
  const cells = cellCount(geo)
  for (;;) {
    const board: Board = new Array<Piece | null>(cells).fill(null)
    for (let cell = 0; cell < cells; cell++) {
      if (!isPlayable(geo, cell) || isBlocked(field, cell)) continue
      if (itemCells.includes(cell)) {
        board[cell] = newItem(ctx)
        continue
      }
      const kind = pickKind(ctx, blockedKinds((c) => board[c]?.kind, cell, geo))
      board[cell] = { id: ctx.nextId++, kind, special: 'none' }
    }
    if (findAnyMove(board, field, geo)) return board
  }
}

function swapInPlace(board: Board, a: number, b: number): void {
  const tmp = board[a]!
  board[a] = board[b]!
  board[b] = tmp
}

/** Whether swapping the two (adjacent) cells is a legal move. */
export function isValidSwap(
  board: Board,
  a: number,
  b: number,
  field?: Field,
  geo: Geometry = CLASSIC,
): boolean {
  const p = board[a]
  const q = board[b]
  if (!p || !q) return false
  if (field && (field.chains[a]! > 0 || field.chains[b]! > 0)) return false
  if (p.special === 'prism' || q.special === 'prism') return true
  if (p.special !== 'none' && q.special !== 'none') return true
  if (p.kind === q.kind) return false
  swapInPlace(board, a, b)
  const valid = matchesAt(board, a, geo) || matchesAt(board, b, geo)
  swapInPlace(board, a, b)
  return valid
}

/** Candidate swaps (right and down neighbour of every cell) in reading order. */
function* candidateSwaps(geo: Geometry): Generator<Move> {
  const cells = cellCount(geo)
  for (let cell = 0; cell < cells; cell++) {
    if (!isPlayable(geo, cell)) continue
    const col = cell % geo.width
    if (col < geo.width - 1 && isPlayable(geo, cell + 1)) yield { a: cell, b: cell + 1 }
    if (cell + geo.width < cells && isPlayable(geo, cell + geo.width)) {
      yield { a: cell, b: cell + geo.width }
    }
  }
}

/** All legal moves (each pair once, `a` < `b`), in reading order. */
export function listMoves(board: Board, field?: Field, geo: Geometry = CLASSIC): Move[] {
  const moves: Move[] = []
  for (const move of candidateSwaps(geo)) {
    if (isValidSwap(board, move.a, move.b, field, geo)) moves.push(move)
  }
  return moves
}

/** The first legal move in reading order, or `null` on a dead board. */
export function findAnyMove(board: Board, field?: Field, geo: Geometry = CLASSIC): Move | null {
  for (const move of candidateSwaps(geo)) {
    if (isValidSwap(board, move.a, move.b, field, geo)) return move
  }
  return null
}

/**
 * Rearranges the movable pieces of a stable board (in place) so that there is no match and
 * at least one move. Piece ids and specials are kept; obstacles, chained pieces and drop
 * items stay where they are. If random permutations fail, kinds of regular pieces are
 * re-rolled; as a very last resort (boards blocked by obstacles) chains are released and
 * weeds removed.
 */
export function shuffleBoard(board: Board, ctx: EngineContext, field?: Field): void {
  const { geo } = ctx
  const movable = (cell: number) => {
    const piece = board[cell]
    return piece != null && piece.kind !== ITEM_KIND && !(field && field.chains[cell]! > 0)
  }
  const isOk = () => findMatches(board, geo).length === 0 && findAnyMove(board, field, geo) !== null

  const all = Array.from({ length: cellCount(geo) }, (_, cell) => cell)
  const cells = all.filter(movable)
  const pieces = cells.map((cell) => board[cell]!)
  for (let attempt = 0; attempt < 200; attempt++) {
    ctx.rng.shuffle(pieces)
    pieces.forEach((piece, i) => (board[cells[i]!] = piece))
    if (isOk()) return
  }
  for (let attempt = 0; ; attempt++) {
    if (attempt === 100 && field) field.chains.fill(0)
    if (attempt >= 150 && attempt % 10 === 0 && field) {
      // Weeds took over: one of them withers and its cell gets a piece again.
      const weed = field.weeds.findIndex((value) => value > 0)
      if (weed >= 0) {
        field.weeds[weed] = 0
        board[weed] = newPiece(ctx)
      }
    }
    for (const cell of all) {
      const piece = board[cell]
      if (!piece || !movable(cell) || piece.special !== 'none') continue
      const kind = pickKind(
        ctx,
        blockedKinds((c) => (c < cell ? board[c]?.kind : undefined), cell, geo),
      )
      board[cell] = { ...piece, kind }
    }
    if (isOk()) return
  }
}

/** Playable cells of the given row. */
export function rowCells(row: number, geo: Geometry = CLASSIC): number[] {
  const cells: number[] = []
  for (let col = 0; col < geo.width; col++) {
    const cell = row * geo.width + col
    if (isPlayable(geo, cell)) cells.push(cell)
  }
  return cells
}

/** Playable cells of the given column. */
export function colCells(col: number, geo: Geometry = CLASSIC): number[] {
  const cells: number[] = []
  for (let row = 0; row < geo.height; row++) {
    const cell = row * geo.width + col
    if (isPlayable(geo, cell)) cells.push(cell)
  }
  return cells
}

/** Playable cells of the (2·radius + 1)² square around `cell`, clipped to the board. */
export function areaCells(cell: number, radius: number, geo: Geometry = CLASSIC): number[] {
  const cells: number[] = []
  const row = Math.floor(cell / geo.width)
  const col = cell % geo.width
  for (let r = Math.max(0, row - radius); r <= Math.min(geo.height - 1, row + radius); r++) {
    for (let c = Math.max(0, col - radius); c <= Math.min(geo.width - 1, col + radius); c++) {
      const target = r * geo.width + c
      if (isPlayable(geo, target)) cells.push(target)
    }
  }
  return cells
}
