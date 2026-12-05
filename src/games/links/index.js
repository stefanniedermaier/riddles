import { t } from '@/core/i18n';
import { defineSaveSlot } from '@/core/saveSlot';
import { seededPlay } from '../routes';
import { DIFFICULTIES, SIZES, isLinksSave } from './logic/types';
export { DIFFICULTIES };
/** Storage key of the running game. */
export const SAVE_KEY = 'links:current:v1';
/** The running game (validated, shared by Home, lobby and play view). */
export const saveSlot = defineSaveSlot(SAVE_KEY, isLinksSave);
/** "5×5" etc. */
export function sizeLabel(difficulty) {
    return t('links.sizeLabel', { size: SIZES[difficulty] });
}
export const descriptor = {
    id: 'links',
    variants: DIFFICULTIES,
    statKind: 'time',
    seeded: { version: 1, daily: 'medium', play: seededPlay('links') },
    variantLabel: (variant) => t('common.variantLabel', {
        difficulty: t(`difficulty.${variant}`),
        size: sizeLabel(variant),
    }),
    hasSavedGame: () => saveSlot.exists(),
    settingsComponent: () => import('./LinksSettings.vue'),
};
