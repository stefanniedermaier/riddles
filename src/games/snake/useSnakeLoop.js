/**
 * The real-time loop of Snake: a frame loop (`core/frameLoop.ts`) with a fixed step. Time
 * accumulates frame by frame and `step` runs whenever a whole step interval has passed, so
 * the snake keeps the same speed at any frame rate (and `setInterval` drift or a busy frame
 * never change it). Between steps `onFrame` gets how far the snake is on its way to the next
 * cell (0…1) – not reactive, so nothing re-renders at the frame rate.
 *
 * Turns are queued (at most two between steps), so a quick "up, left" is not lost; a turn
 * that does not change the direction of the last queued one is dropped.
 */
import { useFrameLoop } from '@/core/frameLoop';
import { isTurn } from './logic/engine';
const MAX_QUEUE = 2;
export function useSnakeLoop(options) {
    const queue = [];
    let elapsed = 0;
    /** No step since the last start: the board shows the snake at rest. */
    let fresh = true;
    let progress = 1;
    function report(value) {
        progress = value;
        options.onFrame?.(value);
    }
    const loop = useFrameLoop({
        frame: options.frame,
        cancelFrame: options.cancelFrame,
        tick: (ms) => {
            elapsed += ms;
            let interval = options.interval();
            while (elapsed >= interval) {
                elapsed -= interval;
                fresh = false;
                if (!options.step(queue.shift())) {
                    report(1);
                    return false;
                }
                interval = options.interval();
            }
            report(fresh ? 1 : Math.min(1, elapsed / interval));
        },
    });
    function start() {
        if (loop.running.value)
            return;
        elapsed = 0;
        fresh = true;
        loop.start();
    }
    /** Pauses; the snake stays where it is (drawn at rest). */
    function pause() {
        loop.stop();
        report(1);
    }
    /** Queues a turn; `false` when it was dropped. */
    function turn(direction) {
        const heading = queue.at(-1) ?? options.direction();
        if (queue.length >= MAX_QUEUE || !isTurn(heading, direction))
            return false;
        queue.push(direction);
        return true;
    }
    function clear() {
        queue.length = 0;
    }
    return {
        running: loop.running,
        /** How far the snake is between the last step and the next (1 at rest); not reactive. */
        progress: () => progress,
        start,
        pause,
        turn,
        clear,
    };
}
