import { t } from '@/core/i18n';
import { defineSaveSlot } from '@/core/saveSlot';
import { seededPlay } from '../routes';
import { DIFFICULTIES, PARAMS, isCodeSave } from './logic/types';
export { DIFFICULTIES };
/** Storage key of the running game. */
export const SAVE_KEY = 'codebreaker:current:v1';
/** The running game (validated, shared by Home, lobby and play view). */
export const saveSlot = defineSaveSlot(SAVE_KEY, isCodeSave);
/** "4 positions · 6 colours" etc. */
export function sizeLabel(difficulty) {
    const { positions, colors } = PARAMS[difficulty];
    return t('codebreaker.sizeLabel', { positions, colors });
}
export const descriptor = {
    id: 'codebreaker',
    variants: DIFFICULTIES,
    statKind: 'time',
    seeded: { version: 1, daily: 'medium', play: seededPlay('codebreaker') },
    variantLabel: (variant) => t('common.variantLabel', {
        difficulty: t(`difficulty.${variant}`),
        size: sizeLabel(variant),
    }),
    hasSavedGame: () => saveSlot.exists(),
    settingsComponent: () => import('./CodeBreakerSettings.vue'),
};
