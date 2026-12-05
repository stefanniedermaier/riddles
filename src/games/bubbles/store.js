/**
 * Persistence of Bubbles runs, level progress and records.
 *
 * - `bubbles:current:<variant>:v1` – the running game of a mode (saved after every shot)
 * - `bubbles:progress:v1`          – the level to play next (older saves also held stars, ignored)
 * - `bubbles:records:v1`           – the speed the best time score was reached with
 */
import { useLevelProgress } from '@/core/arcadeStore';
import { defineVariantSlots } from '@/core/saveSlot';
import { usePersistentRef } from '@/core/storage';
import { saveKey } from './index';
import { parseRun } from './logic/engine';
import { isSpeed } from './logic/types';
/** The running game of a mode. */
export const runSlot = defineVariantSlots(saveKey, parseRun);
export const loadRun = (variant) => runSlot(variant).load();
/** The level to play next; `recordLevelWin(n)` unlocks level `n + 1`. */
export const { progress: levelProgress, recordWin: recordLevelWin } = useLevelProgress('bubbles:progress:v1');
/** Speed of the best time score (the score itself is in the statistics). */
export const bestTimeSpeed = usePersistentRef('bubbles:records:v1', { speed: null }, {
    parse: (raw) => {
        if (typeof raw !== 'object' || raw === null)
            return undefined;
        const speed = raw.speed;
        return { speed: isSpeed(speed) ? speed : null };
    },
});
export function recordBestSpeed(speed) {
    bestTimeSpeed.value = { speed };
}
