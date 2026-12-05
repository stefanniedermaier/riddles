import { t } from '@/core/i18n';
import { cardSaveKey } from '@/core/cards/game';
import { has } from '@/core/storage';
import { seededPlay } from '../routes';
import { VARIANTS } from './logic/variants';
export const descriptor = {
    id: 'spider',
    variants: VARIANTS,
    statKind: 'both',
    seeded: { version: 1, daily: 'suits2', play: seededPlay('spider') },
    variantLabel: (variant) => t(`spider.variants.${variant}`),
    hasSavedGame: () => has(cardSaveKey('spider')),
    settingsComponent: () => import('./SpiderSettings.vue'),
};
