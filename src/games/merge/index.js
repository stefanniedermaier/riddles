import { t } from '@/core/i18n';
import { has } from '@/core/storage';
export const VARIANTS = ['small', 'classic', 'large'];
/** Storage key of the running game of a variant. */
export const saveKey = (variant) => `merge:current:${variant}:v1`;
export const descriptor = {
    id: 'merge',
    variants: VARIANTS,
    statKind: 'score',
    variantLabel: (variant) => t(`merge.variants.${variant}`),
    hasSavedGame: () => VARIANTS.some((variant) => has(saveKey(variant))),
};
