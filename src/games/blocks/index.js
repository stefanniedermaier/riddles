import { t } from '@/core/i18n';
import { has } from '@/core/storage';
const VARIANTS = ['classic'];
/** Storage key of the running game. */
export const SAVE_KEY = 'blocks:current:v1';
export const descriptor = {
    id: 'blocks',
    variants: VARIANTS,
    statKind: 'score',
    variantLabel: (variant) => t(`blocks.variants.${variant}`),
    hasSavedGame: () => has(SAVE_KEY),
};
