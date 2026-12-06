/**
 * Deadlock detection: positions from which a crate can never reach a target again.
 *
 * - Push distances / dead squares: precomputed per room by pulling a crate backwards from every
 *   target (the figure needs room to stand behind it). A cell no target can be pulled to is
 *   dead – a crate there is lost (corners, walls without a target along them).
 * - Freeze: a crate that can move on neither axis (walls, dead squares on both sides, or other
 *   frozen crates) is stuck for good; stuck off a target means the room is lost.
 */
import { DIRS, type Dir, type Room } from './types'
import { isFloor, neighbour } from './room'

/** Unreachable distance. */
export const FAR = 0xffff

/**
 * Per target: the fewest pushes that bring a crate from each cell onto that target, ignoring
 * the other crates. `FAR` where it is impossible.
 */
export function pushDistances(room: Room): Uint16Array[] {
  return room.targets.map((target) => {
    const dist = new Uint16Array(room.walls.length).fill(FAR)
    dist[target] = 0
    const queue = [target]
    for (let i = 0; i < queue.length; i++) {
      const cell = queue[i]!
      for (const dir of DIRS) {
        // Pull the crate from `cell` to `to`: the figure stands at `to` and steps on to `back`.
        const to = neighbour(room, cell, dir)
        const back = to < 0 ? -1 : neighbour(room, to, dir)
        if (!isFloor(room, to) || !isFloor(room, back) || dist[to] !== FAR) continue
        dist[to] = dist[cell]! + 1
        queue.push(to)
      }
    }
    return dist
  })
}

/** 1 for every floor cell from which a crate can reach no target (a "dead square"). */
export function deadSquares(room: Room, distances = pushDistances(room)): Uint8Array {
  const dead = new Uint8Array(room.walls.length)
  for (let cell = 0; cell < dead.length; cell++) {
    if (room.walls[cell]) continue
    dead[cell] = distances.every((d) => d[cell] === FAR) ? 1 : 0
  }
  return dead
}

/** Precomputed facts about a room, shared by the solver, the generator and the play view. */
export interface RoomInfo {
  room: Room
  distances: Uint16Array[]
  dead: Uint8Array
  targets: Uint8Array
}

export function analyse(room: Room): RoomInfo {
  const distances = pushDistances(room)
  const targets = new Uint8Array(room.walls.length)
  for (const t of room.targets) targets[t] = 1
  return { room, distances, dead: deadSquares(room, distances), targets }
}

const AXES: readonly (readonly [Dir, Dir])[] = [
  ['l', 'r'],
  ['u', 'd'],
]

/**
 * Whether the crate at `cell` is frozen (cannot move on either axis), given the crate cells.
 * `frozen` collects every crate found frozen on the way.
 */
function isFrozen(info: RoomInfo, crates: ReadonlySet<number>, cell: number, busy: Set<number>, frozen: Set<number>): boolean {
  const { room, dead } = info
  // While its neighbours are checked, this crate counts as a wall (the usual trick that keeps
  // the recursion finite and is still sound).
  busy.add(cell)
  const blocked = (dir: Dir): boolean => {
    const next = neighbour(room, cell, dir)
    return !isFloor(room, next) || busy.has(next)
  }
  const axisBlocked = ([a, b]: readonly [Dir, Dir]): boolean => {
    if (blocked(a) || blocked(b)) return true
    const na = neighbour(room, cell, a)
    const nb = neighbour(room, cell, b)
    if (dead[na] && dead[nb]) return true
    return (crates.has(na) && isFrozen(info, crates, na, busy, frozen)) ||
      (crates.has(nb) && isFrozen(info, crates, nb, busy, frozen))
  }
  const result = axisBlocked(AXES[0]!) && axisBlocked(AXES[1]!)
  busy.delete(cell)
  if (result) frozen.add(cell)
  return result
}

/**
 * Whether the crate at `cell` (usually the one just pushed) is stuck for good: on a dead
 * square, or frozen together with a crate that is not on a target.
 */
export function isDeadlocked(info: RoomInfo, crates: ReadonlySet<number>, cell: number): boolean {
  if (info.dead[cell]) return true
  const frozen = new Set<number>()
  if (!isFrozen(info, crates, cell, new Set(), frozen)) return false
  for (const c of frozen) if (!info.targets[c]) return true
  return false
}

/** The crates that are stuck for good (for the "stuck crate" look and the dead-end hint). */
export function stuckCrates(info: RoomInfo, crates: readonly number[]): number[] {
  const set = new Set(crates)
  return crates.filter((c) => !info.targets[c] && isDeadlocked(info, set, c))
}
