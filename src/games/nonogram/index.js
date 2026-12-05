import { t } from '@/core/i18n';
import { defineSaveSlot } from '@/core/saveSlot';
import { seededPlay } from '../routes';
import { DIFFICULTIES, SIZES, isNonogramSave } from './logic/types';
export { DIFFICULTIES };
/** Storage key of the running game. */
export const SAVE_KEY = 'nonogram:current:v1';
/** The running game (validated, shared by Home, lobby and play view). */
export const saveSlot = defineSaveSlot(SAVE_KEY, isNonogramSave);
/** "10×10" etc. (columns × rows). */
export function sizeLabel(difficulty) {
    return t('nonogram.sizeLabel', SIZES[difficulty]);
}
export const descriptor = {
    id: 'nonogram',
    variants: DIFFICULTIES,
    statKind: 'time',
    seeded: { version: 1, daily: 'medium', play: seededPlay('nonogram') },
    variantLabel: (variant) => t('common.variantLabel', {
        difficulty: t(`difficulty.${variant}`),
        size: sizeLabel(variant),
    }),
    hasSavedGame: () => saveSlot.exists(),
    settingsComponent: () => import('./NonogramSettings.vue'),
};
