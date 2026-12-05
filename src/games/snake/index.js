import { t } from '@/core/i18n';
import { has } from '@/core/storage';
import { VARIANTS } from './logic/types';
export { VARIANTS };
/** Storage key of the running game of a mode. */
export const saveKey = (variant) => `snake:current:${variant}:v1`;
export const descriptor = {
    id: 'snake',
    variants: VARIANTS,
    statKind: 'score',
    variantLabel: (variant) => t(`snake.variants.${variant}`),
    hasSavedGame: () => VARIANTS.some((variant) => has(saveKey(variant))),
    settingsComponent: () => import('./SnakeSettings.vue'),
};
