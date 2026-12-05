/**
 * Records and settings shared by the arcade games (Snake, Cave Flyer, Bubbles, Shapes …):
 * level progress, the speed a mode's best score was reached with, and the speed setting of
 * new runs. The storage formats are those the games used before, so existing data loads.
 */
import { computed } from 'vue';
import { isInt } from './guards';
import { t } from './i18n';
import { usePersistentRef } from './storage';
/**
 * Level progress stored under `key` as `{ level }` (other fields of older saves are dropped).
 * `recordWin(n)` makes level `n + 1` the current one (never going back).
 */
export function useLevelProgress(key) {
    const progress = usePersistentRef(key, { level: 1 }, {
        parse: (raw) => {
            if (typeof raw !== 'object' || raw === null)
                return undefined;
            const { level } = raw;
            return { level: isInt(level) && level >= 1 ? level : 1 };
        },
    });
    function recordWin(level) {
        progress.value = { level: Math.max(progress.value.level, level + 1) };
    }
    return { progress, recordWin };
}
/**
 * The speed each mode's best score was reached with (the score itself is in the statistics),
 * stored under `key` as `{ [variant]: speed | null }`.
 */
export function defineBestSpeeds(key, variants, isSpeed) {
    const empty = () => Object.fromEntries(variants.map((variant) => [variant, null]));
    const bestSpeeds = usePersistentRef(key, empty(), {
        parse: (raw) => {
            if (typeof raw !== 'object' || raw === null)
                return undefined;
            const result = empty();
            for (const variant of variants) {
                const value = raw[variant];
                if (isSpeed(value))
                    result[variant] = value;
            }
            return result;
        },
    });
    function recordBestSpeed(variant, speed) {
        bestSpeeds.value = { ...bestSpeeds.value, [variant]: speed };
    }
    return { bestSpeeds, recordBestSpeed };
}
/**
 * The speed of new runs kept in a game's settings (`speed`): the options for a
 * `SegmentedControl` (labels from `<game>.speeds.<speed>`) and the chosen speed as a typed
 * model (an unknown stored value reads as `fallback`).
 */
export function defineSpeedSetting(settings, game, speeds, isSpeed, fallback) {
    const speedOptions = computed(() => speeds.map((value) => ({ value, label: t(`${game}.speeds.${value}`) })));
    const chosenSpeed = computed({
        get: () => (isSpeed(settings.value.speed) ? settings.value.speed : fallback),
        set: (speed) => {
            settings.value = { ...settings.value, speed };
        },
    });
    return { speedOptions, chosenSpeed };
}
