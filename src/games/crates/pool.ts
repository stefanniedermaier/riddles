import { createPuzzlePool } from '@/core/pool'
import { createWorkerClient } from '@/core/worker'

import type { CratesRequest, CratesResponse } from './logic/handler'
import type { HintResult } from './logic/hints'
import { isCratesPuzzle, modeOf, type CratesMode, type CratesPuzzle, type Difficulty, type Room } from './logic/types'

const request = createWorkerClient<CratesRequest, CratesResponse>(
  () => new Worker(new URL('./crates.worker.ts', import.meta.url), { type: 'module' }),
  () => import('./logic/handler').then((module) => module.handle),
)

const poolFor = (mode: CratesMode, key: string) =>
  createPuzzlePool<Difficulty, CratesPuzzle>({
    key,
    generate: (difficulty, seed) => request({ kind: 'generate', difficulty, seed, mode }) as Promise<CratesPuzzle>,
    // Rooms prepared before 0.24.0 could start with a crate on a platform: they are made anew.
    isValid: (value): value is CratesPuzzle =>
      isCratesPuzzle(value) && modeOf(value) === mode && !value.crates.some((c) => value.targets.includes(c)),
  })

/** One prefetched room per difficulty and kind (`riddles:crates:pool:v1`, `riddles:crates:exit:pool:v1`). */
const POOLS = {
  platforms: poolFor('platforms', 'crates:pool:v1'),
  exit: poolFor('exit', 'crates:exit:pool:v1'),
}

export const poolOf = (mode: CratesMode) => POOLS[mode]

/** The next push from where the player stands, searched in the worker. */
export function requestHint(room: Room, moves: string): Promise<HintResult> {
  return request({ kind: 'hint', room, moves }) as Promise<HintResult>
}
