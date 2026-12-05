import { t } from '@/core/i18n';
import { defineSaveSlot } from '@/core/saveSlot';
import { seededPlay } from '../routes';
import { DIFFICULTIES, SIZES, isMinesSave } from './logic/types';
export { DIFFICULTIES };
/** Storage key of the running game. */
export const SAVE_KEY = 'mines:current:v1';
/** The running game (validated, shared by Home, lobby and play view). */
export const saveSlot = defineSaveSlot(SAVE_KEY, isMinesSave);
/** "8×10 · 12 mines" etc. (columns × rows). */
export function sizeLabel(difficulty) {
    return t('mines.sizeLabel', { ...SIZES[difficulty] });
}
export const descriptor = {
    id: 'mines',
    variants: DIFFICULTIES,
    statKind: 'time',
    seeded: { version: 1, daily: 'medium', play: seededPlay('mines') },
    variantLabel: (variant) => t('common.variantLabel', {
        difficulty: t(`difficulty.${variant}`),
        size: t('mines.boardLabel', { ...SIZES[variant] }),
    }),
    hasSavedGame: () => saveSlot.exists(),
    settingsComponent: () => import('./MinesSettings.vue'),
};
