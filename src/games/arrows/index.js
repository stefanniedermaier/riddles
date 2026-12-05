import { t } from '@/core/i18n';
import { defineSaveSlot } from '@/core/saveSlot';
import { seededPlay } from '../routes';
import { DIFFICULTIES, SIZES, isArrowsSave } from './logic/types';
export { DIFFICULTIES };
/** Storage key of the running game. */
export const SAVE_KEY = 'arrows:current:v1';
/** The running game (validated, shared by Home, lobby and play view). */
export const saveSlot = defineSaveSlot(SAVE_KEY, isArrowsSave);
/** "6×6" etc. */
export function sizeLabel(difficulty) {
    return t('arrows.sizeLabel', { size: SIZES[difficulty] });
}
export const descriptor = {
    id: 'arrows',
    variants: DIFFICULTIES,
    statKind: 'time',
    // Version 2: few arrows free at the start (rarely pointing straight out of the edge), holes filled.
    seeded: { version: 2, daily: 'medium', play: seededPlay('arrows') },
    variantLabel: (variant) => t('common.variantLabel', {
        difficulty: t(`difficulty.${variant}`),
        size: sizeLabel(variant),
    }),
    hasSavedGame: () => saveSlot.exists(),
    settingsComponent: () => import('./ArrowsSettings.vue'),
};
