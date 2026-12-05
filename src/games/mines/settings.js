import { useGameSettings } from '@/core/settings';
/** Mines settings, persisted under `riddles:mines:settings`. */
export const minesSettings = useGameSettings('mines', {
    longPress: true,
    chord: true,
    instantMistakes: false,
});
