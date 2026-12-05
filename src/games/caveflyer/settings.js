import { useGameSettings } from '@/core/settings';
/** Cave Flyer settings, persisted under `riddles:caveflyer:settings`. */
export const flyerSettings = useGameSettings('caveflyer', {
    /** Speed of new flights (`calm`, `normal`, `fast`); a flight keeps its speed. */
    speed: 'normal',
});
