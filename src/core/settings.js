import { usePersistentRef } from './storage';
const defaults = {
    locale: 'system',
    theme: 'system',
    motion: 'system',
};
function oneOf(value, allowed, fallback) {
    return allowed.includes(value) ? value : fallback;
}
/** Global app settings, persisted under `riddles:settings`. */
export const settings = usePersistentRef('settings', defaults, {
    parse: (raw) => {
        if (typeof raw !== 'object' || raw === null)
            return undefined;
        const r = raw;
        return {
            locale: oneOf(r.locale, ['system', 'en', 'de'], defaults.locale),
            theme: oneOf(r.theme, ['system', 'light', 'dark'], defaults.theme),
            motion: oneOf(r.motion, ['system', 'full', 'reduced'], defaults.motion),
        };
    },
});
/**
 * Helper for game-specific settings: an object of booleans/strings merged with defaults,
 * persisted under `riddles:<gameId>:settings`.
 */
export function useGameSettings(gameId, gameDefaults) {
    return usePersistentRef(`${gameId}:settings`, { ...gameDefaults }, {
        parse: (raw) => {
            if (typeof raw !== 'object' || raw === null)
                return undefined;
            const result = { ...gameDefaults };
            for (const key of Object.keys(gameDefaults)) {
                const value = raw[key];
                if (typeof value === typeof gameDefaults[key])
                    result[key] = value;
            }
            return result;
        },
    });
}
