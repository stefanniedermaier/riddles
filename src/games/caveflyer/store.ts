/**
 * Persistence of Cave Flyer runs and records.
 *
 * - `caveflyer:current:<variant>:v3` – the running flight (saved on every pause and when leaving)
 * - `caveflyer:records:v1`           – the speed the best score was reached with
 */
import { load, remove, save, usePersistentRef } from '@/core/storage'

import { saveKey, VARIANTS, type Variant } from './index'
import { parseRun, type FlyerRun } from './logic/engine'
import { isSpeed, type Speed } from './logic/types'

export function loadRun(variant: Variant): FlyerRun | null {
  return load<FlyerRun | null>(saveKey(variant), null, (raw) => parseRun(raw, variant))
}

export function saveRun(run: FlyerRun): void {
  save(saveKey(run.variant), run)
}

export function clearRun(variant: Variant): void {
  remove(saveKey(variant))
}

export type BestSpeeds = Record<Variant, Speed | null>

/** Speed of the best score per mode (the score itself is in the statistics). */
export const bestSpeeds = usePersistentRef<BestSpeeds>(
  'caveflyer:records:v1',
  { endless: null, dark: null },
  {
    parse: (raw) => {
      if (typeof raw !== 'object' || raw === null) return undefined
      const result: BestSpeeds = { endless: null, dark: null }
      for (const variant of VARIANTS) {
        const value = (raw as Partial<BestSpeeds>)[variant]
        if (isSpeed(value)) result[variant] = value
      }
      return result
    },
  },
)

export function recordBestSpeed(variant: Variant, speed: Speed): void {
  bestSpeeds.value = { ...bestSpeeds.value, [variant]: speed }
}
