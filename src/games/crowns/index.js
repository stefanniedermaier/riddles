import { t } from '@/core/i18n';
import { defineSaveSlot } from '@/core/saveSlot';
import { seededPlay } from '../routes';
import { DIFFICULTIES, SIZES, isCrownsSave } from './logic/types';
export { DIFFICULTIES };
/** Storage key of the running game. */
export const SAVE_KEY = 'crowns:current:v1';
/** The running game (validated, shared by Home, lobby and play view). */
export const saveSlot = defineSaveSlot(SAVE_KEY, isCrownsSave);
/** "6×6" or "7–8" for difficulties with several sizes. */
export function sizeLabel(difficulty) {
    const sizes = SIZES[difficulty];
    if (sizes.length === 1)
        return t('crowns.sizeLabel', { size: sizes[0] });
    return `${sizes[0]}–${sizes[sizes.length - 1]}`;
}
export const descriptor = {
    id: 'crowns',
    variants: DIFFICULTIES,
    statKind: 'time',
    seeded: { version: 1, daily: 'medium', play: seededPlay('crowns') },
    variantLabel: (variant) => t('common.variantLabel', {
        difficulty: t(`difficulty.${variant}`),
        size: sizeLabel(variant),
    }),
    hasSavedGame: () => saveSlot.exists(),
    settingsComponent: () => import('./CrownsSettings.vue'),
};
