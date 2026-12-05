import { useGameSettings } from '@/core/settings';
/** Nonogram settings, persisted under `riddles:nonogram:settings`. */
export const nonogramSettings = useGameSettings('nonogram', {
    instantMistakes: false,
    highlightLines: true,
});
