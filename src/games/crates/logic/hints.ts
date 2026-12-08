/**
 * Hints: the next push towards a solution from where the player stands, or – when no solution
 * is left – how far to go back.
 */
import { analyse, stuckCrates } from './deadlocks'
import { MAX_MOVES, replay, undoPushLength } from './rules'
import { solve } from './solver'
import type { Room } from './types'

export type HintResult =
  /** `moves`: the rest of a solution from here (walk + push first); the hint shows its first push. */
  | { kind: 'plan'; moves: string }
  /** No solution from here: going back to `undoTo` moves is solvable again (null: not found). */
  | { kind: 'dead'; undoTo: number | null }
  /** The search ran out of budget – no hint right now (never a wrong one). */
  | { kind: 'unknown' }

/** Budgets of one hint: a push-optimal try, then a faster weighted one. */
const TRIES = [
  { weight: 1, maxNodes: 60_000 },
  { weight: 3, maxNodes: 150_000 },
]

/** Whether a position can still be solved: true, false, or null when the search gave up. */
function solvable(room: Room, moves: string): boolean | null {
  const position = replay(room, moves)
  if (!position) return false
  const info = analyse(room)
  // Stuck crates only matter with platforms; in a *Way out* room a crate may stay anywhere.
  if (room.exit === undefined && stuckCrates(info, position.crates).length > 0) return false
  const result = solve(room, position, { info, weight: 3, maxNodes: 40_000 })
  return result.status === 'solved' ? true : result.status === 'unsolvable' ? false : null
}

export function findHint(room: Room, moves: string): HintResult {
  const position = replay(room, moves.slice(0, MAX_MOVES))
  if (!position) return { kind: 'unknown' }
  const info = analyse(room)
  for (const options of TRIES) {
    const result = solve(room, position, { ...options, info })
    if (result.status === 'solved') return { kind: 'plan', moves: result.moves }
    if (result.status === 'unsolvable') {
      // Go back push by push until a position is solvable again (a few tries at most).
      let length = moves.length
      for (let tries = 0; tries < 8 && length > 0; tries++) {
        length = undoPushLength(moves.slice(0, length))
        const ok = solvable(room, moves.slice(0, length))
        if (ok) return { kind: 'dead', undoTo: length }
        if (ok === null) break
      }
      return { kind: 'dead', undoTo: length === 0 ? 0 : null }
    }
  }
  return { kind: 'unknown' }
}
