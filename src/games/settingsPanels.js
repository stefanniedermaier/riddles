import { defineAsyncComponent } from 'vue';
import { getGame } from './registry';
const cache = new Map();
/**
 * The game's own options panel as a (cached) async component, or `null` if it has none.
 * Rendered by `GameSettingsPanel` together with the options every game shares.
 */
export function ownSettingsPanelOf(id) {
    const loader = getGame(id).settingsComponent;
    if (!loader)
        return null;
    let panel = cache.get(id);
    if (!panel) {
        panel = defineAsyncComponent(loader);
        cache.set(id, panel);
    }
    return panel;
}
/**
 * Whether a game has settings: its own options, or the daily puzzle on the home screen
 * (games with seeded puzzles). Used by the settings view and the settings dialog in the games.
 */
export function hasSettings(id) {
    const game = getGame(id);
    return game.settingsComponent !== undefined || game.seeded !== undefined;
}
