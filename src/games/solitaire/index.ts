import { t } from '@/core/i18n'
import { cardSaveKey } from '@/core/cards/game'
import { has } from '@/core/storage'
import { seededPlay } from '../routes'
import type { GameDescriptor } from '../types'
import { VARIANTS, type Variant } from './logic/variants'

export const descriptor: GameDescriptor = {
  id: 'solitaire',
  variants: VARIANTS,
  statKind: 'both',
  seeded: { version: 1, daily: 'draw1', play: seededPlay('solitaire') },
  variantLabel: (variant) => t(`solitaire.variants.${variant as Variant}`),
  hasSavedGame: () => has(cardSaveKey('solitaire')),
  settingsComponent: () => import('./SolitaireSettings.vue'),
}
