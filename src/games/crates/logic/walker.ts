/**
 * Fast flood fill of the floor the figure can walk to, for the searches (solver, generator).
 * Neighbours are precomputed and the marks are "stamped", so a fill allocates nothing.
 */
import { isFloor, neighbour } from './room'
import { DIRS, type Room } from './types'

export class Walker {
  /** Per cell and direction (DIRS order) the floor neighbour, or −1. */
  readonly next: Int32Array
  private readonly seen: Uint32Array
  private readonly crate: Uint32Array
  private readonly queue: Int32Array
  private stamp = 0
  private crateStamp = 0

  constructor(readonly room: Room) {
    const cells = room.walls.length
    this.next = new Int32Array(cells * 4).fill(-1)
    for (let cell = 0; cell < cells; cell++) {
      if (!isFloor(room, cell)) continue
      DIRS.forEach((dir, k) => {
        const n = neighbour(room, cell, dir)
        if (isFloor(room, n)) this.next[cell * 4 + k] = n
      })
    }
    this.seen = new Uint32Array(cells)
    this.crate = new Uint32Array(cells)
    this.queue = new Int32Array(cells)
  }

  /** Sets the crate cells for the following calls. */
  setCrates(crates: readonly number[]): void {
    this.crateStamp++
    for (const c of crates) this.crate[c] = this.crateStamp
  }

  hasCrate(cell: number): boolean {
    return cell >= 0 && this.crate[cell] === this.crateStamp
  }

  /** Fills from `player` around the crates; returns the smallest cell of the region. */
  fill(player: number): number {
    const stamp = ++this.stamp
    const { seen, queue, next } = this
    seen[player] = stamp
    queue[0] = player
    let length = 1
    let min = player
    for (let i = 0; i < length; i++) {
      const cell = queue[i]!
      if (cell < min) min = cell
      for (let k = 0; k < 4; k++) {
        const n = next[cell * 4 + k]!
        if (n < 0 || seen[n] === stamp || this.crate[n] === this.crateStamp) continue
        seen[n] = stamp
        queue[length++] = n
      }
    }
    return min
  }

  /** Whether `cell` was reached by the last fill. */
  reached(cell: number): boolean {
    return cell >= 0 && this.seen[cell] === this.stamp
  }
}
