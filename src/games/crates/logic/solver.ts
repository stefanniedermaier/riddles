/**
 * Crates solver: a search over pushes (not steps).
 *
 * A state is the set of crate cells plus the floor region the figure can walk to without
 * pushing, named by its smallest cell ("normalised" figure). A* with the sum of each crate's
 * push distance to its nearest target as the lower bound gives push-optimal solutions
 * (`weight` 1); a larger weight finds a solution faster, without the optimality (hints).
 * Dead squares and frozen crates are never entered. The walking between pushes is filled in
 * afterwards, so the result is a complete move list in LURD form.
 */
import { analyse, FAR, isDeadlocked, type RoomInfo } from './deadlocks'
import { neighbour, OPPOSITE } from './room'
import { walkPath } from './rules'
import { DIRS, type Dir, type Position, type Push, type Room } from './types'
import { Walker } from './walker'

export type SolveResult =
  | { status: 'solved'; moves: string; pushes: number; nodes: number }
  | { status: 'unsolvable'; nodes: number }
  | { status: 'budget'; nodes: number }

export interface SolveOptions {
  /** Most states to expand before giving up (`budget`). */
  maxNodes?: number
  /** Weight of the lower bound: 1 = push-optimal, larger = faster but not optimal. */
  weight?: number
  /** Precomputed room facts (saves the analysis when solving one room many times). */
  info?: RoomInfo
}

/** A pushed crate: where it stood and the direction it went. */
export interface PushStep {
  from: number
  dir: Dir
}

/** Lower bound: sum over the crates of the push distance to the nearest target. */
export function lowerBound(info: RoomInfo, crates: readonly number[]): number {
  let sum = 0
  for (const c of crates) {
    let best = FAR
    for (const d of info.distances) best = Math.min(best, d[c]!)
    if (best === FAR) return FAR
    sum += best
  }
  return sum
}

/** Floor cells the figure reaches without pushing; also returns the smallest of them. */
export function walkRegion(room: Room, player: number, crates: ReadonlySet<number>): { seen: Uint8Array; min: number } {
  const walker = new Walker(room)
  walker.setCrates([...crates])
  const min = walker.fill(player)
  const seen = new Uint8Array(room.walls.length)
  for (let c = 0; c < seen.length; c++) if (walker.reached(c)) seen[c] = 1
  return { seen, min }
}

/** A key for (sorted crates, normalised figure): a number while it fits, else a string. */
export function stateKey(sortedCrates: readonly number[], player: number, cells: number): number | string {
  if (sortedCrates.length > 6) return `${sortedCrates.join(',')}|${player}`
  let key = 0
  for (const c of sortedCrates) key = key * cells + c
  return key * cells + player
}

interface Node {
  crates: number[] // sorted
  player: number // actual cell after the last push
  g: number
  f: number
  key: number | string | null // parent key
  push: PushStep | null
}

interface ClosedEntry {
  parent: number | string | null
  push: PushStep | null
}

/** A small binary min-heap on `f`, ties to the larger `g` (deeper first). */
class Heap {
  private items: Node[] = []
  get size(): number {
    return this.items.length
  }
  private less(a: Node, b: Node): boolean {
    return a.f < b.f || (a.f === b.f && a.g > b.g)
  }
  push(node: Node): void {
    const items = this.items
    items.push(node)
    let i = items.length - 1
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (!this.less(items[i]!, items[parent]!)) break
      ;[items[i], items[parent]] = [items[parent]!, items[i]!]
      i = parent
    }
  }
  pop(): Node | undefined {
    const items = this.items
    const top = items[0]
    const last = items.pop()
    if (items.length > 0 && last) {
      items[0] = last
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        const r = l + 1
        let m = i
        if (l < items.length && this.less(items[l]!, items[m]!)) m = l
        if (r < items.length && this.less(items[r]!, items[m]!)) m = r
        if (m === i) break
        ;[items[i], items[m]] = [items[m]!, items[i]!]
        i = m
      }
    }
    return top
  }
}

/** Turns a list of pushes into a full move list (walks + pushes) from `start`. */
export function pushesToMoves(room: Room, start: Position, pushes: readonly PushStep[]): string | null {
  let player = start.player
  const crates = [...start.crates]
  let moves = ''
  for (const { from, dir } of pushes) {
    const stand = neighbour(room, from, OPPOSITE[dir])
    const walk = walkPath(room, { player, crates }, stand)
    if (walk === null) return null
    moves += walk + (dir.toUpperCase() as Push)
    const index = crates.indexOf(from)
    crates[index] = neighbour(room, from, dir)
    player = from
  }
  return moves
}

/** Solves from `position` (default: the room's start). */
export function solve(room: Room, position: Position = room, options: SolveOptions = {}): SolveResult {
  const info = options.info ?? analyse(room)
  const maxNodes = options.maxNodes ?? 200_000
  const weight = options.weight ?? 1
  const cells = room.walls.length

  const startCrates = [...position.crates].sort((a, b) => a - b)
  const startSet = new Set(startCrates)
  for (const c of startCrates) {
    if (isDeadlocked(info, startSet, c)) return { status: 'unsolvable', nodes: 0 }
  }
  const h0 = lowerBound(info, startCrates)
  if (h0 === FAR) return { status: 'unsolvable', nodes: 0 }

  const closed = new Map<number | string, ClosedEntry>()
  const heap = new Heap()
  heap.push({ crates: startCrates, player: position.player, g: 0, f: weight * h0, key: null, push: null })
  let nodes = 0

  const walker = new Walker(room)
  while (heap.size > 0) {
    const node = heap.pop()!
    walker.setCrates(node.crates)
    const key = stateKey(node.crates, walker.fill(node.player), cells)
    if (closed.has(key)) continue
    closed.set(key, { parent: node.key, push: node.push })

    if (node.crates.every((c) => info.targets[c])) {
      const pushes: PushStep[] = []
      for (let k: number | string | null = key; k !== null; ) {
        const entry: ClosedEntry = closed.get(k)!
        if (entry.push) pushes.unshift(entry.push)
        k = entry.parent
      }
      const moves = pushesToMoves(room, position, pushes)
      if (moves === null) throw new Error('Solver produced a push the figure cannot reach')
      return { status: 'solved', moves, pushes: pushes.length, nodes }
    }

    if (++nodes > maxNodes) return { status: 'budget', nodes }

    for (const crate of node.crates) {
      for (let k = 0; k < 4; k++) {
        const dir = DIRS[k]!
        const to = walker.next[crate * 4 + k]!
        const stand = walker.next[crate * 4 + ((k + 2) % 4)]!
        if (to < 0 || stand < 0 || !walker.reached(stand) || walker.hasCrate(to) || info.dead[to]) continue
        const next = node.crates.map((c) => (c === crate ? to : c)).sort((a, b) => a - b)
        if (isDeadlocked(info, new Set(next), to)) continue
        const h = lowerBound(info, next)
        if (h === FAR) continue
        heap.push({ crates: next, player: crate, g: node.g + 1, f: node.g + 1 + weight * h, key, push: { from: crate, dir } })
      }
    }
  }
  return { status: 'unsolvable', nodes }
}
