/** Persistence of the running Blocks game (`blocks:current:v1`, saved after the first move). */
import { defineParsedSlot } from '@/core/saveSlot';
import { SAVE_KEY } from './index';
import { parseRun } from './logic/engine';
/** The running game (a finished one does not count). */
export const runSlot = defineParsedSlot(SAVE_KEY, (raw) => {
    const run = parseRun(raw);
    return run && !run.over ? run : undefined;
});
export const loadRun = () => runSlot.load();
export const saveRun = (run) => runSlot.save(run);
