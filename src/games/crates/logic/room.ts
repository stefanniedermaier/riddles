/**
 * Room helpers: neighbours, and a small text format for hand-made rooms (tests, tutorial).
 *
 * Text format, one character per cell:
 *   `#` wall · ` ` or `-` floor · `.` target · `$` crate · `*` crate on a target
 *   `@` figure · `+` figure on a target
 * Floor that the figure cannot reach (outside the outline) becomes wall.
 */
import type { Dir, Position, Room } from './types'

/** Column and row offset per direction. */
export const DELTA: Record<Dir, readonly [number, number]> = {
  l: [-1, 0],
  u: [0, -1],
  r: [1, 0],
  d: [0, 1],
}

export const OPPOSITE: Record<Dir, Dir> = { l: 'r', u: 'd', r: 'l', d: 'u' }

/** The cell next to `cell` in direction `dir`, or −1 outside the grid. */
export function neighbour(room: Pick<Room, 'cols' | 'rows'>, cell: number, dir: Dir): number {
  const [dc, dr] = DELTA[dir]
  const col = (cell % room.cols) + dc
  const row = Math.floor(cell / room.cols) + dr
  if (col < 0 || row < 0 || col >= room.cols || row >= room.rows) return -1
  return row * room.cols + col
}

/** Whether `cell` is floor (inside the grid and not a wall). */
export const isFloor = (room: Room, cell: number): boolean => cell >= 0 && room.walls[cell] === 0

/** Builds a room from the text format. Throws on malformed input (it is only used for fixed rooms). */
export function parseRoom(text: string): Room {
  const lines = text.split('\n').filter((line) => line.trim() !== '')
  const rows = lines.length
  const cols = Math.max(...lines.map((line) => line.length))
  const walls: number[] = []
  const targets: number[] = []
  const crates: number[] = []
  let player = -1
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const ch = lines[row]![col] ?? ' '
      const cell = row * cols + col
      if (!'# -.$*@+'.includes(ch)) throw new Error(`Unknown room character "${ch}"`)
      walls.push(ch === '#' ? 1 : 0)
      if (ch === '.' || ch === '*' || ch === '+') targets.push(cell)
      if (ch === '$' || ch === '*') crates.push(cell)
      if (ch === '@' || ch === '+') {
        if (player >= 0) throw new Error('More than one figure')
        player = cell
      }
    }
  }
  if (player < 0) throw new Error('No figure')
  if (targets.length !== crates.length) throw new Error('Targets and crates differ in number')
  const room: Room = { cols, rows, walls, targets, crates, player }
  // Floor the figure cannot reach (walking through crates) lies outside the room.
  const inside = reachable(room, player, () => false)
  for (let cell = 0; cell < walls.length; cell++) if (!inside[cell]) walls[cell] = 1
  return room
}

/** The room drawn in the text format, with a position (default: the start). */
export function formatRoom(room: Room, position: Position = room): string {
  const targets = new Set(room.targets)
  const crates = new Set(position.crates)
  const lines: string[] = []
  for (let row = 0; row < room.rows; row++) {
    let line = ''
    for (let col = 0; col < room.cols; col++) {
      const cell = row * room.cols + col
      const target = targets.has(cell)
      if (room.walls[cell]) line += '#'
      else if (cell === position.player) line += target ? '+' : '@'
      else if (crates.has(cell)) line += target ? '*' : '$'
      else line += target ? '.' : ' '
    }
    lines.push(line.trimEnd())
  }
  return lines.join('\n')
}

/**
 * Floor cells reachable from `from` without entering a cell for which `blocked` is true.
 * Returns one flag per cell.
 */
export function reachable(room: Room, from: number, blocked: (cell: number) => boolean): Uint8Array {
  const seen = new Uint8Array(room.walls.length)
  if (!isFloor(room, from)) return seen
  const queue = [from]
  seen[from] = 1
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i]!
    for (const dir of ['l', 'u', 'r', 'd'] as const) {
      const next = neighbour(room, cell, dir)
      if (next < 0 || seen[next] || !isFloor(room, next) || blocked(next)) continue
      seen[next] = 1
      queue.push(next)
    }
  }
  return seen
}
