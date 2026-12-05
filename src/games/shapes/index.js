import { t } from '@/core/i18n';
import { has, remove } from '@/core/storage';
import { MODES } from './logic/types';
/**
 * Storage key of the running game of a mode (levels: v3 since shaped boards and the garden
 * obstacles were added).
 */
export const saveKey = (mode) => mode === 'levels' ? 'shapes:current:levels:v3' : `shapes:current:${mode}:v1`;
/** The level to play next (levels are played in order). */
export const PROGRESS_KEY = 'shapes:progress:v3';
/**
 * Older data: levels were rebuilt with shaped boards and new obstacles, so level progress and
 * a running level of an older version (`shapes:progress:v1|v2`,
 * `shapes:current:levels:v1|v2`) are dropped – every player starts again at level 1.
 * Zen and Time runs and all statistics are kept.
 */
function migrate() {
    for (const key of [
        'shapes:progress:v1',
        'shapes:progress:v2',
        'shapes:current:levels:v1',
        'shapes:current:levels:v2',
    ]) {
        remove(key);
    }
}
export const descriptor = {
    id: 'shapes',
    variants: MODES,
    statKind: 'score',
    variantLabel: (variant) => t(`shapes.modes.${variant}`),
    // Zen is endless and always running, so it never counts as a game to continue on the home
    // screen (the Shapes menu still offers to continue it).
    hasSavedGame: () => MODES.some((mode) => mode !== 'zen' && has(saveKey(mode))),
    migrate,
    settingsComponent: () => import('./ShapesSettings.vue'),
};
