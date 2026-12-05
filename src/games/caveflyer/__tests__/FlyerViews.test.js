import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { RouterView, createMemoryHistory, createRouter } from 'vue-router';
import { settings } from '@/core/settings';
import { getVariantStats, recordFinish, recordStart, resetStats } from '@/core/stats';
import { newRun } from '../logic/engine';
import { routes } from '../routes';
import { flyerSettings } from '../settings';
import { bestSpeeds, loadRun } from '../store';
const Host = defineComponent({ render: () => h(RouterView) });
async function mountAt(path) {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: '/', name: 'home', component: { render: () => null } }, ...routes],
    });
    await router.push(path);
    await router.isReady();
    const wrapper = mount(Host, { global: { plugins: [router] }, attachTo: document.body });
    await flushPromises();
    return { wrapper, router };
}
function prepare(extra = {}) {
    const run = { ...newRun(5, 'calm'), ticks: 30, x: 3, score: 3, ...extra };
    localStorage.setItem('riddles:caveflyer:current:endless:v3', JSON.stringify(run));
    return run;
}
/** A manual animation frame clock. */
let frames = [];
let now = 0;
function runFrames(count, ms = 1000 / 60) {
    for (let i = 0; i < count; i++) {
        now += ms;
        const due = frames;
        frames = [];
        for (const callback of due)
            callback(now);
    }
}
describe('Cave Flyer views', () => {
    beforeEach(() => {
        localStorage.clear();
        document.body.innerHTML = '';
        settings.value.locale = 'en';
        settings.value.motion = 'reduced';
        flyerSettings.value = { speed: 'normal' };
        bestSpeeds.value = { endless: null, dark: null };
        resetStats();
        frames = [];
        now = 0;
        vi.stubGlobal('requestAnimationFrame', (callback) => frames.push(callback));
        vi.stubGlobal('cancelAnimationFrame', () => undefined);
    });
    afterEach(() => {
        vi.unstubAllGlobals();
    });
    it('lobby: shows the mode, a saved flight with its speed and the best score with its speed', async () => {
        prepare({ x: 42.5, score: 42 });
        recordStart('caveflyer', 'endless');
        recordFinish('caveflyer', 'endless', { score: 120 });
        bestSpeeds.value = { endless: 'fast', dark: null };
        const { wrapper } = await mountAt('/caveflyer');
        const text = wrapper.text();
        expect(text).toContain('Continue · 42 points · Calm');
        expect(text).toContain('Best 120 · Fast');
        // The dark flight is a mode of its own.
        expect(text).toContain('Dark flight');
        expect(text).toContain('Only your own light shows the way');
        wrapper.unmount();
    });
    it('a new flight waits for a key, flies while held, pauses with P and is saved', async () => {
        const { wrapper } = await mountAt('/caveflyer/play/endless?new=1');
        expect(wrapper.text()).toContain('touch to fly');
        window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
        await flushPromises();
        runFrames(1);
        runFrames(20);
        window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }));
        runFrames(10);
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p' }));
        await flushPromises();
        expect(wrapper.text()).toContain('Paused – touch to fly on');
        const saved = loadRun('endless');
        expect(saved.ticks).toBeGreaterThanOrEqual(28);
        expect(saved.x).toBeGreaterThan(0);
        expect(getVariantStats('caveflyer', 'endless').started).toBe(1);
        wrapper.unmount();
    });
    it('the dark flight starts its own run and saves it under its own mode', async () => {
        const { wrapper } = await mountAt('/caveflyer/play/dark?new=1');
        window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
        await flushPromises();
        runFrames(1);
        runFrames(20);
        window.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }));
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p' }));
        await flushPromises();
        expect(loadRun('dark')?.variant).toBe('dark');
        expect(loadRun('endless')).toBeNull();
        expect(getVariantStats('caveflyer', 'dark').started).toBe(1);
        wrapper.unmount();
    });
    it('a crash records the score and shows the result', async () => {
        // Right above the floor and falling fast: the next steps crash.
        const start = newRun(9, 'normal');
        prepare({ ...start, ticks: 30, y: 8.6, vy: 5 });
        const { wrapper } = await mountAt('/caveflyer/play/endless');
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
        window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowUp' }));
        await flushPromises();
        runFrames(1);
        runFrames(60);
        await flushPromises();
        expect(document.body.textContent).toContain('Crashed');
        expect(getVariantStats('caveflyer', 'endless').bestScore).toBeGreaterThanOrEqual(0);
        expect(loadRun('endless')).toBeNull();
        expect(bestSpeeds.value.endless).toBe('normal');
        wrapper.unmount();
    });
});
