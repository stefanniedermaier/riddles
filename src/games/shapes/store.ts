/**
 * Persistence of Shapes runs and level progress.
 *
 * - `shapes:current:<mode>:v1` – the running Zen / Time game (see `ShapesRun`)
 * - `shapes:current:levels:v3` – the running level (shaped board, obstacles)
 * - `shapes:progress:v3`       – the level to play next (levels are played in order)
 *
 * Data of older versions is migrated at start-up (`migrate` in `index.ts`).
 */
import { useLevelProgress } from '@/core/arcadeStore'
import { defineVariantSlots } from '@/core/saveSlot'

import { PROGRESS_KEY, saveKey } from './index'
import { parseRun, type ShapesRun } from './logic/modes'
import type { Mode } from './logic/types'

/** The running game of a mode. */
export const runSlot = defineVariantSlots<Mode, ShapesRun>(saveKey, parseRun)

export const loadRun = (mode: Mode): ShapesRun | null => runSlot(mode).load()

/** The level to play next (levels are played in order); `recordLevelWin(n)` unlocks `n + 1`. */
export const { progress: levelProgress, recordWin: recordLevelWin } = useLevelProgress(PROGRESS_KEY)
