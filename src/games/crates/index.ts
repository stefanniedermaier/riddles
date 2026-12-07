import { t } from '@/core/i18n'
import { defineParsedSlot } from '@/core/saveSlot'
import { seededPlay } from '../routes'
import type { GameDescriptor } from '../types'
import { CRATE_COUNT, DIFFICULTIES, type CratesSave, type Difficulty, isCratesSave } from './logic/types'

export { DIFFICULTIES, type Difficulty }

/** Storage key of the running game. */
const SAVE_KEY = 'crates:current:v1'

/**
 * The running game, checked for its shape. Whether its moves replay in its room is checked
 * by the play view (`CratesPlay.vue`), so the rules stay out of the start bundle.
 */
export const saveSlot = defineParsedSlot<CratesSave>(SAVE_KEY, (raw) => (isCratesSave(raw) ? raw : null))

/** "3 crates" etc. */
export function sizeLabel(difficulty: Difficulty): string {
  return t('crates.sizeLabel', { crates: CRATE_COUNT[difficulty] })
}

export const descriptor: GameDescriptor = {
  id: 'crates',
  variants: DIFFICULTIES,
  statKind: 'time',
  seeded: { version: 1, daily: 'medium', play: seededPlay('crates') },
  variantLabel: (variant) =>
    t('common.variantLabel', {
      difficulty: t(`difficulty.${variant as Difficulty}`),
      size: sizeLabel(variant as Difficulty),
    }),
  hasSavedGame: () => saveSlot.exists(),
  settingsComponent: () => import('./CratesSettings.vue'),
}
