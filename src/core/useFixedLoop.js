/**
 * The real-time loop of the action games (Cave Flyer, Tilt Maze): the frame loop
 * (`frameLoop.ts`) with a fixed physics step (`dt`, usually 60 Hz). Time accumulates frame by
 * frame and `step` runs once per whole step – several times on a slow frame, at most
 * `MAX_FRAME_MS` worth – so the game is the same at any frame rate. After the steps `draw`
 * gets how far the time is between the last step and the next (0 … 1), for smooth drawing on
 * 90/120 Hz screens.
 *
 * Drawing goes straight to a canvas; nothing in here is reactive except `running`.
 */
import { useFrameLoop } from './frameLoop';
/** A fixed-step loop with `start` / `pause`; `running` is the only reactive state. */
export function useFixedLoop(options) {
    const stepMs = options.dt * 1000;
    let acc = 0;
    const loop = useFrameLoop({
        frame: options.frame,
        cancelFrame: options.cancelFrame,
        tick: (ms) => {
            acc += ms;
            while (acc >= stepMs) {
                acc -= stepMs;
                if (!options.step()) {
                    acc = 0;
                    options.draw(1);
                    return false;
                }
            }
            options.draw(acc / stepMs);
        },
    });
    function start() {
        if (loop.running.value)
            return;
        acc = 0;
        loop.start();
    }
    return { running: loop.running, start, pause: loop.stop };
}
