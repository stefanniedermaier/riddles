import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { defineParsedSlot } from '../saveSlot';
import { getVariantStats, resetStats } from '../stats';
import { useArcadeSession } from '../useArcadeSession';
const slot = defineParsedSlot('snake:current:test:v1', (raw) => typeof raw === 'object' && raw !== null ? raw : undefined);
let session;
let run = ref(null);
const log = [];
const Play = defineComponent({
    props: { newGame: { type: String, default: undefined } },
    setup(props) {
        session = useArcadeSession({
            gameId: 'snake',
            variant: 'classic',
            slot,
            newGame: props.newGame,
            params: { variant: 'classic' },
            create: () => ({ moves: 0, score: 0, over: false }),
            snapshot: () => (run.value && !run.value.over ? run.value : null),
            hasMoves: (r) => r.moves > 0,
            restart: (r) => (run.value = r),
            abandon: () => log.push(`abandon ${run.value?.score}`),
            pause: () => log.push('pause'),
            onKeydown: (event) => log.push(`key ${event.key}`),
        });
        run = ref(session.initial);
        return () => h('div');
    },
});
async function mountAt(path) {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', name: 'home', component: { render: () => null } },
            { path: '/snake', name: 'snake', component: { render: () => null } },
            { path: '/snake/play/:variant', name: 'snake-play', component: Play, props: (route) => ({ newGame: route.query.new }) },
        ],
    });
    await router.push(path);
    await router.isReady();
    const wrapper = mount({ render: () => h(RouterView) }, { global: { plugins: [router] }, attachTo: document.body });
    await flushPromises();
    return { wrapper, router };
}
describe('useArcadeSession', () => {
    beforeEach(() => {
        localStorage.clear();
        resetStats();
        log.length = 0;
    });
    it('starts a new run, drops ?new=1 and saves only after the first move', async () => {
        slot.save({ moves: 4, score: 9, over: false });
        const { wrapper, router } = await mountAt('/snake/play/classic?new=1');
        expect(router.currentRoute.value.query.new).toBeUndefined();
        expect(slot.load()).toBeNull(); // the older save is replaced
        session.countStart(run.value);
        expect(getVariantStats('snake', 'classic').started).toBe(1);
        run.value = { moves: 1, score: 2, over: false };
        window.dispatchEvent(new Event('pagehide'));
        expect(slot.load()).toEqual({ moves: 1, score: 2, over: false });
        wrapper.unmount();
    });
    it('goes back to the lobby without a saved run', async () => {
        const { wrapper, router } = await mountAt('/snake/play/classic');
        await flushPromises();
        expect(router.currentRoute.value.name).toBe('snake');
        wrapper.unmount();
    });
    it('resumes, pauses when hidden, filters keys and confirms a new game while playing', async () => {
        slot.save({ moves: 3, score: 7, over: false });
        const { wrapper } = await mountAt('/snake/play/classic');
        expect(run.value?.score).toBe(7);
        window.dispatchEvent(new Event('blur'));
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', ctrlKey: true }));
        expect(log).toEqual(['pause', 'key a']);
        session.requestNew();
        expect(session.confirmNew.value).toBe(true);
        session.startNew();
        expect(log).toContain('abandon 7');
        expect(run.value).toEqual({ moves: 0, score: 0, over: false });
        expect(session.confirmNew.value).toBe(false);
        expect(slot.load()).toBeNull();
        wrapper.unmount();
    });
    it('records a finish with the best score', async () => {
        slot.save({ moves: 3, score: 7, over: false });
        const { wrapper } = await mountAt('/snake/play/classic');
        expect(session.finish(10)).toEqual({ newBest: false, improved: true, best: 10 });
        expect(session.finish(20)).toEqual({ newBest: true, improved: true, best: 20 });
        expect(session.finish(5)).toEqual({ newBest: false, improved: false, best: 20 });
        wrapper.unmount();
    });
});
