import { createPuzzlePool } from '@/core/pool'
import { createWorkerClient } from '@/core/worker'

import type { CratesRequest, CratesResponse } from './logic/handler'
import type { HintResult } from './logic/hints'
import { isCratesPuzzle, type CratesPuzzle, type Difficulty, type Room } from './logic/types'

const request = createWorkerClient<CratesRequest, CratesResponse>(
  () => new Worker(new URL('./crates.worker.ts', import.meta.url), { type: 'module' }),
  () => import('./logic/handler').then((module) => module.handle),
)

/** One prefetched room per difficulty, stored under `riddles:crates:pool:v1`. */
export const cratesPool = createPuzzlePool<Difficulty, CratesPuzzle>({
  key: 'crates:pool:v1',
  generate: (difficulty, seed) => request({ kind: 'generate', difficulty, seed }) as Promise<CratesPuzzle>,
  isValid: isCratesPuzzle,
})

/** The next push from where the player stands, searched in the worker. */
export function requestHint(room: Room, moves: string): Promise<HintResult> {
  return request({ kind: 'hint', room, moves }) as Promise<HintResult>
}
