/**
 * How interesting a solution is: pushes, how often it switches from one crate to another and
 * how often the push direction changes. Rooms where each crate goes home in one go are dull.
 */
import { move, startPosition } from './rules'
import type { Dir, Room } from './types'

export interface SolutionStats {
  pushes: number
  /** Switches from one crate to another between two pushes. */
  crateChanges: number
  /** Changes of push direction (of the same crate). */
  turns: number
}

export function solutionStats(room: Room, moves: string): SolutionStats {
  let pushes = 0
  let crateChanges = 0
  let turns = 0
  let lastCrate = -1
  let lastLetter = ''
  let position = startPosition(room)
  for (const letter of moves) {
    const result = move(room, position, letter.toLowerCase() as Dir)
    if (!result || result.letter !== letter) throw new Error('Move list does not fit the room')
    if (letter !== letter.toLowerCase()) {
      const crate = position.crates.findIndex((c, k) => c !== result.position.crates[k])
      pushes++
      if (lastCrate >= 0 && crate !== lastCrate) crateChanges++
      else if (lastLetter && letter !== lastLetter) turns++
      lastCrate = crate
      lastLetter = letter
    }
    position = result.position
  }
  return { pushes, crateChanges, turns }
}

/** One number for the difficulty bands of the generator. */
export const ratingOf = ({ pushes, crateChanges, turns }: SolutionStats): number =>
  pushes + 3 * crateChanges + turns
