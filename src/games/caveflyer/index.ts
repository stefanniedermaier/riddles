import { t } from '@/core/i18n'
import { has } from '@/core/storage'
import type { GameDescriptor } from '../types'
import { VARIANTS, type Variant } from './logic/types'

export { VARIANTS, type Variant }

/** Storage key of the running flight of a mode. */
export const saveKey = (variant: Variant): string => `caveflyer:current:${variant}:v1`

export const descriptor: GameDescriptor = {
  id: 'caveflyer',
  variants: VARIANTS,
  statKind: 'score',
  variantLabel: (variant) => t(`caveflyer.variants.${variant as Variant}`),
  hasSavedGame: () => VARIANTS.some((variant) => has(saveKey(variant))),
  settingsComponent: () => import('./FlyerSettings.vue'),
}
