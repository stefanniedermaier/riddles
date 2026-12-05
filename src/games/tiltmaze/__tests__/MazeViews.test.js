import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { RouterView, createMemoryHistory, createRouter } from 'vue-router';
import { settings } from '@/core/settings';
import { getVariantStats, resetStats } from '@/core/stats';
import { saveSlot } from '../index';
import { centreOf, generateMaze } from '../logic/maze';
import { newRun } from '../logic/physics';
import { routes } from '../routes';
import { mazeSettings } from '../settings';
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
function prepare(seed, extra = {}) {
    const maze = generateMaze(seed, 'easy');
    const run = { ...newRun(maze, seed), started: true, ticks: 90, ...extra };
    const save = { run, elapsedMs: 1500 };
    saveSlot.save(save);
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
const key = (type, name) => window.dispatchEvent(new KeyboardEvent(type, { key: name }));
describe('Tilt Maze views', () => {
    beforeEach(() => {
        localStorage.clear();
        document.body.innerHTML = '';
        settings.value.locale = 'en';
        settings.value.motion = 'reduced';
        mazeSettings.value = { control: 'auto', sensitivity: 'normal', vibration: true };
        resetStats();
        frames = [];
        now = 0;
        vi.stubGlobal('requestAnimationFrame', (callback) => frames.push(callback));
        vi.stubGlobal('cancelAnimationFrame', () => undefined);
    });
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });
    it('lobby: lists the sizes and offers to continue a saved maze', async () => {
        prepare(3);
        const { wrapper } = await mountAt('/tiltmaze');
        const text = wrapper.text();
        expect(text).toContain('5 × 8');
        expect(text).toContain('7 × 11 · with holes');
        expect(text).toContain('Easy · 0:01');
        wrapper.unmount();
    });
    it('a new maze waits, rolls with the arrow keys, pauses with P and is saved', async () => {
        const { wrapper } = await mountAt('/tiltmaze/play?new=medium&seed=k2');
        expect(wrapper.text()).toContain('arrow keys');
        key('keydown', 'ArrowRight');
        key('keydown', 'ArrowDown');
        await flushPromises();
        runFrames(1);
        runFrames(40);
        key('keyup', 'ArrowRight');
        key('keyup', 'ArrowDown');
        key('keydown', 'p');
        await flushPromises();
        expect(wrapper.text()).toContain('Paused – tap to roll on');
        const saved = saveSlot.load();
        expect(saved.run.difficulty).toBe('medium');
        expect(saved.run.seed).toBe(Number.parseInt('k2', 36));
        expect(saved.run.started).toBe(true);
        expect(saved.run.ticks).toBeGreaterThan(30);
        expect(saved.elapsedMs).toBeGreaterThan(500);
        expect(getVariantStats('tiltmaze', 'medium').started).toBe(1);
        wrapper.unmount();
    });
    it('rolls with the tilt sensor after a tap (and asks for it where needed)', async () => {
        const requestPermission = vi.fn().mockResolvedValue('granted');
        vi.stubGlobal('DeviceOrientationEvent', Object.assign(class {
        }, { requestPermission }));
        Object.assign(window, { ondeviceorientation: null });
        mazeSettings.value = { ...mazeSettings.value, control: 'tilt' };
        // The sensor smooths over time: it sees the same clock as the frames.
        vi.spyOn(performance, 'now').mockImplementation(() => now);
        const start = prepare(4, { started: false, ticks: 0 });
        const { wrapper } = await mountAt('/tiltmaze/play');
        expect(wrapper.text()).toContain('upright and comfortably and tap');
        await wrapper.find('.maze-field__board').trigger('pointerdown', { isPrimary: true, pointerId: 1, pointerType: 'touch' });
        await flushPromises();
        expect(requestPermission).toHaveBeenCalled();
        const send = (beta, gamma) => window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta, gamma }));
        send(30, 0);
        runFrames(1);
        // Tilt towards the start corner's open side: try all four directions until the ball moves.
        for (const [beta, gamma] of [
            [30, 20],
            [30, -20],
            [50, 0],
            [10, 0],
        ]) {
            for (let i = 0; i < 15; i++) {
                send(beta, gamma);
                runFrames(1);
            }
        }
        key('keydown', 'p');
        await flushPromises();
        const saved = saveSlot.load();
        expect(saved.run.started).toBe(true);
        expect(Math.hypot(saved.run.x - start.x, saved.run.y - start.y)).toBeGreaterThan(0.05);
        wrapper.unmount();
    });
    it('falls back to touch when the sensor is refused', async () => {
        vi.stubGlobal('DeviceOrientationEvent', Object.assign(class {
        }, { requestPermission: vi.fn().mockResolvedValue('denied') }));
        Object.assign(window, { ondeviceorientation: null });
        mazeSettings.value = { ...mazeSettings.value, control: 'tilt' };
        prepare(4, { started: false, ticks: 0 });
        const { wrapper } = await mountAt('/tiltmaze/play');
        await wrapper.find('.maze-field__board').trigger('pointerdown', { isPrimary: true, pointerId: 1, pointerType: 'touch' });
        await flushPromises();
        expect(wrapper.text()).toContain('Drag on the board or use the arrow keys · P pauses');
        wrapper.unmount();
    });
    it('reaching the goal records the time, clears the save and shows the result (with a buzz)', async () => {
        const vibrate = vi.fn();
        vi.stubGlobal('navigator', { ...navigator, vibrate });
        const maze = generateMaze(6, 'easy');
        const goal = centreOf(maze, maze.goal);
        prepare(6, { x: goal.x + 0.05, y: goal.y });
        const { wrapper } = await mountAt('/tiltmaze/play');
        key('keydown', ' ');
        await flushPromises();
        runFrames(1);
        runFrames(3);
        await new Promise((resolve) => setTimeout(resolve));
        await flushPromises();
        expect(document.body.textContent).toContain('In the goal!');
        expect(getVariantStats('tiltmaze', 'easy').bestTimeMs).toBeGreaterThanOrEqual(1500);
        expect(saveSlot.load()).toBeNull();
        expect(vibrate).toHaveBeenCalled();
        wrapper.unmount();
    });
    it('does not vibrate when switched off', async () => {
        const vibrate = vi.fn();
        vi.stubGlobal('navigator', { ...navigator, vibrate });
        mazeSettings.value = { ...mazeSettings.value, vibration: false };
        const maze = generateMaze(6, 'easy');
        const goal = centreOf(maze, maze.goal);
        prepare(6, { x: goal.x + 0.05, y: goal.y });
        const { wrapper } = await mountAt('/tiltmaze/play');
        key('keydown', ' ');
        await flushPromises();
        runFrames(4);
        await flushPromises();
        expect(getVariantStats('tiltmaze', 'easy').finished).toBe(1);
        expect(vibrate).not.toHaveBeenCalled();
        wrapper.unmount();
    });
});
