/** Requests answered by the Crates worker (or on the main thread as a fallback). */
import { generateRoom } from './generator'
import { findHint, type HintResult } from './hints'
import type { CratesPuzzle, Difficulty, Room } from './types'

export type CratesRequest =
  | { kind: 'generate'; difficulty: Difficulty; seed: number }
  | { kind: 'hint'; room: Room; moves: string }

export type CratesResponse = CratesPuzzle | HintResult

export function makePuzzle(difficulty: Difficulty, seed: number): CratesPuzzle {
  const { cols, rows, walls, targets, crates, player, solution, rating } = generateRoom(difficulty, seed)
  return { cols, rows, walls, targets, crates, player, solution, rating, seed, difficulty }
}

export function handle(request: CratesRequest): CratesResponse {
  return request.kind === 'generate' ? makePuzzle(request.difficulty, request.seed) : findHint(request.room, request.moves)
}
