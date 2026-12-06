import { t } from '@/core/i18n'
import { has, remove } from '@/core/storage'
import type { GameDescriptor } from '../types'
import { VARIANTS, type Variant } from './logic/types'

export { VARIANTS, type Variant }

/**
 * Storage key of the running flight of a mode. The grotto changed twice in v0.17.0 (a gentler
 * shape, then spiders, anchored webs and wind), so flights saved before would continue in a
 * different cave: v3.
 */
export const saveKey = (variant: Variant): string => `caveflyer:current:${variant}:v3`

/** Drops flights saved in an older cave (`…:v1`, `…:v2`). */
function migrate(): void {
  for (const variant of VARIANTS) for (const old of ['v1', 'v2']) remove(`caveflyer:current:${variant}:${old}`)
}

export const descriptor: GameDescriptor = {
  id: 'caveflyer',
  variants: VARIANTS,
  statKind: 'score',
  // The cave and the physics are the "generator": a shared grotto is the same while both are.
  // Version 2: the night forest's branches, owls (flying), bushes and mushrooms.
  // Version 3: owls on a wave, flytraps, an ember depths as wide as the grotto, icicles falling in view.
  // Version 5: more obstacles (shorter empty stretches) and waves rolling on the rivers.
  seeded: {
    version: 5,
    daily: 'endless',
    play: (variant, query) => ({ name: 'caveflyer-play', params: { variant }, query: { new: '1', ...query } }),
  },
  variantLabel: (variant) => t(`caveflyer.variants.${variant as Variant}`),
  hasSavedGame: () => VARIANTS.some((variant) => has(saveKey(variant))),
  migrate,
  settingsComponent: () => import('./FlyerSettings.vue'),
}
