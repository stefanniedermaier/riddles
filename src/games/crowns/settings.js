import { useGameSettings } from '@/core/settings';
/** Crowns settings, persisted under `riddles:crowns:settings`. */
export const crownsSettings = useGameSettings('crowns', {
    autoMark: true,
    /**
     * Mistakes – stars and marks that contradict the solution – turn red right away and are
     * counted; the Check button is gone. Off by default: mistakes are only shown when the
     * player taps "Check". (Stored under its first name, when it showed rule conflicts only.)
     */
    instantConflicts: false,
});
