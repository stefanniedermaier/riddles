/** Requests answered by the Crates worker (or on the main thread as a fallback). */
import { generateExitRoom, generateRoom } from './generator'
import { findHint, type HintResult } from './hints'
import type { CratesMode, CratesPuzzle, Difficulty, Room } from './types'

export type CratesRequest =
  | { kind: 'generate'; difficulty: Difficulty; seed: number; mode?: CratesMode }
  | { kind: 'hint'; room: Room; moves: string }

export type CratesResponse = CratesPuzzle | HintResult

export function makePuzzle(difficulty: Difficulty, seed: number, mode: CratesMode = 'platforms'): CratesPuzzle {
  const room = mode === 'exit' ? generateExitRoom(difficulty, seed) : generateRoom(difficulty, seed)
  const { cols, rows, walls, targets, crates, player, exit, solution, rating } = room
  return { cols, rows, walls, targets, crates, player, ...(exit === undefined ? {} : { exit }), solution, rating, seed, difficulty }
}

export function handle(request: CratesRequest): CratesResponse {
  return request.kind === 'generate'
    ? makePuzzle(request.difficulty, request.seed, request.mode)
    : findHint(request.room, request.moves)
}
