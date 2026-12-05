import { effectScope } from 'vue';
import { describe, expect, it } from 'vitest';
import { MAX_FRAME_MS, useFrameLoop } from '../frameLoop';
function setup(tick) {
    const callbacks = [];
    const scope = effectScope();
    const loop = scope.run(() => useFrameLoop({ tick, frame: (callback) => callbacks.push(callback), cancelFrame: () => (callbacks.length = 0) }));
    let now = 1000;
    const frame = (ms) => {
        now += ms;
        for (const callback of callbacks.splice(0))
            callback(now);
    };
    return { loop, frame, scope, callbacks };
}
describe('useFrameLoop', () => {
    it('reports the time between frames (0 on the first), capped', () => {
        const ticks = [];
        const { loop, frame } = setup((ms) => void ticks.push(ms));
        loop.start();
        expect(loop.running.value).toBe(true);
        frame(16);
        frame(20);
        frame(5000);
        expect(ticks).toEqual([0, 20, MAX_FRAME_MS]);
    });
    it('stops when tick returns false, on stop and with its scope', () => {
        let n = 0;
        const { loop, frame, scope, callbacks } = setup(() => ++n < 2);
        loop.start();
        frame(16);
        frame(16);
        expect(loop.running.value).toBe(false);
        frame(16);
        expect(n).toBe(2);
        loop.start();
        loop.stop();
        expect(callbacks).toHaveLength(0);
        loop.start();
        scope.stop();
        expect(loop.running.value).toBe(false);
    });
});
