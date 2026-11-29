import { t } from '@/core/i18n'
import { has, remove } from '@/core/storage'
import type { GameDescriptor } from '../types'
import { VARIANTS, type Variant } from './logic/types'

export { VARIANTS, type Variant }

/**
 * Storage key of the running flight of a mode. v2: the grotto's shape changed with the gentler
 * flight (v0.16.2), so a flight saved before would continue in a different cave.
 */
export const saveKey = (variant: Variant): string => `caveflyer:current:${variant}:v2`

/** Drops flights saved in the old cave (`…:v1`). */
function migrate(): void {
  for (const variant of VARIANTS) remove(`caveflyer:current:${variant}:v1`)
}

export const descriptor: GameDescriptor = {
  id: 'caveflyer',
  variants: VARIANTS,
  statKind: 'score',
  variantLabel: (variant) => t(`caveflyer.variants.${variant as Variant}`),
  hasSavedGame: () => VARIANTS.some((variant) => has(saveKey(variant))),
  migrate,
  settingsComponent: () => import('./FlyerSettings.vue'),
}
