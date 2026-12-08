/**
 * Crates rules: steps and pushes, undo, replay of a move list, walking paths, win detection.
 * The move list (LURD: lower case = step, upper case = push) is the whole history of a game.
 */
import { DIRS, type Dir, type MoveLetter, type Position, type Push, type Room } from './types'
import { isFloor, neighbour, OPPOSITE } from './room'

/** Largest move list kept in a save. */
export const MAX_MOVES = 10_000

export const startPosition = (room: Room): Position => ({ player: room.player, crates: [...room.crates] })

const isPush = (letter: MoveLetter): letter is Push => letter >= 'A' && letter <= 'Z'
const dirOf = (letter: MoveLetter): Dir => letter.toLowerCase() as Dir

/**
 * Moves the figure one cell in `dir`: a step onto free floor, or a push if a crate stands
 * there and the cell behind it is free floor (never the exit: only the figure goes out there).
 * Returns null when the move is blocked.
 */
export function move(room: Room, position: Position, dir: Dir): { position: Position; letter: MoveLetter } | null {
  const next = neighbour(room, position.player, dir)
  if (!isFloor(room, next)) return null
  const crate = position.crates.indexOf(next)
  if (crate < 0) return { position: { player: next, crates: position.crates }, letter: dir }
  const behind = neighbour(room, next, dir)
  if (!isFloor(room, behind) || behind === room.exit || position.crates.includes(behind)) return null
  const crates = [...position.crates]
  crates[crate] = behind
  return { position: { player: next, crates }, letter: dir.toUpperCase() as Push }
}

/** Takes back one move (the last letter of the move list). */
export function undoMove(room: Room, position: Position, letter: MoveLetter): Position {
  const back = OPPOSITE[dirOf(letter)]
  const player = neighbour(room, position.player, back)
  if (!isPush(letter)) return { player, crates: position.crates }
  // The pushed crate stands in front of the figure; it goes back onto the figure's cell.
  const front = neighbour(room, position.player, dirOf(letter))
  return { player, crates: position.crates.map((c) => (c === front ? position.player : c)) }
}

/**
 * Plays a move list from the start. Returns null if any move is not possible or its letter
 * does not match what happens (a step that would push, or a push that would only step).
 */
export function replay(room: Room, moves: string): Position | null {
  let position = startPosition(room)
  for (const letter of moves as Iterable<MoveLetter>) {
    const result = move(room, position, dirOf(letter))
    if (!result || result.letter !== letter) return null
    position = result.position
  }
  return position
}

/** Length of the move list after *Undo push*: everything from the last push on is removed. */
export function undoPushLength(moves: string): number {
  for (let i = moves.length - 1; i >= 0; i--) if (moves[i]! >= 'A' && moves[i]! <= 'Z') return i
  return 0
}

export const countPushes = (moves: string): number => moves.replace(/[lurd]/g, '').length

/** Crates standing on a target. */
export function cratesHome(room: Room, crates: readonly number[]): number {
  const targets = new Set(room.targets)
  return crates.filter((c) => targets.has(c)).length
}

export const isWon = (room: Room, crates: readonly number[]): boolean => cratesHome(room, crates) === crates.length

/** Whether a position solves the room: every crate home, or – with an exit – the figure out. */
export const isSolved = (room: Room, position: Position): boolean =>
  room.exit === undefined ? isWon(room, position.crates) : position.player === room.exit

/**
 * Shortest walk (steps only, never a push) from the figure to `to`, as a move list, or null
 * if `to` cannot be reached without pushing. Ties are broken by the order of `DIRS`, so the
 * path is deterministic.
 */
export function walkPath(room: Room, position: Position, to: number): string | null {
  if (to === position.player) return ''
  if (!isFloor(room, to) || position.crates.includes(to)) return null
  const crates = new Set(position.crates)
  const from = new Int32Array(room.walls.length).fill(-1)
  const via: Dir[] = []
  from[position.player] = position.player
  const queue = [position.player]
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i]!
    for (const dir of DIRS) {
      const next = neighbour(room, cell, dir)
      if (!isFloor(room, next) || crates.has(next) || from[next]! >= 0) continue
      from[next] = cell
      via[next] = dir
      if (next === to) {
        let path = ''
        for (let c = to; c !== position.player; c = from[c]!) path = via[c]! + path
        return path
      }
      queue.push(next)
    }
  }
  return null
}

/** Whether the figure can walk out of a *Way out* room from here (false without an exit). */
export const exitOpen = (room: Room, position: Position): boolean =>
  room.exit !== undefined && walkPath(room, position, room.exit) !== null
