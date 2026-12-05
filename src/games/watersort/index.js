import { t } from '@/core/i18n';
import { defineSaveSlot } from '@/core/saveSlot';
import { seededPlay } from '../routes';
import { COLORS, DIFFICULTIES, isWaterSortSave } from './logic/types';
export { DIFFICULTIES };
/** Storage key of the running game. */
export const SAVE_KEY = 'watersort:current:v1';
/** The running game (validated, shared by Home, lobby and play view). */
export const saveSlot = defineSaveSlot(SAVE_KEY, isWaterSortSave);
/** "6 colours" etc. */
export function sizeLabel(difficulty) {
    return t('watersort.sizeLabel', { colors: COLORS[difficulty] });
}
export const descriptor = {
    id: 'watersort',
    variants: DIFFICULTIES,
    statKind: 'time',
    seeded: { version: 1, daily: 'medium', play: seededPlay('watersort') },
    variantLabel: (variant) => t('common.variantLabel', {
        difficulty: t(`difficulty.${variant}`),
        size: sizeLabel(variant),
    }),
    hasSavedGame: () => saveSlot.exists(),
    settingsComponent: () => import('./WaterSortSettings.vue'),
};
