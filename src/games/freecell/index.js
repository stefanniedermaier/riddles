import { t } from '@/core/i18n';
import { cardSaveKey } from '@/core/cards/game';
import { has } from '@/core/storage';
import { seededPlay } from '../routes';
import { VARIANTS } from './logic/variants';
export const descriptor = {
    id: 'freecell',
    variants: VARIANTS,
    statKind: 'both',
    seeded: { version: 1, daily: 'cells4', play: seededPlay('freecell') },
    variantLabel: (variant) => t(`freecell.variants.${variant}`),
    hasSavedGame: () => has(cardSaveKey('freecell')),
    settingsComponent: () => import('./FreeCellSettings.vue'),
};
