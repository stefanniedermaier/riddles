import { t } from '@/core/i18n';
import { defineSaveSlot } from '@/core/saveSlot';
import { seededPlay } from '../routes';
import { DIFFICULTIES, SIZES, SOURCE_COUNT, isPipesSave } from './logic/types';
export { DIFFICULTIES };
/** Storage key of the running game. */
export const SAVE_KEY = 'pipes:current:v1';
/** The running game (validated, shared by Home, lobby and play view). */
export const saveSlot = defineSaveSlot(SAVE_KEY, isPipesSave);
/** "7×7" etc. (columns × rows), plus the number of sources when there are several. */
export function sizeLabel(difficulty) {
    const size = t('pipes.sizeLabel', { ...SIZES[difficulty] });
    const sources = SOURCE_COUNT[difficulty];
    return sources > 1 ? `${size} · ${t('pipes.sources', { n: sources })}` : size;
}
export const descriptor = {
    id: 'pipes',
    variants: DIFFICULTIES,
    statKind: 'time',
    seeded: { version: 1, daily: 'medium', play: seededPlay('pipes') },
    variantLabel: (variant) => t('common.variantLabel', {
        difficulty: t(`difficulty.${variant}`),
        size: sizeLabel(variant),
    }),
    hasSavedGame: () => saveSlot.exists(),
};
