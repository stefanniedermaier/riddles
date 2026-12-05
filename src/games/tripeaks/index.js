import { t } from '@/core/i18n';
import { cardSaveKey } from '@/core/cards/game';
import { has } from '@/core/storage';
import { seededPlay } from '../routes';
import { VARIANTS } from './logic/variants';
export const descriptor = {
    id: 'tripeaks',
    variants: VARIANTS,
    statKind: 'both',
    seeded: { version: 1, daily: 'medium', play: seededPlay('tripeaks') },
    variantLabel: (variant) => t(`tripeaks.variants.${variant}`),
    hasSavedGame: () => has(cardSaveKey('tripeaks')),
    settingsComponent: () => import('./TriPeaksSettings.vue'),
};
