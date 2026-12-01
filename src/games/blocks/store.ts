/** Persistence of the running Blocks game (`blocks:current:v1`, saved after the first move). */
import { defineParsedSlot } from '@/core/saveSlot'

import { SAVE_KEY } from './index'
import { parseRun, type BlocksRun } from './logic/engine'

/** The running game (a finished one does not count). */
export const runSlot = defineParsedSlot<BlocksRun>(SAVE_KEY, (raw) => {
  const run = parseRun(raw)
  return run && !run.over ? run : undefined
})

export const loadRun = (): BlocksRun | null => runSlot.load()

export const saveRun = (run: BlocksRun): boolean => runSlot.save(run)
