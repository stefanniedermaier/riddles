import { t } from '@/core/i18n';
import { cardSaveKey } from '@/core/cards/game';
import { has } from '@/core/storage';
import { seededPlay } from '../routes';
import { VARIANTS } from './logic/variants';
export const descriptor = {
    id: 'solitaire',
    variants: VARIANTS,
    statKind: 'both',
    seeded: { version: 1, daily: 'draw1', play: seededPlay('solitaire') },
    variantLabel: (variant) => t(`solitaire.variants.${variant}`),
    hasSavedGame: () => has(cardSaveKey('solitaire')),
    settingsComponent: () => import('./SolitaireSettings.vue'),
};
