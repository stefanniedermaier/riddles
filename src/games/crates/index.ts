import { t } from '@/core/i18n'
import { defineParsedSlot } from '@/core/saveSlot'
import { seededPlay } from '../routes'
import type { GameDescriptor } from '../types'
import { PARAMS } from './logic/generator'
import { replay } from './logic/rules'
import { DIFFICULTIES, type CratesSave, type Difficulty, isCratesSave } from './logic/types'

export { DIFFICULTIES, type Difficulty }

/** Storage key of the running game. */
export const SAVE_KEY = 'crates:current:v1'

/** The running game – only if its moves still replay in its room. */
export const saveSlot = defineParsedSlot<CratesSave>(SAVE_KEY, (raw) =>
  isCratesSave(raw) && replay(raw.puzzle, raw.moves) ? raw : null,
)

/** "3 crates" etc. */
export function sizeLabel(difficulty: Difficulty): string {
  return t('crates.sizeLabel', { crates: PARAMS[difficulty].crates })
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
