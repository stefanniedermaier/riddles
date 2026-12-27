import { t } from '@/core/i18n'
import { defineSaveSlot } from '@/core/saveSlot'
import { seededPlay } from '../routes'
import type { GameDescriptor } from '../types'
import { DIFFICULTIES, SIZES, VARIANTS, type Difficulty, type Variant, isNonogramSave } from './logic/types'

export { DIFFICULTIES, VARIANTS, type Difficulty, type Variant }

/** Storage key of the running game. */
export const SAVE_KEY = 'nonogram:current:v1'

/** The running game (validated, shared by Home, lobby and play view). */
export const saveSlot = defineSaveSlot(SAVE_KEY, isNonogramSave)

/** "10×10" etc. (columns × rows). */
export function sizeLabel(variant: Variant): string {
  return t('nonogram.sizeLabel', SIZES[variant])
}

/** "Medium" – or "Pictures" for the picture mode. */
export const variantName = (variant: Variant): string =>
  variant === 'pictures' ? t('nonogram.pictureMode') : t(`difficulty.${variant}`)

export const descriptor: GameDescriptor = {
  id: 'nonogram',
  variants: VARIANTS,
  statKind: 'time',
  seeded: { version: 1, daily: 'medium', play: seededPlay('nonogram') },
  variantLabel: (variant) =>
    t('common.variantLabel', {
      difficulty: variantName(variant as Variant),
      size: sizeLabel(variant as Variant),
    }),
  hasSavedGame: () => saveSlot.exists(),
  settingsComponent: () => import('./NonogramSettings.vue'),
}
