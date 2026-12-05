import { describe, expect, it } from 'vitest';
import { effectScope } from 'vue';
import { useFixedLoop } from '../useFixedLoop';
function setup(stopAfter = Infinity) {
    let queued = null;
    let steps = 0;
    const alphas = [];
    const scope = effectScope();
    const loop = scope.run(() => useFixedLoop({
        dt: 1 / 60,
        step: () => ++steps < stopAfter,
        draw: (alpha) => alphas.push(alpha),
        frame: (callback) => {
            queued = callback;
            return 1;
        },
        cancelFrame: () => (queued = null),
    }));
    const frame = (time) => {
        const callback = queued;
        queued = null;
        callback?.(time);
    };
    return { loop, frame, steps: () => steps, alphas, scope };
}
describe('useFixedLoop', () => {
    it('steps at 60 Hz whatever the frame rate and draws in between', () => {
        const { loop, frame, steps, alphas } = setup();
        loop.start();
        frame(0);
        // 30 frames at 30 fps = 1 s → 60 steps.
        for (let i = 1; i <= 30; i++)
            frame(i * (1000 / 30));
        expect(steps()).toBeGreaterThanOrEqual(59);
        expect(steps()).toBeLessThanOrEqual(60);
        expect(alphas.every((a) => a >= 0 && a <= 1)).toBe(true);
    });
    it('limits the catch-up after a long frame and stops when the flight is over', () => {
        const { loop, frame, steps } = setup();
        loop.start();
        frame(0);
        frame(5000);
        expect(steps()).toBeLessThanOrEqual(15);
        const over = setup(3);
        over.loop.start();
        over.frame(0);
        over.frame(1000);
        expect(over.steps()).toBe(3);
        expect(over.loop.running.value).toBe(false);
    });
    it('pauses', () => {
        const { loop, frame, steps } = setup();
        loop.start();
        frame(0);
        frame(100);
        loop.pause();
        const before = steps();
        frame(200);
        expect(steps()).toBe(before);
        expect(loop.running.value).toBe(false);
    });
});
