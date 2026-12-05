/**
 * The `requestAnimationFrame` loop under the real-time games (Snake, Cave Flyer, the Bubbles
 * clock): while it runs, `tick` gets the time since the previous frame. A long frame (tab in
 * the background, debugger) counts as `MAX_FRAME_MS` at most, so a game never jumps ahead.
 * The loop stops when the calling scope ends.
 */
import { onScopeDispose, readonly, ref } from 'vue';
/** A frame never counts as longer than this (ms). */
export const MAX_FRAME_MS = 250;
/** A frame loop with `start` / `stop`; `running` is the only reactive state. */
export function useFrameLoop(options) {
    const frame = options.frame ?? ((callback) => requestAnimationFrame(callback));
    const cancelFrame = options.cancelFrame ?? ((handle) => cancelAnimationFrame(handle));
    const running = ref(false);
    let handle = 0;
    let last = null;
    function loop(now) {
        if (!running.value)
            return;
        const ms = last === null ? 0 : Math.min(MAX_FRAME_MS, Math.max(0, now - last));
        last = now;
        if (options.tick(ms) === false) {
            running.value = false;
            return;
        }
        if (running.value)
            handle = frame(loop);
    }
    function start() {
        if (running.value)
            return;
        running.value = true;
        last = null;
        handle = frame(loop);
    }
    function stop() {
        if (!running.value)
            return;
        running.value = false;
        cancelFrame(handle);
    }
    onScopeDispose(stop);
    return { running: readonly(running), start, stop };
}
