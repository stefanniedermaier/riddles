/**
 * Persistence of Merge runs and records.
 *
 * - `merge:current:<variant>:v1` – the running game of a variant (saved after the first move)
 * - `merge:records:v1`           – highest tile ever reached per variant
 */
import { defineVariantSlots } from '@/core/saveSlot';
import { usePersistentRef } from '@/core/storage';
import { saveKey, VARIANTS } from './index';
import { parseRun } from './logic/engine';
/** The running game of a variant. */
export const runSlot = defineVariantSlots(saveKey, parseRun);
export const loadRun = (variant) => runSlot(variant).load();
export const records = usePersistentRef('merge:records:v1', { small: 0, classic: 0, large: 0 }, {
    parse: (raw) => {
        if (typeof raw !== 'object' || raw === null)
            return undefined;
        const result = { small: 0, classic: 0, large: 0 };
        for (const variant of VARIANTS) {
            const value = raw[variant];
            if (Number.isInteger(value) && value > 0)
                result[variant] = value;
        }
        return result;
    },
});
/** Stores the highest tile of a variant; returns `true` for a new record. */
export function recordHighestTile(variant, value) {
    if (value <= records.value[variant])
        return false;
    const isNew = records.value[variant] > 0;
    records.value = { ...records.value, [variant]: value };
    return isNew;
}
